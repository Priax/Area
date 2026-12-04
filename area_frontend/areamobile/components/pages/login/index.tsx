import {useState} from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import {PressableScale} from '@/src/components/motion';
import {Checkbox} from 'react-native-paper';
import {useTranslation} from 'react-i18next';
import {api} from '@/src/api/endpoints';
import {saveSession} from '@/src/api/session';
import {useAction} from '@/src/hooks/useAction';
import {errorMessage} from '@/src/components/ErrorBanner';
import AuthLayout, {AuthInput, authStyles} from '@/src/components/AuthLayout';
import {colors} from '@/src/theme';
import type {RootScreenProps} from '@/src/navigation/types';

export default function LoginPage({navigation}: RootScreenProps<'Login'>) {
  const {t} = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const {run, running, error} = useAction();

  async function sendLogin() {
    const trimmed = email.trim();
    const ok = await run(async () => {
      const data = await api.login(trimmed, password);
      await saveSession(
        {userId: String(data.left), token: data.right, email: trimmed},
        remember,
      );
    });
    if (ok) {
      navigation.reset({index: 0, routes: [{name: 'MainApp'}]});
    }
  }

  return (
    <AuthLayout title={t('Login')}>
      <AuthInput
        placeholder={t('Email')}
        value={email}
        onChangeText={setEmail}
        autoComplete="email"
        autoCapitalize="none"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <AuthInput
        placeholder={t('Password')}
        value={password}
        onChangeText={setPassword}
        autoComplete="current-password"
        textContentType="password"
        secureTextEntry
        onSubmitEditing={sendLogin}
      />
      <View style={authStyles.row}>
        <Text style={authStyles.text}>{t('RememberMe')}</Text>
        <Checkbox
          status={remember ? 'checked' : 'unchecked'}
          onPress={() => setRemember(value => !value)}
          color={colors.link}
        />
      </View>
      {error && (
        <Text style={authStyles.error}>
          {errorMessage(error, {400: t('ErrorLoginInvalid')})}
        </Text>
      )}
      <PressableScale
        onPress={sendLogin}
        disabled={running}
        style={[authStyles.button, running && authStyles.buttonDisabled]}>
        <Text style={authStyles.buttonText}>{t('Login')}</Text>
      </PressableScale>
      <View style={authStyles.row}>
        <Text style={authStyles.text}>{t('NoAccountYet')}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
          <Text style={authStyles.link}>{t('Signup')}</Text>
        </TouchableOpacity>
      </View>
    </AuthLayout>
  );
}
