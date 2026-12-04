import {createNativeStackNavigator} from '@react-navigation/native-stack';
import type {TabScreenProps, TasksStackParamList} from '@/src/navigation/types';

import TasksListPage from './list';
import TaskEditorPage from './new';
import TaskDetailPage from './detail';

const Stack = createNativeStackNavigator<TasksStackParamList>();

export default function TasksPage(_props: TabScreenProps<'Tasks'>) {
  return (
    <Stack.Navigator
      initialRouteName="TasksList"
      screenOptions={{headerShown: false, animation: 'slide_from_right'}}>
      <Stack.Screen name="TasksList" component={TasksListPage} />
      <Stack.Screen name="TaskEditor" component={TaskEditorPage} />
      <Stack.Screen name="TaskDetail" component={TaskDetailPage} />
    </Stack.Navigator>
  );
}
