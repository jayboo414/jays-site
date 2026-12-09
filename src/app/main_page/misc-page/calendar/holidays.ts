function nthWeekdayOfMonth(year: number, month: number, weekday: number, nth: number): Date {
  const first = new Date(year, month, 1).getDay();
  const day = 1 + ((weekday - first + 7) % 7) + (nth - 1) * 7;
  return new Date(year, month, day);
}

function lastWeekdayOfMonth(year: number, month: number, weekday: number): Date {
  const lastDate = new Date(year, month + 1, 0);
  const diff = (lastDate.getDay() - weekday + 7) % 7;
  return new Date(year, month, lastDate.getDate() - diff);
}

function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function key(year: number, month1: number, day: number): string {
  return `${year}-${month1}-${day}`;
}

function dateKey(d: Date): string {
  return key(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

const LUNAR_BY_YEAR: Record<number, [string, string][]> = {
  2026: [
    ['2026-2-17', 'Lunar New Year'],
    ['2026-3-20', 'Eid al-Fitr'],
    ['2026-4-2', 'Passover (First Day)'],
    ['2026-9-12', 'Rosh Hashanah (First Day)'],
    ['2026-9-21', 'Yom Kippur'],
    ['2026-11-8', 'Diwali'],
    ['2026-12-5', 'Hanukkah (First Day)']
  ],
  2027: [
    ['2027-2-6', 'Lunar New Year'],
    ['2027-3-9', 'Eid al-Fitr'],
    ['2027-4-22', 'Passover (First Day)'],
    ['2027-10-2', 'Rosh Hashanah (First Day)'],
    ['2027-10-11', 'Yom Kippur'],
    ['2027-10-29', 'Diwali'],
    ['2027-12-25', 'Hanukkah (First Day)']
  ]
};

export function getHolidaysForYear(year: number): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  const add = (k: string, name: string) => {
    if (!map[k]) map[k] = [];
    map[k].push(name);
  };

  // Fixed-date holidays
  add(key(year, 1, 1), "New Year's Day");
  if ((year - 2025) % 4 === 0) add(key(year, 1, 20), 'Inauguration Day');
  add(key(year, 2, 2), 'Groundhog Day');
  add(key(year, 2, 14), "Valentine's Day");
  add(key(year, 3, 17), "St. Patrick's Day");
  add(key(year, 4, 1), "April Fools' Day");
  add(key(year, 4, 15), 'Tax Day');
  add(key(year, 4, 22), 'Earth Day');
  add(key(year, 5, 5), 'Cinco de Mayo');
  add(key(year, 6, 14), 'Flag Day');
  add(key(year, 6, 19), 'Juneteenth National Independence Day');
  add(key(year, 7, 4), 'Independence Day');
  add(key(year, 9, 11), 'Patriot Day');
  add(key(year, 10, 31), 'Halloween');
  add(key(year, 11, 11), 'Veterans Day');
  add(key(year, 12, 25), 'Christmas Day');
  add(key(year, 12, 26), 'Kwanzaa (First Day)');
  add(key(year, 12, 31), "New Year's Eve");

  // Nth-weekday holidays
  add(dateKey(nthWeekdayOfMonth(year, 0, 1, 3)), 'Martin Luther King Jr. Day');
  add(dateKey(nthWeekdayOfMonth(year, 1, 0, 2)), 'Super Bowl Sunday');
  add(dateKey(nthWeekdayOfMonth(year, 1, 1, 3)), "Washington's Birthday (Presidents' Day)");
  add(dateKey(nthWeekdayOfMonth(year, 4, 0, 2)), "Mother's Day");
  add(dateKey(lastWeekdayOfMonth(year, 4, 1)), 'Memorial Day');
  add(dateKey(nthWeekdayOfMonth(year, 5, 0, 3)), "Father's Day");
  add(dateKey(nthWeekdayOfMonth(year, 8, 1, 1)), 'Labor Day');
  add(dateKey(nthWeekdayOfMonth(year, 9, 1, 2)), 'Indigenous Peoples Day');

  const firstMonNov = nthWeekdayOfMonth(year, 10, 1, 1);
  add(dateKey(addDays(firstMonNov, 1)), 'Election Day');

  const thanksgiving = nthWeekdayOfMonth(year, 10, 4, 4);
  add(dateKey(thanksgiving), 'Thanksgiving Day');

  // Easter-based holidays
  const easter = easterSunday(year);
  add(dateKey(easter), 'Easter Sunday');
  add(dateKey(addDays(easter, -2)), 'Good Friday');
  add(dateKey(addDays(easter, -47)), 'Mardi Gras');

  // Lunar / Hebrew / Hindu holidays
  for (const [k, name] of LUNAR_BY_YEAR[year] ?? []) {
    add(k, name);
  }

  return map;
}
