import en from '@/traduction/en.json';
import fr from '@/traduction/fr.json';

describe('traductions', () => {
  it('ont les mêmes clés en français et en anglais', () => {
    expect(Object.keys(fr).sort()).toEqual(Object.keys(en).sort());
  });
});
