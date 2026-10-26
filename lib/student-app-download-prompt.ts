export const STUDENT_APP_DOWNLOAD_PROMPT_KEY = 'student-app-download-prompt:v1';
const PROMPT_CHANGED_EVENT = 'student-app-download-prompt-changed';
let dismissedInMemory: string | null = null;

export function getStudentAppDownloadPromptDismissal(): string | null {
  if (typeof window === 'undefined') return null;
  if (dismissedInMemory !== null) return dismissedInMemory;
  try {
    return window.sessionStorage.getItem(STUDENT_APP_DOWNLOAD_PROMPT_KEY);
  } catch {
    return null;
  }
}

export function subscribeStudentAppDownloadPrompt(listener: () => void) {
  window.addEventListener(PROMPT_CHANGED_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(PROMPT_CHANGED_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}

export function dismissStudentAppDownloadPrompt(studentId: string) {
  if (typeof window === 'undefined') return;
  dismissedInMemory = studentId;
  try {
    window.sessionStorage.setItem(STUDENT_APP_DOWNLOAD_PROMPT_KEY, studentId);
  } catch {
    // Keep dismissal working in memory when browser storage is unavailable.
  }
  window.dispatchEvent(new Event(PROMPT_CHANGED_EVENT));
}

export function resetStudentAppDownloadPrompt() {
  if (typeof window === 'undefined') return;
  dismissedInMemory = null;
  try {
    window.sessionStorage.removeItem(STUDENT_APP_DOWNLOAD_PROMPT_KEY);
  } catch {
    // Browser storage restrictions must never prevent sign-in.
  }
  window.dispatchEvent(new Event(PROMPT_CHANGED_EVENT));
}
