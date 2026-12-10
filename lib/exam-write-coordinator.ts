/** Only a verified API response can indicate that an attempt is already submitted. */
export function isSubmittedAttemptError(error: unknown): boolean {
  const response=(error as {response?:{status?:number;data?:{message?:unknown;code?:unknown}}}|null)?.response;
  return response?.status===400 && (response.data?.message==='This attempt has already been submitted' || response.data?.code==='EXAM_ATTEMPT_SUBMITTED');
}

/** Serialize autosave and submission for one mounted exam attempt. */
export class ExamWriteCoordinator {
  private phase: 'active' | 'submitting' | 'closed' | 'uncertain' = 'active';
  private saving: Promise<unknown> | null = null;

  get active() { return this.phase === 'active'; }
  get submitting() { return this.phase === 'submitting'; }
  close() { this.phase = 'closed'; }
  stopForSubmitted(): boolean {
    if (this.phase === 'closed') return false;
    this.close();
    return true;
  }
  uncertain() { this.phase = 'uncertain'; }
  resume() { if (this.phase === 'submitting') this.phase = 'active'; }

  save(write: () => Promise<unknown>): Promise<unknown> | null {
    if (!this.active || this.saving) return null;
    const pending = Promise.resolve().then(() => {
      if (this.phase === 'closed' || this.phase === 'uncertain') return;
      return write();
    });
    this.saving = pending;
    const clear = () => { if (this.saving === pending) this.saving = null; };
    pending.then(clear, clear);
    return pending;
  }

  beginSubmit(): Promise<void> | null {
    if (!this.active) return null;
    // Lock synchronously, before waiting: timers/reconnects/double taps stop now.
    this.phase = 'submitting';
    return (this.saving || Promise.resolve()).then(() => undefined, () => undefined);
  }
}
