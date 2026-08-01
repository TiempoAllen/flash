import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Resolve the best display name for a user: prefer their real full name
 * (e.g. from a Google account or sign-up metadata), otherwise fall back to a
 * title-cased version of their email's local part.
 */
export function getDisplayName(
  fullName: string | null | undefined,
  email: string | null | undefined,
  fallback = "there"
): string {
  const trimmed = fullName?.trim()
  if (trimmed) return trimmed

  if (email) {
    return email
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (ch) => ch.toUpperCase())
  }

  return fallback
}
