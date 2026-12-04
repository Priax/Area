import {
  CommonActions,
  createNavigationContainerRef,
} from '@react-navigation/native';
import type {RootStackParamList} from './types';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function resetTo(route: keyof RootStackParamList) {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({index: 0, routes: [{name: route}]}),
    );
  }
}
