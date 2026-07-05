/**
 * Client-side utility helpers.
 */

type ClassValue =
  | string
  | number
  | boolean
  | undefined
  | null
  | ClassValue[]
  | Record<string, boolean | undefined | null>;

function flatten(input: ClassValue): string[] {
  if (typeof input === "string") return input ? [input] : [];
  if (typeof input === "number") return [String(input)];
  if (Array.isArray(input)) return input.flatMap(flatten);
  if (input && typeof input === "object") {
    return Object.entries(input)
      .filter(([, value]) => Boolean(value))
      .map(([key]) => key);
  }
  return [];
}

/**
 * Merge conditional Tailwind classes into a single string.
 * Simplified MVP version; does not resolve conflicting Tailwind utilities.
 */
export function cn(...inputs: ClassValue[]): string {
  return inputs.flatMap(flatten).filter(Boolean).join(" ");
}
