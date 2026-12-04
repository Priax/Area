import {createNativeStackNavigator} from '@react-navigation/native-stack';
import type {AdminStackParamList, TabScreenProps} from '@/src/navigation/types';

import AdminUserPage from './user';

const Stack = createNativeStackNavigator<AdminStackParamList>();

export default function AdminPage(_props: TabScreenProps<'Admin'>) {
  return (
    <Stack.Navigator
      initialRouteName="AdminUser"
      screenOptions={{headerShown: false, animation: 'slide_from_right'}}>
      <Stack.Screen name="AdminUser" component={AdminUserPage} />
    </Stack.Navigator>
  );
}
