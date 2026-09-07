import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function playNotificationSound() {
  try {
    const audio = new Audio('/ringtone.mp3');
    audio.volume = 0.5;
    audio.play().catch(e => '');
  } catch (error) {
    console.error('[System] Failed to play notification sound:', error);
  }
}
