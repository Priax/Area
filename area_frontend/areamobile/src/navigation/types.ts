import type {NavigatorScreenParams} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {CompositeScreenProps} from '@react-navigation/native';

export type TasksStackParamList = {
  TasksList: undefined;
  TaskEditor: {taskId?: number} | undefined;
  TaskDetail: {taskId: number};
};

export type AdminStackParamList = {
  AdminUser: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Services: undefined;
  Tasks: NavigatorScreenParams<TasksStackParamList> | undefined;
  Profil: undefined;
  Admin: NavigatorScreenParams<AdminStackParamList> | undefined;
};

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  MainApp: NavigatorScreenParams<MainTabParamList> | undefined;
};

export type RootScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type TabScreenProps<T extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, T>,
    NativeStackScreenProps<RootStackParamList>
  >;

export type TasksScreenProps<T extends keyof TasksStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<TasksStackParamList, T>,
    TabScreenProps<'Tasks'>
  >;

export type AdminScreenProps<T extends keyof AdminStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<AdminStackParamList, T>,
    TabScreenProps<'Admin'>
  >;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
