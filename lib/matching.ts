// Lightweight duplicate-item detection for a household grocery list -
// no external fuzzy-match dependency needed for a few dozen items.

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

// Crude singular/plural folding so "egg" matches "eggs", "tomato" matches
// "tomatoes", etc.
function stem(value: string): string {
  const normalized = normalize(value);
  if (normalized.endsWith("ies")) return normalized.slice(0, -3) + "y";
  if (normalized.endsWith("oes")) return normalized.slice(0, -2);
  if (normalized.endsWith("ses")) return normalized.slice(0, -2);
  if (normalized.endsWith("s") && !normalized.endsWith("ss")) {
    return normalized.slice(0, -1);
  }
  return normalized;
}

function levenshtein(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp: number[][] = Array.from({ length: rows }, () => new Array(cols).fill(0));

  for (let i = 0; i < rows; i++) dp[i][0] = i;
  for (let j = 0; j < cols; j++) dp[0][j] = j;

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[rows - 1][cols - 1];
}

export interface Matchable {
  name: string;
}

/** Returns the subset of `items` whose name looks like the same grocery item as `name`. */
export function findSimilarItems<T extends Matchable>(name: string, items: T[]): T[] {
  const target = stem(name);
  if (!target) return [];

  return items.filter((item) => {
    const candidate = stem(item.name);
    if (!candidate) return false;
    if (candidate === target) return true;
    if (candidate.includes(target) || target.includes(candidate)) return true;

    const maxLen = Math.max(candidate.length, target.length);
    if (maxLen <= 3) return false; // too short to fuzz reliably (e.g. "ice")

    const distance = levenshtein(candidate, target);
    return distance / maxLen <= 0.25;
  });
}
