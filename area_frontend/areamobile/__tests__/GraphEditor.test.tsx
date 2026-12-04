import {fireEvent, render, screen} from '@testing-library/react-native';
import {PaperProvider} from 'react-native-paper';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import i18n from '@/i18n';
import GraphEditor from '@/components/pages/main_app/tasks/graph/GraphEditor';

const templates = {actions: [], reactions: []};
const initial = {action: null, reactions: []};

it('refuse d’enregistrer tant que l’action n’a pas de modèle', async () => {
  const onSubmit = jest.fn();
  await render(
    <GestureHandlerRootView>
      <PaperProvider>
        <GraphEditor
          templates={templates}
          initial={initial}
          disabled={false}
          onSubmit={onSubmit}
        />
      </PaperProvider>
    </GestureHandlerRootView>,
  );
  expect(screen.getByText(i18n.t('TapToChoose'))).toBeTruthy();
  await fireEvent.press(screen.getByText(i18n.t('Save')));
  expect(await screen.findByText(i18n.t('GraphNoAction'))).toBeTruthy();
  expect(onSubmit).not.toHaveBeenCalled();
});

it('ajoute un nœud réaction', async () => {
  await render(
    <GestureHandlerRootView>
      <PaperProvider>
        <GraphEditor
          templates={templates}
          initial={initial}
          disabled={false}
          onSubmit={jest.fn()}
        />
      </PaperProvider>
    </GestureHandlerRootView>,
  );
  await fireEvent.press(screen.getByText(i18n.t('Reaction')));
  expect(screen.getAllByText(i18n.t('TapToChoose'))).toHaveLength(2);
});
