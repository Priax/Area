import {useState} from 'react';
import {Image, Linking, StyleSheet, TouchableOpacity, View} from 'react-native';
import {
  Button,
  Card,
  IconButton,
  Modal,
  Portal,
  Text,
  TextInput,
} from 'react-native-paper';
import {useTranslation} from 'react-i18next';
import {api, queries} from '@/src/api/endpoints';
import {useApiQuery} from '@/src/hooks/useApiQuery';
import {useAction} from '@/src/hooks/useAction';
import ErrorBanner from '@/src/components/ErrorBanner';
import {confirmDelete} from '@/src/components/confirm';
import {colors} from '@/src/theme';
import {serviceCardStyles} from './single_account_card';
import {ListItem} from '@/src/components/motion';

const gmailLogo = require('@/assets/img/gmail_logo.png');

const GOOGLE_GRADIENT =
  'linear-gradient(20deg, #4285F4, #DB4437, #F4B400, #0F9D58)';
const LETTERS: [string, string][] = [
  ['G', '#3B82F6'],
  ['M', '#EF4444'],
  ['A', '#EAB308'],
  ['I', '#22C55E'],
  ['L', '#3B82F6'],
];

export default function GmailCard() {
  const {t} = useTranslation();
  const [username, setUsername] = useState('');
  const [showModal, setShowModal] = useState(false);
  const {
    data: accounts = [],
    error,
    cachedAt,
    refresh,
  } = useApiQuery(queries.gmailAccounts.key, queries.gmailAccounts.fetch);
  const action = useAction();

  async function loginGmail() {
    await action.run(async () => {
      const url = await api.getServiceLoginUrl('GMAIL', username);
      setShowModal(false);
      await Linking.openURL(url);
    });
  }

  function logoutGmail(accountId: string) {
    confirmDelete(t('ConfirmRemoveAccount', {name: accountId}), async () => {
      const ok = await action.run(() => api.logoutService('GMAIL', accountId));
      if (ok) {
        refresh();
      }
    });
  }

  return (
    <>
      <Portal>
        <Modal
          visible={showModal}
          onDismiss={() => setShowModal(false)}
          contentContainerStyle={styles.modal}>
          <Text style={styles.modalTitle} variant="titleLarge">
            {t('UserNameAccount')}
          </Text>
          <TextInput
            onChangeText={setUsername}
            style={styles.modalInput}
            value={username}
            mode="outlined"
            autoCapitalize="none"
          />
          <ErrorBanner error={action.error} />
          <Button
            mode="elevated"
            disabled={action.running}
            onPress={loginGmail}>
            {t('AddAccount')}
          </Button>
        </Modal>
      </Portal>
      <View style={styles.gradient}>
        <Card>
          <ErrorBanner error={error} cachedAt={cachedAt} onRetry={refresh} />
          <Card.Title
            titleStyle={styles.title}
            title={
              <Text>
                {LETTERS.map(([letter, color]) => (
                  <Text
                    key={`${letter}${color}`}
                    style={[styles.title, {color}]}>
                    {letter}
                  </Text>
                ))}
              </Text>
            }
            left={() => <Image source={gmailLogo} style={styles.logo} />}
          />
          <Card.Content>
            {accounts.length === 0 ? (
              <Text style={styles.center}>{t('NoAccount')}</Text>
            ) : (
              accounts.map(account => (
                <ListItem key={account.left} style={styles.accountRow}>
                  <Text style={styles.accountText}>
                    {account.left}: {account.right}
                  </Text>
                  <IconButton
                    icon="delete"
                    iconColor={colors.danger}
                    size={25}
                    disabled={action.running || cachedAt !== null}
                    onPress={() => logoutGmail(account.left)}
                  />
                </ListItem>
              ))
            )}
          </Card.Content>
          <Card.Actions>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowModal(true)}>
              <Text style={[styles.buttonText, styles.white]}>
                {t('AddAccount').toUpperCase()}
              </Text>
            </TouchableOpacity>
          </Card.Actions>
        </Card>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  ...serviceCardStyles,
  gradient: {
    width: '83%',
    marginBottom: 20,
    padding: 5,
    borderRadius: 15,
    backgroundImage: GOOGLE_GRADIENT,
  },
  addButton: {
    width: '100%',
    borderRadius: 10,
    backgroundImage: GOOGLE_GRADIENT,
  },
  white: {
    color: 'white',
  },
  center: {
    textAlign: 'center',
  },
  accountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accountText: {
    flexShrink: 1,
  },
  modal: {
    backgroundColor: 'white',
    padding: 20,
  },
  modalTitle: {
    marginBottom: 8,
  },
  modalInput: {
    marginBottom: 20,
  },
});
