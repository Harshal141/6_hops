/** LinkedIn-style degree label for a hop count: 1 → "1st", 2 → "2nd", 3 → "3rd", 11 → "11th". */
export function degreeLabel(hops: number): string {
  const lastTwo = hops % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${hops}th`;
  const suffix = { 1: "st", 2: "nd", 3: "rd" }[hops % 10] ?? "th";
  return `${hops}${suffix}`;
}
