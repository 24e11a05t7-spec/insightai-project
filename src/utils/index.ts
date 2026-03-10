import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges Tailwind class names, resolving conflicts intelligently.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a number as a localized string with commas.
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

/**
 * Sanitises a string for use as a filename by replacing spaces with underscores
 * and lowercasing.
 */
export function toFilename(title: string): string {
  return title.replace(/\s+/g, '_').toLowerCase();
}

/**
 * Exponential backoff delay for retrying rate-limited API requests.
 * Uses longer base delays to respect Gemini free tier RPM limits.
 * Attempts produce delays of roughly: 5s, 17s, 47s
 */
export function backoffDelay(attempt: number): number {
  return Math.pow(3, attempt) * 5000 + Math.random() * 2000;
}

/**
 * Checks whether an error is a rate-limit or quota error from the Gemini API.
 */
function isRateLimitError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return (
    message.includes('429') ||
    message.includes('RESOURCE_EXHAUSTED') ||
    message.includes('quota') ||
    message.includes('rate') ||
    message.includes('Too Many Requests')
  );
}

/**
 * Wraps an async function with automatic retry logic.
 * Retries up to 4 times on rate-limit errors using exponential backoff.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 4
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;

      if (isRateLimitError(err) && attempt < maxRetries - 1) {
        const delay = backoffDelay(attempt);
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }

      throw err;
    }
  }

  throw lastError;
}
