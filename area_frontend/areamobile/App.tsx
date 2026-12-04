import {useEffect, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {
  NavigationContainer,
  type LinkingOptions,
} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {ActivityIndicator, PaperProvider} from 'react-native-paper';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import '@/i18n';
import LoginPage from '@/components/pages/login';
import SignupPage from '@/components/pages/signup';
import MainAppPage from '@/components/pages/main_app';
import {restoreSession} from '@/src/api/session';
import {setUnauthorizedHandler} from '@/src/api/client';
import {navigationRef, resetTo} from '@/src/navigation/navigationRef';
import type {RootStackParamList} from '@/src/navigation/types';
import {theme} from '@/src/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['area://'],
  config: {
    screens: {
      MainApp: {
        screens: {
          Services: 'services',
          Tasks: 'tasks',
        },
      },
    },
  },
};

function App() {
  const [initialRoute, setInitialRoute] = useState<
    keyof RootStackParamList | null
  >(null);

  useEffect(() => {
    setUnauthorizedHandler(() => resetTo('Login'));
    restoreSession()
      .catch(() => null)
      .then(session => setInitialRoute(session ? 'MainApp' : 'Login'));
    return () => setUnauthorizedHandler(null);
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <PaperProvider theme={theme}>
          {initialRoute === null ? (
            <View style={styles.loading}>
              <ActivityIndicator size="large" />
            </View>
          ) : (
            <NavigationContainer ref={navigationRef} linking={linking}>
              <Stack.Navigator
                initialRouteName={initialRoute}
                screenOptions={{headerShown: false}}>
                <Stack.Screen name="Login" component={LoginPage} />
                <Stack.Screen name="Signup" component={SignupPage} />
                <Stack.Screen name="MainApp" component={MainAppPage} />
              </Stack.Navigator>
            </NavigationContainer>
          )}
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
  },
});

export default App;
