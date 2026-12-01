import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge does not know our custom font-size tokens (text-13 … text-151),
 * so without this it would treat `text-40` and `text-primary` as the same group.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["13", "14", "16", "17", "18", "19", "20", "21", "22", "24", "25", "30", "34", "40", "44", "52", "54", "60", "68", "73", "75", "81", "85", "118", "128", "150", "151", "hero"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
