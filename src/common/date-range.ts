const INDIA_OFFSET = '+05:30';

export function parseDateRange(from?: string, to?: string) {
  const start = from ? new Date(`${from}T00:00:00.000${INDIA_OFFSET}`) : undefined;
  const end = to ? new Date(`${to}T23:59:59.999${INDIA_OFFSET}`) : undefined;
  if (start && Number.isNaN(start.getTime())) throw new Error('Invalid from date');
  if (end && Number.isNaN(end.getTime())) throw new Error('Invalid to date');
  if (start && end && start > end) throw new Error('"from" must be before "to"');
  return { start, end };
}

export function utcDayRange(date?: string) {
  const indiaDate = date ?? new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  return {
    start: new Date(`${indiaDate}T00:00:00.000${INDIA_OFFSET}`),
    end: new Date(`${indiaDate}T23:59:59.999${INDIA_OFFSET}`),
  };
}
