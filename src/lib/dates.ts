/** Business is in Kitengela, Kenya — "today" for date handling is Nairobi time. */
export function todayInNairobi(now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD
  return now.toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });
}
