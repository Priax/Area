import {displayPhone, formatPhone, toE164} from '@/src/phone';

describe('phone', () => {
  it('formate un numéro français pendant la saisie', () => {
    expect(formatPhone('0612345678')).toBe('06 12 34 56 78');
  });

  it('convertit en format international', () => {
    expect(toE164('06 12 34 56 78')).toBe('+33612345678');
  });

  it('garde un numéro étranger tel quel au lieu de forcer +33', () => {
    expect(toE164('+44 7911 123456')).toBe('+447911123456');
    expect(displayPhone('+447911123456')).toBe('+44 7911 123456');
  });

  it('refuse un numéro invalide', () => {
    expect(toE164('123')).toBeNull();
  });

  it('affiche un numéro stocké en national s’il est français', () => {
    expect(displayPhone('+33612345678')).toBe('06 12 34 56 78');
    expect(displayPhone('')).toBe('');
  });
});
