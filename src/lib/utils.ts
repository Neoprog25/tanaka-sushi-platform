import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("uz-UZ").format(amount) + " so'm";
}

export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 12) {
    return `+${cleaned.slice(0, 3)} (${cleaned.slice(3, 5)}) ${cleaned.slice(5, 8)}-${cleaned.slice(8, 10)}-${cleaned.slice(10)}`;
  }
  return phone;
}

/** Checks whether a branch is currently open (Uzbekistan time UTC+5). */
export function isBranchOpen(openTime: string, closeTime: string): boolean {
  const now = new Date();
  const uzMinutes = (now.getUTCHours() + 5) % 24 * 60 + now.getUTCMinutes();

  const [openH, openM] = openTime.split(":").map(Number);
  const [closeH, closeM] = closeTime.split(":").map(Number);
  const open = openH * 60 + openM;
  const close = closeH * 60 + closeM;

  // Overnight shift (e.g. 11:00 → 03:00)
  if (close < open) return uzMinutes >= open || uzMinutes < close;
  return uzMinutes >= open && uzMinutes < close;
}
