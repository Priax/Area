import {parseTaskValues} from '@/src/api/taskValues';

describe('parseTaskValues', () => {
  it('sépare le titre, le nom et les paramètres', () => {
    const raw = JSON.stringify({
      Action: 'Received Message',
      Message: '[ping]',
      actionName: 'Ping',
    });
    expect(parseTaskValues(raw)).toEqual({
      title: 'Received Message',
      name: 'Ping',
      params: [['Message', '[ping]']],
    });
  });

  it('lit le titre d’une réaction', () => {
    expect(parseTaskValues('{"Reaction":"Send Message"}').title).toBe(
      'Send Message',
    );
  });

  it('ne plante pas sur un JSON invalide', () => {
    expect(parseTaskValues('pas du json')).toEqual({
      title: '',
      name: '',
      params: [],
    });
  });
});
