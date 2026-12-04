import {ScrollView, StyleSheet, View} from 'react-native';
import {
  Card,
  Divider,
  IconButton,
  Modal,
  Text,
  TextInput,
} from 'react-native-paper';
import {useTranslation} from 'react-i18next';
import LogoServices from '@/components/icons/logo_services';
import {api, type NewTask, type TaskTemplate} from '@/src/api/endpoints';
import {getSession} from '@/src/api/session';
import {colors, screen} from '@/src/theme';

export type Field = {key: string; value: string};

export type Template = {
  title: string;
  service: string;
  values: Field[];
  variables: Field[];
};

export const sameTemplate = (a: Template, b: Template) =>
  a.service === b.service && a.title === b.title;

export function parseTemplate(raw: TaskTemplate): Template {
  const values = Object.entries(
    JSON.parse(raw.value) as Record<string, string>,
  ).map(([key, value], index) => ({key, value: index === 0 ? value : ''}));
  const variables = Object.entries(
    JSON.parse(raw.variables) as Record<string, string>,
  ).map(([key, value]) => ({key, value}));
  return {title: raw.title, service: raw.service, values, variables};
}

export async function fetchTemplates() {
  const raw = await api.getTaskTemplates();
  return {
    actions: raw.filter(t => t.type === 'Action').map(parseTemplate),
    reactions: raw.filter(t => t.type !== 'Action').map(parseTemplate),
  };
}

export function fromStored(
  service: string,
  rawValues: string,
  candidates: Template[],
): Template {
  let stored: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(rawValues);
    if (parsed && typeof parsed === 'object') {
      stored = parsed;
    }
  } catch {}
  const text = (v: unknown) => (v === undefined || v === null ? '' : String(v));
  const match = candidates.find(
    candidate =>
      candidate.service === service &&
      candidate.values.length > 0 &&
      text(stored[candidate.values[0].key]) === candidate.values[0].value,
  );
  if (match) {
    return {
      ...match,
      values: match.values.map((field, i) =>
        i === 0 ? field : {...field, value: text(stored[field.key])},
      ),
    };
  }
  const values = Object.entries(stored)
    .filter(([key]) => key !== 'actionName')
    .map(([key, value]) => ({key, value: text(value)}));
  return {
    title: values[0]?.value || service,
    service,
    values,
    variables: [],
  };
}

export function withValue(
  template: Template,
  index: number,
  text: string,
): Template {
  return {
    ...template,
    values: template.values.map((field, i) =>
      i === index ? {...field, value: text} : field,
    ),
  };
}

export const toObject = (fields: Field[]) =>
  Object.fromEntries(fields.map(f => [f.key, f.value]));

type PickerProps = {
  title: string;
  visible: boolean;
  templates: Template[];
  onDismiss: () => void;
  onPick: (template: Template) => void;
};

export function TemplatePicker({
  title,
  visible,
  templates,
  onDismiss,
  onPick,
}: PickerProps) {
  return (
    <Modal
      visible={visible}
      onDismiss={onDismiss}
      contentContainerStyle={styles.modal}>
      <ScrollView>
        <Text style={styles.modalTitle} variant="titleLarge">
          {title}
        </Text>
        {templates.map((template, index) => (
          <View key={`${template.service}_${template.title}`}>
            {index > 0 && <Divider />}
            <View style={styles.pickerRow}>
              <View style={styles.pickerLabel}>
                <LogoServices serviceName={template.service} />
                <Text style={styles.shrink}>
                  {template.service}: {template.title}
                </Text>
              </View>
              <IconButton
                icon="plus"
                iconColor="white"
                mode="contained"
                size={14}
                containerColor={colors.success}
                onPress={() => {
                  onDismiss();
                  onPick(template);
                }}
              />
            </View>
          </View>
        ))}
      </ScrollView>
    </Modal>
  );
}

type CardProps = {
  template: Template;
  onRemove: () => void;
  onChangeValue: (index: number, text: string) => void;
};

export function SelectedTemplateCard({
  template,
  onRemove,
  onChangeValue,
}: CardProps) {
  const {t} = useTranslation();
  return (
    <Card style={screen.block}>
      <Card.Title
        title={template.title}
        subtitle={template.service}
        left={() => <LogoServices serviceName={template.service} />}
        right={() => (
          <IconButton
            icon="minus"
            iconColor="white"
            containerColor={colors.danger}
            size={20}
            onPress={onRemove}
            accessibilityLabel={t('Delete')}
          />
        )}
      />
      <Card.Content>
        <Divider style={styles.divider} />
        <Text style={styles.section} variant="titleMedium">
          {t('Values')}
        </Text>
        {template.values.slice(1).map((field, i) => (
          <TextInput
            key={field.key}
            onChangeText={text => onChangeValue(i + 1, text)}
            style={styles.input}
            value={field.value}
            mode="outlined"
            label={field.key}
          />
        ))}
        <Divider style={styles.divider} />
        <Text style={styles.section} variant="titleMedium">
          {t('Variables')}
        </Text>
        {template.variables.map(variable => (
          <Text key={variable.key} style={styles.variable}>
            {variable.key}: {variable.value}
          </Text>
        ))}
      </Card.Content>
    </Card>
  );
}

export function buildTask(
  name: string,
  action: Template,
  reactions: Template[],
): NewTask {
  const today = new Date().toJSON().slice(0, 10);
  return {
    userId: getSession()?.userId ?? '',
    serviceAction: action.service,
    actionValues: JSON.stringify({
      ...toObject(action.values),
      actionName: name,
    }),
    date: today,
    reactionsList: reactions.map((reaction, index) => ({
      id: null,
      actionTable: null,
      orderReactions: index + 1,
      wait: 0,
      service: reaction.service,
      values: JSON.stringify(toObject(reaction.values)),
      date: today,
    })),
  };
}

const styles = StyleSheet.create({
  modal: {
    backgroundColor: 'white',
    padding: 20,
    maxHeight: 500,
  },
  modalTitle: {
    marginBottom: 8,
  },
  pickerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerLabel: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  shrink: {
    flexShrink: 1,
  },
  divider: {
    marginVertical: 8,
  },
  section: {
    marginBottom: 12,
  },
  input: {
    marginBottom: 8,
  },
  variable: {
    marginBottom: 8,
  },
});
