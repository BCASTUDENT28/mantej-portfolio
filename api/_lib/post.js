// First letters to businesses that have not written yet, from the owner's own mailbox (SMTP).
// They never go through Resend: its rules allow letters only to people who asked for them.
// OUTREACH_USER and OUTREACH_PASSWORD: the login of that mailbox (for Gmail an app password). OUTREACH_FROM: the address clients see.
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { dayOf, one, pipe } from './store.js';

const ADDRESS = /[^\s@<>"',;:=]+@[^\s@<>"',;:=]+\.[a-z]{2,}/i, HOSTS = { 'gmail.com': 'smtp.gmail.com', 'zoho.in': 'smtp.zoho.in', 'zoho.com': 'smtp.zoho.com' };
export const LIMIT = 20; // letters a day. More from a normal mailbox looks like spam, and the mailbox can be closed for it
export const mark = to => crypto.createHash('sha256').update(String(to).trim().toLowerCase()).digest('hex').slice(0, 24);

export const codeOf = id => String(parseInt(id.slice(0, 10), 16) % 1e6).padStart(6, '0').replace(/(...)/, '$1 '); // the six numbers the owner compares

export function boxKeys({ OUTREACH_USER: u = '', OUTREACH_PASSWORD: p = '', OUTREACH_FROM: f = '', OUTREACH_HOST: h = '', OUTREACH_PORT: n = '' } = process.env) {
  const user = u.match(ADDRESS)?.[0] || '', home = user.split('@')[1]?.toLowerCase(), host = h.trim() || HOSTS[home] || 'smtp.gmail.com';
  let password = p.trim().replace(/^OUTREACH_PASSWORD\s*=\s*/, '').replace(/^(["'])(.*)\1$/, '$2'); if (host === 'smtp.gmail.com') password = password.replace(/\s+/g, ''); // Google shows it with spaces
  return { user, password, host, port: +n || 465, from: f.match(ADDRESS)?.[0] || user, any: !!(u.trim() || p.trim()), ready: !!(user && password) };
}
function box() {
  const k = boxKeys(), local = !process.env.VERCEL && ['127.0.0.1', 'localhost'].includes(k.host); // a test mailbox on this computer has no padlock
  return nodemailer.createTransport({ host: k.host, port: k.port, secure: k.port === 465, requireTLS: k.port !== 465 && !local, ignoreTLS: local, auth: { user: k.user, pass: k.password }, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000, disableFileAccess: true, disableUrlAccess: true });
}
// what went wrong, in one word the panel can explain
const reason = e => (e.code === 'EAUTH' ? 'login' : ['ECONNECTION', 'EDNS', 'ETLS', 'ESOCKET'].includes(e.code) && !e.responseCode ? 'down' : e.code === 'EENVELOPE' || (e.responseCode >= 500 && e.command === 'RCPT TO') ? 'to' : e.responseCode ? 'refused' : 'unsure');

export async function boxCheck() {
  const k = boxKeys(); if (!k.any) return { ok: false, why: 'none' }; if (!k.ready) return { ok: false, why: k.user ? 'password' : 'user' };
  try { await box().verify(); return { ok: true, user: k.user, from: k.from }; } catch (e) { const why = reason(e); console.error('Mailbox check:', e.code, e.responseCode || ''); return { ok: false, why: why === 'unsure' ? 'down' : why }; }
}
export const sentToday = async () => +(await one('GET', `mt:letters:${dayOf()}`)) || 0;

// why a letter may not go out, or '' when it may
export function faults({ subject, body }) {
  if (!subject || !body) return 'empty';
  if (/\[[^\]\n]{2,60}\]|\{\w+\}/.test(`${subject}\n${body}`)) return 'gap'; // [name] or {name} was never filled in
  if (!/\bno\b|stop|unsubscribe|मना|नहीं|ਨਹੀਂ/i.test(body.slice(-900))) return 'way-out'; // everyone gets an easy way to say no
  return '';
}

// Sends one letter. One address gets one first letter, ever: the mark is made before sending, so a crash can never send it twice.
export async function post({ to, subject, body }) {
  const k = boxKeys(); if (!k.ready) return { ok: false, why: 'none' };
  const m = mark(to); if (await one('HGET', 'mt:stop', m)) return { ok: false, why: 'stop' };
  if (await sentToday() >= LIMIT) return { ok: false, why: 'many' };
  if (!(await one('SET', `mt:wrote:${m}`, Date.now(), 'NX'))) return { ok: false, why: 'twice' };
  try {
    await box().sendMail({ from: { name: 'MantejTech', address: k.from }, replyTo: k.from, to, subject, text: body });
    const day = `mt:letters:${dayOf()}`; await pipe([['INCR', day], ['EXPIRE', day, 172800, 'NX']]); return { ok: true, from: k.from };
  } catch (e) {
    const why = reason(e); console.error('Letter not sent:', e.code, e.responseCode || ''); // the message can hold an address, so it is not logged
    if (why !== 'unsure') await one('DEL', `mt:wrote:${m}`); // it surely did not go, so it may be tried again
    return { ok: false, why };
  }
}
