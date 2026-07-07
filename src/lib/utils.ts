import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// `ClassValue` is clsx's union of everything it accepts (strings, arrays,
// objects, falsy values) — using it means callers can pass conditional
// classes naturally: cn("p-2", isOpen && "block").
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
