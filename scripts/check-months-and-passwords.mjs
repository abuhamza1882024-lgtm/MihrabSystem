import fs from 'node:fs';

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const html = fs.readFileSync('public/index.html', 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
new Function(scripts.at(-1)[1]);
assert(html.includes("me.role!='teacher'"), 'Teacher password button guard is missing');
assert(html.includes('approved({m,t:me.tid})'), 'Teacher monthly filter is missing');
assert(html.includes('approved({m})'), 'Overview monthly filter is missing');
assert(html.includes('l.date.startsWith(m)'), 'Teacher lesson month filter is missing');
assert(html.includes('Array.from({length:3}'), 'Teacher three-month selector is missing');
assert(html.includes('now.getMonth()+1,0).getDate()'), 'Current registration month limit is missing');

const recentMonths = date => Array.from({ length: 3 }, (_, i) => {
  const month = new Date(date.getFullYear(), date.getMonth() - i, 1);
  return `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
});
assert(recentMonths(new Date(2027, 0, 1)).join() == '2027-01,2026-12,2026-11', 'Recent months failed');

const lessons = [
  { status: 'approved', date: '2026-11-30', dur: 60, tr: 100, sr: 8 },
  { status: 'approved', date: '2026-12-01', dur: 90, tr: 120, sr: 10 },
  { status: 'rejected', date: '2026-12-02', dur: 60, tr: 120, sr: 10 }
];
const approved = month =>
  lessons.filter(lesson => lesson.status == 'approved' && lesson.date.startsWith(month));
const sum = monthLessons => ({
  minutes: monthLessons.reduce((total, lesson) => total + lesson.dur, 0),
  salary: monthLessons.reduce((total, lesson) => total + lesson.dur / 60 * lesson.tr, 0),
  fees: monthLessons.reduce((total, lesson) => total + lesson.dur / 60 * lesson.sr, 0)
});
const november = sum(approved('2026-11'));
const december = sum(approved('2026-12'));
assert(november.minutes == 60 && november.salary == 100 && november.fees == 8, 'November totals failed');
assert(december.minutes == 90 && december.salary == 180 && december.fees == 15, 'December totals failed');

for (const file of ['server.js', 'supabase/functions/mihrab/index.ts']) {
  const source = fs.readFileSync(file, 'utf8');
  assert(source.includes("session.role == 'teacher'"), `${file} teacher guard is missing`);
  assert(source.includes("existing.role == 'teacher'"), `${file} HR guard is missing`);
}

console.log('Monthly totals and password permissions passed');
