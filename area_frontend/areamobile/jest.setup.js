jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);

jest.mock('react-native-keychain', () => {
  const store = new Map();
  return {
    setGenericPassword: jest.fn(async (username, password, {service}) => {
      store.set(service, {username, password, service});
      return true;
    }),
    getGenericPassword: jest.fn(
      async ({service}) => store.get(service) ?? false,
    ),
    resetGenericPassword: jest.fn(async ({service}) => store.delete(service)),
  };
});

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

require('react-native-gesture-handler/jestSetup');
require('react-native-reanimated').setUpTests();
