
const IST_OFFSET_MINUTES = 330;
const IST_TIME_ZONE = 'Asia/Kolkata';

/**
 * Converts a datetime-local value (interpreted as IST)
 * into a UTC ISO string for database storage.
 *
 * Example: 2026-12-01T06:30 -> 2026-12-01T01:00:00.000Z
 */
export const istInputToUTC = (value: string): string => {
  const [datePart, timePart] = value.split('T');
  const [year, month, day] = datePart.split('-').map(Number);
  const [hours, minutes] = timePart.split(':').map(Number);

  const utcTimestamp = Date.UTC(year, month - 1, day, hours, minutes) - IST_OFFSET_MINUTES * 60 * 1000;
  return new Date(utcTimestamp).toISOString();
};

/**
 * Converts a UTC database datetime into a datetime-local
 * value representing IST.
 *
 * Example: 2026-12-01T01:00:00.000Z -> 2026-12-01T06:30
 */
export const utcInputToIST = (value: string): string => {
  const date = new Date(value);

  if (isNaN(date.getTime())) return '';

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: IST_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const get = (type: string) => parts.find((part) => part.type === type)?.value || '';

  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
};
