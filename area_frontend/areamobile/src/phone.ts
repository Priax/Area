import {
  AsYouType,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js';

export const DEFAULT_COUNTRY: CountryCode = 'FR';

export function formatPhone(text: string): string {
  return new AsYouType(DEFAULT_COUNTRY).input(text);
}

export function toE164(text: string): string | null {
  const phone = parsePhoneNumberFromString(text, DEFAULT_COUNTRY);
  return phone?.isValid() ? phone.number : null;
}

export function displayPhone(stored: string | null | undefined): string {
  if (!stored) {
    return '';
  }
  const phone = parsePhoneNumberFromString(stored, DEFAULT_COUNTRY);
  if (!phone) {
    return stored;
  }
  return phone.country === DEFAULT_COUNTRY
    ? phone.formatNational()
    : phone.formatInternational();
}
