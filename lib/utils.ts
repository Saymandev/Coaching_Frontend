import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function playNotificationSound() {
  try {
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
    audio.volume = 0.5;
    audio.play().catch(e => console.log('[Acoustic Matrix] Audio playback deferred until user interaction.', e.message));
  } catch (error) {
    console.error('[Acoustic Matrix] Failed to synthesize signal sound:', error);
  }
}
