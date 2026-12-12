// src/components/landing/courses/format.ts
//
// Small helpers shared by /courses and its client pieces: money from cents, and {token} filling for the page's copy.

/** cents as dollars, with no trailing ".00": 900 -> "$9", 11100 -> "$111", 1250 -> "$12.50" */
export function money(cents: number): string {
  const dollars = cents / 100;
  return Number.isInteger(dollars) ? `$${dollars}` : `$${dollars.toFixed(2)}`;
}

/** fills {name} tokens in a line of copy: fill("{n} courses", { n: 3 }) -> "3 courses" */
export function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}
