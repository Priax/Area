import {StyleSheet} from 'react-native';
import {MD3LightTheme, type MD3Theme} from 'react-native-paper';

export const colors = {
  primary: '#4285F4',
  danger: '#EA4335',
  success: '#34A853',
  background: '#EDEDED',
  link: '#2082C2',
  accent: '#F6466B',
  authButton: '#1565C0',
  errorText: '#B3261E',
  muted: 'gray',
};

export const theme: MD3Theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    error: colors.danger,
    background: colors.background,
  },
};

export const screen = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  title: {
    color: 'black',
    marginTop: 40,
    marginBottom: 20,
    textAlign: 'center',
  },
  block: {
    width: '83%',
    marginBottom: 20,
  },
  spacer: {
    marginBottom: 20,
  },
});
