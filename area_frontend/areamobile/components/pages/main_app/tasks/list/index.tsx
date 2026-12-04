import {StyleSheet} from 'react-native';
import {
  ActivityIndicator,
  Button,
  DataTable,
  IconButton,
  Text,
} from 'react-native-paper';
import {useTranslation} from 'react-i18next';
import {api, queries, type UserTask} from '@/src/api/endpoints';
import {parseTaskValues} from '@/src/api/taskValues';
import {useApiQuery} from '@/src/hooks/useApiQuery';
import {useAction} from '@/src/hooks/useAction';
import ErrorBanner from '@/src/components/ErrorBanner';
import PaginatedTable from '@/src/components/PaginatedTable';
import Screen from '@/src/components/Screen';
import {confirmDelete} from '@/src/components/confirm';
import {colors, screen} from '@/src/theme';
import type {TasksScreenProps} from '@/src/navigation/types';

export default function TasksListPage({
  navigation,
}: TasksScreenProps<'TasksList'>) {
  const {t} = useTranslation();
  const query = useApiQuery(queries.userTasks.key, queries.userTasks.fetch);
  const remove = useAction();
  const tasks = query.data ?? [];
  const loading = (query.loading && !query.data) || remove.running;

  function deleteTask(task: UserTask) {
    const name = parseTaskValues(task.values).name || t('Task');
    confirmDelete(t('ConfirmDeleteTask', {name}), async () => {
      const ok = await remove.run(() => api.deleteTask(task.id));
      if (ok) {
        query.refresh();
      }
    });
  }

  return (
    <Screen title={t('Tasks')}>
      <ErrorBanner
        error={query.error}
        cachedAt={query.cachedAt}
        onRetry={query.refresh}
      />
      <ErrorBanner error={remove.error} />
      {loading ? (
        <ActivityIndicator size="large" style={screen.spacer} />
      ) : tasks.length === 0 ? (
        <Text style={screen.spacer}>{t('NoRunningTasks')}</Text>
      ) : (
        <PaginatedTable
          items={tasks}
          rowKey={task => task.id}
          columns={[
            {title: t('Title'), flex: 3},
            {title: t('Service')},
            {title: t('Actions')},
          ]}
          onPressRow={task =>
            navigation.navigate('TaskDetail', {taskId: task.id})
          }
          renderRow={task => (
            <>
              <DataTable.Cell style={styles.wide}>
                {parseTaskValues(task.values).name}
              </DataTable.Cell>
              <DataTable.Cell>{task.service}</DataTable.Cell>
              <DataTable.Cell>
                <IconButton
                  disabled={query.cachedAt !== null}
                  onPress={() => deleteTask(task)}
                  icon="delete"
                  iconColor={colors.danger}
                  accessibilityLabel={t('Delete')}
                />
              </DataTable.Cell>
            </>
          )}
        />
      )}
      <Button
        icon="plus"
        mode="contained"
        onPress={() => navigation.navigate('TaskEditor')}>
        {t('NewTask')}
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wide: {
    flex: 3,
  },
});
