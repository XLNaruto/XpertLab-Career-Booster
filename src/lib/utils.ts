/**
 * Shared className helper used by shadcn/ui components (src/components/ui) and pages.
 */
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class names conditionally and resolves conflicting Tailwind classes (last one wins). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
