function pad(value: number) {
  return String(value).padStart(2, '0');
}

export function formatDashboardUpdatedAt(input: string) {
  const date = new Date(input);

  return [
    date.getUTCFullYear(),
    pad(date.getUTCMonth() + 1),
    pad(date.getUTCDate()),
  ].join('-') + ` ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())} UTC`;
}
