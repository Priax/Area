import {Alert} from 'react-native';
import i18n from '@/i18n';

export function confirmDelete(message: string, onConfirm: () => void) {
  Alert.alert(i18n.t('ConfirmDeleteTitle'), message, [
    {text: i18n.t('Cancel'), style: 'cancel'},
    {text: i18n.t('Delete'), style: 'destructive', onPress: onConfirm},
  ]);
}
