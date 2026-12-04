import {useCallback, useEffect, useState} from 'react';
import {StyleSheet} from 'react-native';
import {
  ActivityIndicator,
  Button,
  SegmentedButtons,
  Text,
  TextInput,
} from 'react-native-paper';
import {useTranslation} from 'react-i18next';
import logout from '@/components/functions/logout/logout';
import {
  api,
  GENDERS,
  queries,
  type Gender,
  type User,
} from '@/src/api/endpoints';
import {useApiQuery} from '@/src/hooks/useApiQuery';
import {useAction} from '@/src/hooks/useAction';
import ErrorBanner from '@/src/components/ErrorBanner';
import Screen from '@/src/components/Screen';
import {Appear, FlashMessage} from '@/src/components/motion';
import {displayPhone, formatPhone, toE164} from '@/src/phone';
import {colors, screen} from '@/src/theme';
import type {TabScreenProps} from '@/src/navigation/types';

function PasswordForm() {
  const {t} = useTranslation();
  const change = useAction();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const hideMessage = useCallback(() => setMessage(null), []);

  async function submit() {
    if (next.length < 5 || next !== confirm) {
      setMessage(t('PasswordInvalid'));
      return;
    }
    setMessage(null);
    const ok = await change.run(() => api.changePassword(current, next));
    if (ok) {
      setCurrent('');
      setNext('');
      setConfirm('');
      setMessage(t('PasswordChanged'));
    }
  }

  return (
    <Appear index={1} style={screen.block}>
      <Text style={styles.section} variant="titleMedium">
        {t('ChangePassword')}
      </Text>
      <TextInput
        style={styles.field}
        mode="outlined"
        label={t('CurrentPassword')}
        autoComplete="current-password"
        secureTextEntry
        value={current}
        onChangeText={setCurrent}
      />
      <TextInput
        style={styles.field}
        mode="outlined"
        label={t('NewPassword')}
        autoComplete="new-password"
        secureTextEntry
        value={next}
        onChangeText={setNext}
      />
      <TextInput
        style={styles.field}
        mode="outlined"
        label={t('ConfirmPassword')}
        autoComplete="new-password"
        secureTextEntry
        value={confirm}
        onChangeText={setConfirm}
      />
      <ErrorBanner
        error={change.error}
        byStatus={{403: t('ErrorWrongPassword')}}
      />
      <FlashMessage
        message={message}
        onHide={hideMessage}
        style={styles.message}
      />
      <Button
        mode="contained"
        icon="lock-reset"
        disabled={change.running || !current || !next}
        onPress={submit}>
        {t('ChangePassword')}
      </Button>
    </Appear>
  );
}

export default function ProfilePage(_props: TabScreenProps<'Profil'>) {
  const {t} = useTranslation();
  const query = useApiQuery(queries.currentUser.key, queries.currentUser.fetch);
  const save = useAction();
  const [profile, setProfile] = useState<User | null>(null);
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const hideMessage = useCallback(() => setMessage(null), []);

  useEffect(() => {
    if (query.data) {
      setProfile(query.data);
      setPhone(displayPhone(query.data.phoneNumber));
    }
  }, [query.data]);

  const edit = (patch: Partial<User>) =>
    setProfile(old => old && {...old, ...patch});

  async function saveProfile() {
    if (!profile) {
      return;
    }
    const phoneNumber = toE164(phone);
    if (!phoneNumber) {
      setMessage(t('PhoneInvalid'));
      return;
    }
    setMessage(null);
    const ok = await save.run(() => api.updateUser({...profile, phoneNumber}));
    if (ok) {
      setMessage(t('ProfileSaved'));
      query.refresh();
    }
  }

  const offline = query.cachedAt !== null;

  return (
    <Screen title={t('Profile')}>
      <ErrorBanner
        error={query.error}
        cachedAt={query.cachedAt}
        onRetry={query.refresh}
      />
      {!profile ? (
        <ActivityIndicator size="large" style={screen.spacer} />
      ) : (
        <>
          <Appear index={0} style={screen.block}>
            <TextInput
              style={styles.field}
              mode="outlined"
              label={t('YourFirstName')}
              autoComplete="given-name"
              value={profile.name}
              onChangeText={name => edit({name})}
            />
            <TextInput
              style={styles.field}
              mode="outlined"
              label={t('YourLastName')}
              autoComplete="family-name"
              value={profile.surname}
              onChangeText={surname => edit({surname})}
            />
            <TextInput
              style={styles.field}
              mode="outlined"
              label={t('PhonePlaceholder')}
              keyboardType="phone-pad"
              autoComplete="tel"
              value={phone}
              onChangeText={text => setPhone(formatPhone(text))}
            />
            <TextInput
              style={styles.field}
              mode="outlined"
              label={t('Email')}
              autoComplete="email"
              autoCapitalize="none"
              keyboardType="email-address"
              value={profile.email}
              onChangeText={email => edit({email})}
            />
            <SegmentedButtons
              style={styles.field}
              value={profile.gender}
              onValueChange={gender => edit({gender: gender as Gender})}
              buttons={GENDERS.map(value => ({
                value,
                label: t(`Gender${value}`),
              }))}
            />
            <ErrorBanner error={save.error} />
            <FlashMessage
              message={message}
              onHide={hideMessage}
              style={styles.message}
            />
            <Button
              disabled={save.running || offline}
              onPress={saveProfile}
              icon="content-save-outline"
              mode="contained">
              {t('Save')}
            </Button>
          </Appear>
          {!offline && <PasswordForm />}
        </>
      )}
      <Button
        icon="logout"
        mode="contained"
        onPress={logout}
        buttonColor={colors.danger}>
        {t('Logout')}
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 12,
  },
  section: {
    marginBottom: 8,
  },
  message: {
    marginBottom: 12,
  },
});
