// Meeting times: which ones are free, and how a time is written. The owner's hours are in India time, which never changes its clock.
import { dayOf } from './store.js';

const MIN = 60e3, DAY = 864e5;
export const startOf = day => Date.parse(`${day}T00:00:00+05:30`);
const weekday = day => new Date(day + 'T12:00:00Z').getUTCDay();
export const taken = (list, start, mins, not = '') => list.some(b => b.id !== not && !b.trash && b.state !== 'off' && b.start < start + mins * MIN && start < b.start + b.mins * MIN);

export function freeTimes(hours, booked, now = Date.now()) {
  const out = []; if (!hours.on) return out;
  for (let d = 0; d < hours.ahead; d++) {
    const day = dayOf(now + d * DAY); if (hours.off.includes(day) || !hours.days.includes(weekday(day))) continue;
    for (let t = hours.from; t + hours.mins <= hours.to; t += hours.mins) {
      const at = startOf(day) + t * MIN; if (at >= now + hours.notice * MIN && !taken(booked, at, hours.mins)) out.push(at);
    }
  }
  return out;
}

export const HOW = { wa: 'WhatsApp call', phone: 'Phone call', video: 'Video call' };
export const clock = (t, zone = 'Asia/Kolkata') => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: zone }).replace(/\s/g, ' ').toLowerCase();
export const dayName = (t, zone = 'Asia/Kolkata') => new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: zone }).replace(',', '');
export const far = (t, now = Date.now()) => { const m = Math.max(1, Math.round((t - now) / MIN)); return m < 100 ? `${m} minutes` : m < 2880 ? `${Math.round(m / 60)} hours` : `${Math.round(m / 1440)} days`; };
export const nearDay = t => (dayOf(t) === dayOf() ? 'today' : dayOf(t) === dayOf(Date.now() + DAY) ? 'tomorrow' : dayName(t));

const stamp = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, '');
// opens the owner's Google Calendar with the meeting filled in; it then reminds them on the phone
export const googleLink = (title, start, mins, details) => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${stamp(start)}/${stamp(start + mins * MIN)}`, details });
export const calendarFile = (start, mins) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MantejTech//Meeting//EN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', `UID:${start}@mantejtech`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(start + mins * MIN)}`, 'SUMMARY:Meeting with Mantej (MantejTech)', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Meeting with Mantej', 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
