import {useState} from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import {PressableScale} from '@/src/components/motion';
import {SegmentedButtons} from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import {useTranslation} from 'react-i18next';
import {api, GENDERS, type Gender} from '@/src/api/endpoints';
import {saveSession} from '@/src/api/session';
import {useAction} from '@/src/hooks/useAction';
import {errorMessage} from '@/src/components/ErrorBanner';
import AuthLayout, {AuthInput, authStyles} from '@/src/components/AuthLayout';
import {formatPhone, toE164} from '@/src/phone';
import type {RootScreenProps} from '@/src/navigation/types';

const pad = (n: number) => String(n).padStart(2, '0');

function toIsoDate(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export default function SignupPage({navigation}: RootScreenProps<'Signup'>) {
  const {t, i18n} = useTranslation();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState<Date | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [gender, setGender] = useState<Gender>('Man');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const {run, running, error} = useAction();

  function validate(): string | null {
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !birthDate) {
      return t('FieldsRequired');
    }
    if (!toE164(phone)) {
      return t('PhoneInvalid');
    }
    if (password.length < 5 || password !== passwordConfirm) {
      return t('PasswordInvalid');
    }
    return null;
  }

  async function sendSignup() {
    const invalid = validate();
    setFormError(invalid);
    if (invalid || !birthDate) {
      return;
    }
    const trimmed = email.trim();
    const ok = await run(async () => {
      const data = await api.signUp({
        email: trimmed,
        password,
        dateOfBirth: toIsoDate(birthDate),
        gender,
        name: firstName.trim(),
        surname: lastName.trim(),
        phoneNumber: toE164(phone) ?? '',
      });
      await saveSession(
        {userId: String(data.left), token: data.right, email: trimmed},
        false,
      );
    });
    if (ok) {
      navigation.reset({index: 0, routes: [{name: 'MainApp'}]});
    }
  }

  const shownError =
    formError ?? (error && errorMessage(error, {400: t('ErrorSignup')}));

  return (
    <AuthLayout title={t('Signup')}>
      <AuthInput
        placeholder={t('YourFirstName')}
        value={firstName}
        onChangeText={setFirstName}
        autoComplete="given-name"
      />
      <AuthInput
        placeholder={t('YourLastName')}
        value={lastName}
        onChangeText={setLastName}
        autoComplete="family-name"
      />
      <TouchableOpacity
        style={authStyles.fieldBox}
        onPress={() => setPickerOpen(true)}>
        <Text style={authStyles.placeholder}>
          {birthDate
            ? `${pad(birthDate.getDate())} / ${pad(birthDate.getMonth() + 1)} / ${birthDate.getFullYear()}`
            : t('YourBirthDate')}
        </Text>
      </TouchableOpacity>
      {pickerOpen && (
        <DateTimePicker
          value={birthDate ?? new Date(2000, 0, 1)}
          mode="date"
          minimumDate={new Date(1900, 0, 1)}
          maximumDate={new Date()}
          locale={i18n.language}
          onChange={(event, picked) => {
            setPickerOpen(false);
            if (event.type === 'set' && picked) {
              setBirthDate(picked);
            }
          }}
        />
      )}
      <SegmentedButtons
        value={gender}
        onValueChange={value => setGender(value as Gender)}
        buttons={GENDERS.map(value => ({value, label: t(`Gender${value}`)}))}
      />
      <AuthInput
        placeholder={t('PhonePlaceholder')}
        value={phone}
        onChangeText={text => setPhone(formatPhone(text))}
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      <AuthInput
        placeholder={t('Email')}
        value={email}
        onChangeText={setEmail}
        autoComplete="email"
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <AuthInput
        placeholder={t('Password')}
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
        secureTextEntry
      />
      <AuthInput
        placeholder={t('ConfirmPassword')}
        value={passwordConfirm}
        onChangeText={setPasswordConfirm}
        autoComplete="new-password"
        secureTextEntry
      />
      {shownError ? <Text style={authStyles.error}>{shownError}</Text> : null}
      <PressableScale
        onPress={sendSignup}
        disabled={running}
        style={[authStyles.button, running && authStyles.buttonDisabled]}>
        <Text style={authStyles.buttonText}>{t('Signup')}</Text>
      </PressableScale>
      <View style={authStyles.row}>
        <Text style={authStyles.text}>{t('HaveAccount')}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={authStyles.link}>{t('Login')}</Text>
        </TouchableOpacity>
      </View>
    </AuthLayout>
  );
}
