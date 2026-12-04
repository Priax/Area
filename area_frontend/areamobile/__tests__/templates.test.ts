import {fromStored} from '@/components/pages/main_app/tasks/templates';

const send = {
  title: 'Send Message',
  service: 'DISCORD',
  values: [
    {key: 'Reaction', value: 'Send Message'},
    {key: 'Message', value: ''},
    {key: 'Destination', value: ''},
  ],
  variables: [{key: '$MessageSent', value: 'The message sent'}],
};

it('fromStored retrouve le modèle et reprend les valeurs enregistrées', () => {
  const stored = JSON.stringify({
    Reaction: 'Send Message',
    Message: 'pong',
    Destination: 'general',
  });
  const result = fromStored('DISCORD', stored, [send]);
  expect(result.title).toBe('Send Message');
  expect(result.variables).toEqual(send.variables);
  expect(result.values.map(field => field.value)).toEqual([
    'Send Message',
    'pong',
    'general',
  ]);
});

it('fromStored garde les champs enregistrés sans modèle correspondant', () => {
  const stored = JSON.stringify({Action: 'Old', Foo: 'bar', actionName: 'x'});
  const result = fromStored('OSU', stored, [send]);
  expect(result.title).toBe('Old');
  expect(result.values).toEqual([
    {key: 'Action', value: 'Old'},
    {key: 'Foo', value: 'bar'},
  ]);
});
