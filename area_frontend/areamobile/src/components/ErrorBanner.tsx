import {StyleSheet} from 'react-native';
import Animated, {
  FadeInDown,
  FadeOut,
  ReduceMotion,
} from 'react-native-reanimated';
import {Button, Text} from 'react-native-paper';
import {useTranslation} from 'react-i18next';
import i18n from '@/i18n';
import {ApiError} from '@/src/api/client';

export type StatusMessages = Partial<Record<number, string>>;

export function errorMessage(
  error: ApiError,
  byStatus: StatusMessages = {},
): string {
  switch (error.kind) {
    case 'network':
      return i18n.t('ErrorNetwork');
    case 'timeout':
      return i18n.t('ErrorTimeout');
    case 'unauthorized':
      return i18n.t('ErrorSession');
  }
  const status = error.status ?? 0;
  if (byStatus[status]) {
    return byStatus[status];
  }
  if (status === 400) {
    return i18n.t('ErrorBadRequest');
  }
  if (status === 403) {
    return i18n.t('ErrorForbidden');
  }
  if (status === 404) {
    return i18n.t('ErrorNotFound');
  }
  if (status >= 500) {
    return i18n.t('ErrorServer');
  }
  return i18n.t('ErrorUnknown');
}

type Props = {
  error: ApiError | null;
  cachedAt?: number | null;
  onRetry?: () => void;
  byStatus?: StatusMessages;
};

export default function ErrorBanner({
  error,
  cachedAt,
  onRetry,
  byStatus,
}: Props) {
  const {t} = useTranslation();
  if (!error || error.kind === 'unauthorized') {
    return null;
  }
  return (
    <Animated.View
      style={styles.banner}
      entering={FadeInDown.duration(250).reduceMotion(ReduceMotion.System)}
      exiting={FadeOut.duration(200).reduceMotion(ReduceMotion.System)}>
      <Text style={styles.text}>{errorMessage(error, byStatus)}</Text>
      {cachedAt ? (
        <Text style={styles.text}>
          {t('OfflineData', {date: new Date(cachedAt).toLocaleString()})}
        </Text>
      ) : null}
      {onRetry ? (
        <Button compact onPress={onRetry}>
          {t('Retry')}
        </Button>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    width: '83%',
    padding: 12,
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: '#FDECEA',
  },
  text: {
    color: '#611A15',
  },
});
