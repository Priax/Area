import {StyleSheet} from 'react-native';
import {Button, Card, Text} from 'react-native-paper';
import {useTranslation} from 'react-i18next';
import {queries} from '@/src/api/endpoints';
import {useApiQuery} from '@/src/hooks/useApiQuery';
import ErrorBanner from '@/src/components/ErrorBanner';
import Screen from '@/src/components/Screen';
import {Appear} from '@/src/components/motion';
import {screen} from '@/src/theme';
import type {TabScreenProps} from '@/src/navigation/types';

const leopardImage = require('@/assets/img/running_leopard.jpg');
const techLogosImage = require('@/assets/img/tech_logos.jpg');

function useConnectedServices() {
  const gmail = useApiQuery(
    queries.gmailAccounts.key,
    queries.gmailAccounts.fetch,
  );
  const spotify = useApiQuery(
    queries.spotifyAccount.key,
    queries.spotifyAccount.fetch,
  );
  const threads = useApiQuery(
    queries.threadsAccount.key,
    queries.threadsAccount.fetch,
  );
  const count = [
    (gmail.data ?? []).length > 0,
    !!spotify.data,
    !!threads.data,
  ].filter(Boolean).length;
  return {count, error: gmail.error ?? spotify.error ?? threads.error};
}

export default function HomePage({navigation}: TabScreenProps<'Home'>) {
  const {t} = useTranslation();
  const tasks = useApiQuery(queries.userTasks.key, queries.userTasks.fetch);
  const services = useConnectedServices();

  return (
    <Screen title={t('Home')}>
      <ErrorBanner
        error={tasks.error ?? services.error}
        cachedAt={tasks.cachedAt}
        onRetry={tasks.refresh}
      />
      <Appear index={0} style={screen.block}>
        <Card>
          <Card.Cover style={styles.cover} source={leopardImage} />
          <Card.Content style={styles.content}>
            <Text variant="titleLarge">{t('TasksRunning')}</Text>
            <Text variant="bodyMedium">
              {t('SomeTasksRunning', {numberOfTasks: tasks.data?.length ?? 0})}
            </Text>
          </Card.Content>
          <Card.Actions>
            <Button
              mode="contained"
              onPress={() => navigation.navigate('Tasks')}>
              {t('GoToTasks')}
            </Button>
          </Card.Actions>
        </Card>
      </Appear>
      <Appear index={1} style={screen.block}>
        <Card>
          <Card.Cover style={styles.cover} source={techLogosImage} />
          <Card.Content style={styles.content}>
            <Text variant="titleLarge">{t('Subscriptions')}</Text>
            <Text variant="bodyMedium">
              {t('ServicesSubbed', {numberOfServices: services.count})}
            </Text>
          </Card.Content>
          <Card.Actions>
            <Button
              mode="contained"
              onPress={() => navigation.navigate('Services')}>
              {t('GoToSubscriptions')}
            </Button>
          </Card.Actions>
        </Card>
      </Appear>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cover: {
    marginBottom: 20,
  },
  content: {
    marginBottom: 20,
  },
});
