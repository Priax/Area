import type {ReactNode} from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import {colors} from '@/src/theme';
import {Appear} from './motion';

const backgroundImage = require('@/assets/img/background.jpg');

type Props = {
  title: string;
  children: ReactNode;
};

export default function AuthLayout({title, children}: Props) {
  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <Image
        style={StyleSheet.absoluteFill}
        source={backgroundImage}
        resizeMode="cover"
      />
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled">
          <Appear style={styles.card}>
            <Text style={styles.title}>{title}</Text>
            <View style={styles.fields}>{children}</View>
          </Appear>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

export function AuthInput(props: TextInputProps) {
  return (
    <View style={styles.inputBox}>
      <TextInput
        style={styles.input}
        placeholderTextColor={colors.muted}
        {...props}
      />
    </View>
  );
}

export const authStyles = StyleSheet.create({
  error: {
    color: colors.errorText,
  },
  button: {
    width: '100%',
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.authButton,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  text: {
    color: 'black',
  },
  link: {
    color: colors.link,
    marginLeft: 5,
  },
  fieldBox: {
    width: '100%',
    paddingVertical: 18,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  placeholder: {
    color: colors.muted,
  },
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'white',
  },
  fill: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 40,
  },
  card: {
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  title: {
    color: colors.accent,
    fontWeight: 'bold',
    letterSpacing: 1,
    fontSize: 30,
    textAlign: 'center',
    paddingBottom: 20,
  },
  fields: {
    alignItems: 'center',
    marginHorizontal: 16,
    gap: 16,
  },
  inputBox: {
    width: '100%',
    padding: 4,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  input: {
    color: 'black',
  },
});
