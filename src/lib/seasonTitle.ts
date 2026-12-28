export function seasonTitle(s: number) {
  if (s === 0) return "Pilot";
  if (s === 10) return "Fan classics";
  return `Season ${s}`;
}
