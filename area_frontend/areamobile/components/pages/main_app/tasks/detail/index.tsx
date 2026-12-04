import {ScrollView, StyleSheet, View} from 'react-native';
import {
  Text,
  Card,
  Button,
  ActivityIndicator,
  Divider,
} from 'react-native-paper';
import {SafeAreaView} from 'react-native-safe-area-context';
import {MaterialDesignIcons} from '@react-native-vector-icons/material-design-icons/static';
import {useTranslation} from 'react-i18next';
import LogoServices from '@/components/icons/logo_services';
import {api, queries, type UserTask} from '@/src/api/endpoints';
import {parseTaskValues, TaskValues} from '@/src/api/taskValues';
import {useApiQuery} from '@/src/hooks/useApiQuery';
import ErrorBanner from '@/src/components/ErrorBanner';
import {Appear} from '@/src/components/motion';
import type {TasksScreenProps} from '@/src/navigation/types';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ededed',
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
    paddingHorizontal: 20,
  },
  card: {
    width: '83%',
  },
  param: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  paramKey: {
    color: 'gray',
    marginRight: 12,
  },
  paramValue: {
    flexShrink: 1,
    textAlign: 'right',
  },
  arrow: {
    marginVertical: 8,
  },
  sectionLabel: {
    color: 'black',
    marginTop: 24,
    marginBottom: 8,
  },
  divider: {
    marginBottom: 8,
  },
  reactionRow: {
    width: '100%',
    alignItems: 'center',
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
  },
});

type StepProps = {
  service: string;
  values: TaskValues;
  label: string;
};

function Step({service, values, label}: StepProps) {
  return (
    <Card style={styles.card}>
      <Card.Title
        title={values.title || service}
        subtitle={`${label} · ${service}`}
        left={() => <LogoServices serviceName={service} />}
      />
      {values.params.length > 0 && (
        <Card.Content>
          <Divider style={styles.divider} />
          {values.params.map(([key, value]) => (
            <View key={key} style={styles.param}>
              <Text style={styles.paramKey}>{key}</Text>
              <Text style={styles.paramValue}>{value || '—'}</Text>
            </View>
          ))}
        </Card.Content>
      )}
    </Card>
  );
}

function Arrow() {
  return (
    <MaterialDesignIcons
      name="arrow-down"
      size={28}
      color="gray"
      style={styles.arrow}
    />
  );
}

export default function TaskDetailPage({
  navigation,
  route,
}: TasksScreenProps<'TaskDetail'>) {
  const {t} = useTranslation();
  const tasks = useApiQuery(queries.userTasks.key, queries.userTasks.fetch);
  const task = tasks.data?.find(item => item.id === route.params.taskId);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        {task ? (
          <TaskSteps task={task} />
        ) : tasks.loading ? (
          <ActivityIndicator size="large" style={styles.title} />
        ) : (
          <>
            <ErrorBanner
              error={tasks.error}
              cachedAt={tasks.cachedAt}
              onRetry={tasks.refresh}
            />
            <Text style={styles.title}>{t('ErrorNotFound')}</Text>
          </>
        )}
        <View style={styles.buttons}>
          <Button
            icon="arrow-left"
            mode="outlined"
            onPress={() => navigation.goBack()}>
            {t('Back')}
          </Button>
          {task && (
            <Button
              icon="pencil"
              mode="contained"
              onPress={() =>
                navigation.navigate('TaskEditor', {taskId: task.id})
              }>
              {t('Edit')}
            </Button>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function TaskSteps({task}: {task: UserTask}) {
  const {t} = useTranslation();
  const action = parseTaskValues(task.values);
  const query = useApiQuery(`taskReactions:${task.id}`, () =>
    api.getTaskReactions(task.id),
  );
  const reactions = [...(query.data ?? [])].sort(
    (a, b) => a.orderReactions - b.orderReactions,
  );

  return (
    <>
      <Text style={styles.title} variant="headlineMedium">
        {action.name || t('Task')}
      </Text>
      <ErrorBanner
        error={query.error}
        cachedAt={query.cachedAt}
        onRetry={query.refresh}
      />
      <Text style={styles.sectionLabel} variant="titleMedium">
        {t('Action')}
      </Text>
      <Appear style={styles.reactionRow}>
        <Step service={task.service} values={action} label={t('Action')} />
      </Appear>
      <Text style={styles.sectionLabel} variant="titleMedium">
        {t('Reactions')}
      </Text>
      {query.loading && !query.data ? (
        <ActivityIndicator size="large" />
      ) : reactions.length === 0 ? (
        <Text>{t('NoReactions')}</Text>
      ) : (
        reactions.map((reaction, index) => (
          <Appear
            key={reaction.id}
            index={index + 1}
            style={styles.reactionRow}>
            {index > 0 && <Arrow />}
            <Step
              service={reaction.service}
              values={parseTaskValues(reaction.values)}
              label={`${t('Reaction')} ${index + 1}`}
            />
          </Appear>
        ))
      )}
    </>
  );
}
