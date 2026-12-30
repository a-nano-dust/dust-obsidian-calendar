const {HolidayUtil, Solar} = require('lunar-typescript');
// 2026-01-01 should be New Year holiday (非工作日)
const ny = HolidayUtil.getHoliday(2026, 1, 1);
if (!ny) { console.error('FAIL: missing 2026-01-01 holiday'); process.exit(1); }
if (ny.isWork()) { console.error('FAIL: 2026-01-01 should not be work'); process.exit(1); }
// weekday sanity: 2026-01-01 is Thursday => week 4 if 0=Sun
const s = Solar.fromYmd(2026, 1, 1);
if (s.getWeek() !== 4) {
  console.error('FAIL: 2026-01-01 weekday got', s.getWeek(), 'expected 4');
  process.exit(1);
}
console.log('PASS lunar 2026 holiday/weekday', ny.getName(), 'week', s.getWeek());
