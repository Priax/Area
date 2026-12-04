import type {ComponentProps} from 'react';
import {StatusBar} from 'react-native';
import {MaterialDesignIcons} from '@react-native-vector-icons/material-design-icons/static';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useTranslation} from 'react-i18next';
import {queries} from '@/src/api/endpoints';
import {useApiQuery} from '@/src/hooks/useApiQuery';
import type {MainTabParamList, RootScreenProps} from '@/src/navigation/types';

import HomePage from './home';
import ProfilePage from './profile';
import ServicesPage from './services';
import TasksPage from './tasks';
import AdminPage from './admin';

const Tab = createBottomTabNavigator<MainTabParamList>();

type IconName = ComponentProps<typeof MaterialDesignIcons>['name'];

const tabIcon =
  (name: IconName) =>
  ({color}: {color: string}) => (
    <MaterialDesignIcons name={name} color={color} size={26} />
  );

const icons = {
  Home: tabIcon('home'),
  Services: tabIcon('shape-outline'),
  Tasks: tabIcon('format-list-checkbox'),
  Profil: tabIcon('account'),
  Admin: tabIcon('security'),
};

export default function MainAppPage(_props: RootScreenProps<'MainApp'>) {
  const {t} = useTranslation();
  const {data: user} = useApiQuery(
    queries.currentUser.key,
    queries.currentUser.fetch,
  );

  return (
    <>
      <StatusBar barStyle="dark-content" />
      <Tab.Navigator
        initialRouteName="Home"
        screenOptions={{headerShown: false, animation: 'shift'}}>
        <Tab.Screen
          name="Home"
          component={HomePage}
          options={{tabBarLabel: t('Home'), tabBarIcon: icons.Home}}
        />
        <Tab.Screen
          name="Services"
          component={ServicesPage}
          options={{tabBarLabel: t('Services'), tabBarIcon: icons.Services}}
        />
        <Tab.Screen
          name="Tasks"
          component={TasksPage}
          options={{tabBarLabel: t('Tasks'), tabBarIcon: icons.Tasks}}
        />
        <Tab.Screen
          name="Profil"
          component={ProfilePage}
          options={{tabBarLabel: t('Profile'), tabBarIcon: icons.Profil}}
        />
        {user?.role === 'ADMIN' && (
          <Tab.Screen
            name="Admin"
            component={AdminPage}
            options={{tabBarLabel: t('Admin'), tabBarIcon: icons.Admin}}
          />
        )}
      </Tab.Navigator>
    </>
  );
}
