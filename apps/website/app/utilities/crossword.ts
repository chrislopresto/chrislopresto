const crosswordStart = Date.UTC(2020, 0, 20);
const dayLength = 24 * 60 * 60 * 1000;
const crosswordDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

export function formatCrosswordStreak(now = new Date()) {
  const parts = crosswordDate.formatToParts(now);
  const year = Number(parts.find((part) => part.type === 'year')?.value);
  const month = Number(parts.find((part) => part.type === 'month')?.value);
  const day = Number(parts.find((part) => part.type === 'day')?.value);
  const today = Date.UTC(year, month - 1, day);

  return (Math.floor((today - crosswordStart) / dayLength) + 1).toLocaleString('en-US');
}
