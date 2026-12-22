// Keeps the panel's data in MongoDB. It answers the same short commands as local-store.js,
// so the rest of the panel does not know or care which one is behind it.
import { MongoClient } from 'mongodb';

const DAY = 86400e3;
let ready = null;

async function open(url) {
  const client = new MongoClient(url, { maxPoolSize: 5, maxIdleTimeMS: 30000, serverSelectionTimeoutMS: 8000, socketTimeoutMS: 10000, appName: 'mantejtech-panel' });
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || 'mantejtech');
  const box = {
    client, db,
    values: db.collection('panel_values'), // one value or counter: { _id: key, v, x: when it ends }
    fields: db.collection('panel_fields'), // one record in a set:    { _id: key + field, k: key, f: field, v, x }
    lists: db.collection('panel_lists'), //   the activity list:      { _id: key, v: [newest first] }
    seen: db.collection('panel_seen'), //     who was counted today, forgotten after two days
  };
  await Promise.all([
    box.fields.createIndex({ k: 1 }),
    ...['values', 'fields', 'seen'].map(n => box[n].createIndex({ x: 1 }, { expireAfterSeconds: 0 })), // MongoDB removes what has ended
  ]);
  return box;
}
// One connection per server, shared by every request. A failed try is forgotten so the next request tries again.
export function connect(url) {
  ready ||= open(url).catch(e => { ready = null; throw e; });
  return ready;
}
export async function close() { const box = await ready; ready = null; await box?.client.close(); }

const id = (k, f) => `${k}\n${f}`;
const alive = () => ({ $or: [{ x: { $exists: false } }, { x: { $gt: new Date() } }] });
const taken = e => e?.code === 11000;
// two requests can create the same counter at the same moment: the second one simply tries again
const again = async work => { try { return await work(); } catch (e) { if (!taken(e)) throw e; return work(); } };
// adds n, starting from nothing when the old value has ended
const plus = n => {
  const over = { $and: [{ $ne: [{ $type: '$x' }, 'missing'] }, { $lte: ['$x', '$$NOW'] }] };
  return [{ $set: { v: { $cond: [over, n, { $add: [{ $toLong: { $ifNull: ['$v', 0] } }, n] }] }, x: { $cond: [over, '$$REMOVE', '$x'] } } }];
};

const DO = {
  async GET(b, k) { const d = await b.values.findOne({ _id: k, ...alive() }); return d ? String(d.v) : null; },
  async SET(b, k, v, ...o) {
    const at = o.indexOf('EX'), change = at >= 0 ? { $set: { v, x: new Date(Date.now() + o[at + 1] * 1000) } } : { $set: { v }, $unset: { x: '' } };
    if (!o.includes('NX')) { await again(() => b.values.updateOne({ _id: k }, change, { upsert: true })); return 'OK'; }
    // only when there is nothing yet: an ended value may be replaced, a living one makes the insert fail
    try { await b.values.updateOne({ _id: k, x: { $lte: new Date() } }, change, { upsert: true }); return 'OK'; } catch (e) { if (taken(e)) return null; throw e; }
  },
  async DEL(b, ...ks) {
    const [v, f, l] = await Promise.all([b.values.deleteMany({ _id: { $in: ks } }), b.fields.deleteMany({ k: { $in: ks } }), b.lists.deleteMany({ _id: { $in: ks } })]);
    return v.deletedCount + f.deletedCount + l.deletedCount;
  },
  async INCR(b, k) { return (await again(() => b.values.findOneAndUpdate({ _id: k }, plus(1), { upsert: true, returnDocument: 'after' }))).v; },
  async EXPIRE(b, k, s, nx) {
    const only = nx === 'NX' ? { x: { $exists: false } } : {}, set = { $set: { x: new Date(Date.now() + s * 1000) } };
    const [v, f] = await Promise.all([b.values.updateOne({ _id: k, ...only }, set), b.fields.updateMany({ k, ...only }, set)]);
    return v.modifiedCount || f.modifiedCount ? 1 : 0;
  },
  async HGET(b, k, f) { const d = await b.fields.findOne({ _id: id(k, f), ...alive() }); return d ? String(d.v) : null; },
  async HSET(b, k, ...fv) { await write(b, [[k, ...fv]]); return fv.length / 2; },
  async HDEL(b, k, ...fs) { return (await b.fields.deleteMany({ _id: { $in: fs.map(f => id(k, f)) } })).deletedCount; },
  async HGETALL(b, k) { return (await b.fields.find({ k, ...alive() }).toArray()).flatMap(d => [d.f, String(d.v)]); },
  HLEN: (b, k) => b.fields.countDocuments({ k, ...alive() }),
  async HINCRBY(b, k, f, n) {
    const [first] = plus(+n); Object.assign(first.$set, { k: { $literal: k }, f: { $literal: f } });
    return (await again(() => b.fields.findOneAndUpdate({ _id: id(k, f) }, [first], { upsert: true, returnDocument: 'after' }))).v;
  },
  async LPUSH(b, k, v) { await again(() => b.lists.updateOne({ _id: k }, { $push: { v: { $each: [v], $position: 0 } } }, { upsert: true })); return 1; },
  async LTRIM(b, k, from, to) { await b.lists.updateOne({ _id: k }, { $push: { v: { $each: [], $slice: +to + 1 } } }); return 'OK'; }, // the panel only trims from the start
  async LRANGE(b, k, from, to) { const list = (await b.lists.findOne({ _id: k }))?.v || []; return list.slice(from, to < 0 ? undefined : +to + 1); },
  // counts different people without keeping who they were: the scrambled mark goes after two days, the number stays
  async PFADD(b, k, v) {
    try { await b.seen.insertOne({ _id: id(k, v), x: new Date(Date.now() + 2 * DAY) }); } catch (e) { if (taken(e)) return 0; throw e; }
    await DO.INCR(b, k); return 1;
  },
  async PFCOUNT(b, k) { return +(await DO.GET(b, k)) || 0; },
};

const write = (b, sets) => b.fields.bulkWrite(sets.flatMap(([k, ...fv]) => {
  const out = [];
  for (let i = 0; i < fv.length; i += 2) out.push({ updateOne: { filter: { _id: id(k, fv[i]) }, update: { $set: { k, f: fv[i], v: fv[i + 1] }, $unset: { x: '' } }, upsert: true } });
  return out;
}));

const READS = new Set(['GET', 'HGET', 'HGETALL', 'HLEN', 'LRANGE', 'PFCOUNT']);
export async function run(url, commands) {
  const list = commands.map(([name, ...args]) => { if (!Object.hasOwn(DO, name)) throw new Error(`MongoDB store does not know ${name}`); return [name, args.map(String)]; });
  const b = await connect(url), out = [];
  // Changes keep their order. Neighbours that cannot disturb each other go together, which keeps it quick.
  for (let i = 0; i < list.length;) {
    const [name] = list[i]; let end = i + 1;
    const same = n => (READS.has(name) ? READS.has(n) : (name === 'HSET' || name === 'HINCRBY') && n === name);
    while (end < list.length && same(list[end][0])) end++;
    const group = list.slice(i, end);
    if (name === 'HSET') { await write(b, group.map(g => g[1])); out.push(...group.map(g => (g[1].length - 1) / 2)); }
    else out.push(...await Promise.all(group.map(([n, a]) => DO[n](b, ...a))));
    i = end;
  }
  return out;
}
