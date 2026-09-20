import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function playNotificationSound() {
  // Disabled per user request: No music for SMS or general notifications.
  // Calling ringtone is handled separately in incoming-call-modal.tsx
}
