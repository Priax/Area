import {
  Image,
  Linking,
  StyleSheet,
  TouchableOpacity,
  type ImageSourcePropType,
} from 'react-native';
import {Card, Text} from 'react-native-paper';
import {useTranslation} from 'react-i18next';
import {api, queries} from '@/src/api/endpoints';
import {useApiQuery} from '@/src/hooks/useApiQuery';
import {useAction} from '@/src/hooks/useAction';
import ErrorBanner from '@/src/components/ErrorBanner';

type Props = {
  service: 'SPOTIFY' | 'THREADS';
  logo: ImageSourcePropType;
  background: string;
  accent: string;
  buttonText: string;
};

const queryFor = {
  SPOTIFY: queries.spotifyAccount,
  THREADS: queries.threadsAccount,
};

export default function SingleAccountCard({
  service,
  logo,
  background,
  accent,
  buttonText,
}: Props) {
  const {t} = useTranslation();
  const query = queryFor[service];
  const {
    data: account = '',
    error,
    cachedAt,
    refresh,
  } = useApiQuery(query.key, query.fetch);
  const action = useAction();

  async function login() {
    await action.run(async () => {
      const url = await api.getServiceLoginUrl(service);
      await Linking.openURL(url);
    });
  }

  async function logout() {
    const ok = await action.run(() => api.logoutService(service));
    if (ok) {
      refresh();
    }
  }

  return (
    <Card style={[styles.card, {backgroundColor: background}]}>
      <Card.Title
        titleStyle={[styles.title, {color: accent}]}
        title={service}
        left={() => <Image source={logo} style={styles.logo} />}
      />
      <Card.Content>
        <ErrorBanner
          error={error ?? action.error}
          cachedAt={cachedAt}
          onRetry={refresh}
        />
        <Text style={styles.account}>{account || t('NoAccount')}</Text>
      </Card.Content>
      <Card.Actions>
        <TouchableOpacity
          style={[styles.button, {backgroundColor: accent}]}
          disabled={action.running}
          onPress={account ? logout : login}>
          <Text style={[styles.buttonText, {color: buttonText}]}>
            {(account ? t('Logout') : t('AddAccount')).toUpperCase()}
          </Text>
        </TouchableOpacity>
      </Card.Actions>
    </Card>
  );
}

export const serviceCardStyles = StyleSheet.create({
  logo: {
    width: 40,
    height: 40,
    marginRight: 10,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
  },
  buttonText: {
    fontSize: 25,
    fontWeight: '800',
    textAlign: 'center',
  },
});

const styles = StyleSheet.create({
  ...serviceCardStyles,
  card: {
    width: '83%',
    marginBottom: 20,
    padding: 5,
  },
  account: {
    color: 'white',
    textAlign: 'center',
  },
  button: {
    width: '100%',
    borderRadius: 8,
  },
});
