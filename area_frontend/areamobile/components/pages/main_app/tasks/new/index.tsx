import {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  ActivityIndicator,
  Button,
  IconButton,
  Portal,
  SegmentedButtons,
  Text,
  TextInput,
} from 'react-native-paper';
import {useTranslation} from 'react-i18next';
import {api, queries} from '@/src/api/endpoints';
import {parseTaskValues} from '@/src/api/taskValues';
import {invalidateQuery, useApiQuery} from '@/src/hooks/useApiQuery';
import {useAction} from '@/src/hooks/useAction';
import ErrorBanner from '@/src/components/ErrorBanner';
import Screen from '@/src/components/Screen';
import {ListItem} from '@/src/components/motion';
import {colors, screen} from '@/src/theme';
import GraphEditor from '../graph/GraphEditor';
import type {TasksScreenProps} from '@/src/navigation/types';
import {
  buildTask,
  fetchTemplates,
  fromStored,
  sameTemplate,
  SelectedTemplateCard,
  TemplatePicker,
  withValue,
  type Template,
} from '../templates';

type Draft = {name: string; action: Template | null; reactions: Template[]};

const EMPTY: Draft = {name: '', action: null, reactions: []};

export default function TaskEditorPage({
  navigation,
  route,
}: TasksScreenProps<'TaskEditor'>) {
  const taskId = route.params?.taskId ?? null;
  if (taskId === null) {
    return (
      <TaskEditor
        taskId={null}
        initial={EMPTY}
        onSaved={() => navigation.navigate('TasksList')}
      />
    );
  }
  return (
    <ExistingTask
      key={taskId}
      taskId={taskId}
      onSaved={() => navigation.goBack()}
    />
  );
}

function ExistingTask({
  taskId,
  onSaved,
}: {
  taskId: number;
  onSaved: () => void;
}) {
  const {t} = useTranslation();
  const tasks = useApiQuery(queries.userTasks.key, queries.userTasks.fetch);
  const templates = useApiQuery('taskTemplates', fetchTemplates);
  const steps = useApiQuery(`taskReactions:${taskId}`, () =>
    api.getTaskReactions(taskId),
  );
  const task = tasks.data?.find(item => item.id === taskId);

  if (task && templates.data && steps.data) {
    const {actions, reactions} = templates.data;
    const initial: Draft = {
      name: parseTaskValues(task.values).name,
      action: fromStored(task.service, task.values, actions),
      reactions: [...steps.data]
        .sort((a, b) => a.orderReactions - b.orderReactions)
        .map(step => fromStored(step.service, step.values, reactions)),
    };
    return <TaskEditor taskId={taskId} initial={initial} onSaved={onSaved} />;
  }

  const failed = [tasks, templates, steps].find(query => query.error);
  return (
    <Screen title={t('EditTaskTitle')}>
      {failed ? (
        <ErrorBanner error={failed.error} onRetry={failed.refresh} />
      ) : tasks.data && !task ? (
        <Text>{t('ErrorNotFound')}</Text>
      ) : (
        <ActivityIndicator size="large" />
      )}
    </Screen>
  );
}

function TaskEditor({
  taskId,
  initial,
  onSaved,
}: {
  taskId: number | null;
  initial: Draft;
  onSaved: () => void;
}) {
  const {t} = useTranslation();
  const templates = useApiQuery('taskTemplates', fetchTemplates);
  const send = useAction();
  const [mode, setMode] = useState<'form' | 'graph'>('form');
  const [picker, setPicker] = useState<'action' | 'reaction' | null>(null);
  const [name, setName] = useState(initial.name);
  const [action, setAction] = useState<Template | null>(initial.action);
  const [reactions, setReactions] = useState<Template[]>(initial.reactions);

  const actionChoices = (templates.data?.actions ?? []).filter(
    choice => !action || !sameTemplate(action, choice),
  );
  const canSave =
    action !== null &&
    reactions.length > 0 &&
    !send.running &&
    templates.cachedAt === null;

  async function save(chosenAction: Template, chosenReactions: Template[]) {
    const task = buildTask(name, chosenAction, chosenReactions);
    const ok = await send.run(() =>
      taskId === null ? api.createTask(task) : api.updateTask(taskId, task),
    );
    if (ok) {
      invalidateQuery(queries.userTasks.key);
      if (taskId !== null) {
        invalidateQuery(`taskReactions:${taskId}`);
      }
      onSaved();
    }
  }

  const modeSwitch = (
    <SegmentedButtons
      style={styles.mode}
      value={mode}
      onValueChange={value => setMode(value as 'form' | 'graph')}
      buttons={[
        {value: 'form', label: t('FormMode'), icon: 'form-select'},
        {value: 'graph', label: t('GraphMode'), icon: 'graph-outline'},
      ]}
    />
  );
  const nameInput = (
    <TextInput
      onChangeText={setName}
      style={styles.name}
      value={name}
      mode="outlined"
      label={t('NameOfTask')}
    />
  );
  const templatesError = (
    <ErrorBanner
      error={templates.error}
      cachedAt={templates.cachedAt}
      onRetry={templates.refresh}
    />
  );

  if (mode === 'graph') {
    return (
      <SafeAreaView style={screen.container} edges={['top', 'left', 'right']}>
        <View style={styles.graphHeader}>
          {modeSwitch}
          {templatesError}
          {nameInput}
          <ErrorBanner error={send.error} />
        </View>
        <GraphEditor
          templates={templates.data ?? {actions: [], reactions: []}}
          initial={{action, reactions}}
          onChange={(graphAction, graphReactions) => {
            setAction(graphAction);
            setReactions(graphReactions);
          }}
          disabled={send.running || templates.cachedAt !== null}
          onSubmit={save}
        />
      </SafeAreaView>
    );
  }

  return (
    <Screen title={t(taskId === null ? 'NewTaskTitle' : 'EditTaskTitle')}>
      {modeSwitch}
      <Portal>
        <TemplatePicker
          title={t('Actions')}
          visible={picker === 'action'}
          templates={actionChoices}
          onDismiss={() => setPicker(null)}
          onPick={setAction}
        />
        <TemplatePicker
          title={t('Reactions')}
          visible={picker === 'reaction'}
          templates={templates.data?.reactions ?? []}
          onDismiss={() => setPicker(null)}
          onPick={reaction => setReactions(old => [...old, reaction])}
        />
      </Portal>
      {templatesError}
      {nameInput}
      <Text style={styles.heading} variant="headlineSmall">
        {t('Action')}
      </Text>
      {action ? (
        <SelectedTemplateCard
          template={action}
          onRemove={() => setAction(null)}
          onChangeValue={(index, text) =>
            setAction(old => old && withValue(old, index, text))
          }
        />
      ) : (
        <AddButton onPress={() => setPicker('action')} label={t('Action')} />
      )}
      <Text style={styles.heading} variant="headlineSmall">
        {t('Reactions')}
      </Text>
      {reactions.map((reaction, index) => (
        <ListItem
          key={`${reaction.service}_${reaction.title}_${index}`}
          style={styles.item}>
          <SelectedTemplateCard
            template={reaction}
            onRemove={() =>
              setReactions(old => old.filter((_, i) => i !== index))
            }
            onChangeValue={(valueIndex, text) =>
              setReactions(old =>
                old.map((item, i) =>
                  i === index ? withValue(item, valueIndex, text) : item,
                ),
              )
            }
          />
        </ListItem>
      ))}
      <AddButton onPress={() => setPicker('reaction')} label={t('Reaction')} />
      <ErrorBanner error={send.error} />
      <Button
        mode="contained"
        disabled={!canSave}
        onPress={() => action && save(action, reactions)}>
        {t('Save')}
      </Button>
    </Screen>
  );
}

function AddButton({onPress, label}: {onPress: () => void; label: string}) {
  return (
    <IconButton
      icon="plus"
      iconColor="white"
      mode="contained"
      size={30}
      style={screen.spacer}
      containerColor={colors.success}
      onPress={onPress}
      accessibilityLabel={label}
    />
  );
}

const styles = StyleSheet.create({
  mode: {
    width: '83%',
    marginBottom: 16,
  },
  graphHeader: {
    alignItems: 'center',
    paddingTop: 12,
  },
  item: {
    width: '100%',
    alignItems: 'center',
  },
  name: {
    width: '67%',
    marginBottom: 20,
  },
  heading: {
    color: 'black',
    marginTop: 12,
    marginBottom: 8,
  },
});
