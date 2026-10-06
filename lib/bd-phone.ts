/** Store numbers as 11-digit local BD mobiles: 01XXXXXXXXX. +88 / 88 is stripped. */

export function toLocalBdMobile(input?: string | null): string | undefined {
  if (input == null) return undefined;
  let value = String(input).trim().replace(/[০-৯]/g, (digit) =>
    String(digit.charCodeAt(0) - '০'.charCodeAt(0)),
  );
  if (!value) return undefined;

  value = value.replace(/[\s\-()]/g, '');
  if (value.startsWith('+88')) value = value.slice(3);
  else if (value.startsWith('88') && value.length >= 13) value = value.slice(2);

  const digits = value.replace(/\D/g, '');
  if (/^01[3-9]\d{8}$/.test(digits)) return digits;
  if (/^1[3-9]\d{8}$/.test(digits)) return `0${digits}`;
  return digits || undefined;
}

export function isLocalBdMobile(input?: string | null): boolean {
  const normalized = toLocalBdMobile(input);
  return !!normalized && /^01[3-9]\d{8}$/.test(normalized);
}

export const BD_MOBILE_MESSAGE =
  'Use an 11-digit Bangladeshi mobile (01XXXXXXXXX). +88 is removed automatically.';
