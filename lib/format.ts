export function relativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "today";
  if (diffDays === 1) return "yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  const diffWeeks = Math.floor(diffDays / 7);
  if (diffWeeks === 1) return "1 week ago";
  if (diffWeeks < 5) return `${diffWeeks} weeks ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** Items sitting this long without being confirmed/used deserve a "getting old" nudge. */
export const STALE_AFTER_DAYS = 10;

export function isStale(isoDate: string): boolean {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  return diffMs / (1000 * 60 * 60 * 24) >= STALE_AFTER_DAYS;
}
