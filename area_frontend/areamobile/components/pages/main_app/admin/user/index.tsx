import {StyleSheet} from 'react-native';
import {
  ActivityIndicator,
  DataTable,
  IconButton,
  Text,
} from 'react-native-paper';
import {useTranslation} from 'react-i18next';
import {api, type User} from '@/src/api/endpoints';
import {getSession} from '@/src/api/session';
import {useApiQuery} from '@/src/hooks/useApiQuery';
import {useAction} from '@/src/hooks/useAction';
import ErrorBanner from '@/src/components/ErrorBanner';
import PaginatedTable from '@/src/components/PaginatedTable';
import Screen from '@/src/components/Screen';
import {confirmDelete} from '@/src/components/confirm';
import {colors, screen} from '@/src/theme';
import type {AdminScreenProps} from '@/src/navigation/types';

async function fetchOtherUsers() {
  const users = await api.getUsers();
  const me = Number(getSession()?.userId);
  return users.filter(user => user.id !== me);
}

export default function AdminUserPage(_props: AdminScreenProps<'AdminUser'>) {
  const {t} = useTranslation();
  const query = useApiQuery('adminUsers', fetchOtherUsers);
  const remove = useAction();
  const users = query.data ?? [];
  const loading = (query.loading && !query.data) || remove.running;

  function removeUser(user: User) {
    confirmDelete(
      t('ConfirmDeleteUser', {name: `${user.name} ${user.surname}`}),
      async () => {
        const ok = await remove.run(() => api.deleteUser(user.id));
        if (ok) {
          query.refresh();
        }
      },
    );
  }

  return (
    <Screen title={t('RemoveUsers')}>
      <ErrorBanner
        error={query.error}
        cachedAt={query.cachedAt}
        onRetry={query.refresh}
      />
      <ErrorBanner error={remove.error} />
      {loading ? (
        <ActivityIndicator size="large" style={screen.spacer} />
      ) : users.length === 0 ? (
        <Text style={screen.spacer}>{t('NoUsers')}</Text>
      ) : (
        <PaginatedTable
          items={users}
          rowKey={user => user.id}
          columns={[
            {title: t('Name'), flex: 2},
            {title: t('Email'), flex: 2},
            {title: t('Actions')},
          ]}
          renderRow={user => (
            <>
              <DataTable.Cell style={styles.wide}>
                {user.name} {user.surname}
              </DataTable.Cell>
              <DataTable.Cell style={styles.wide}>{user.email}</DataTable.Cell>
              <DataTable.Cell>
                <IconButton
                  disabled={query.cachedAt !== null}
                  onPress={() => removeUser(user)}
                  icon="delete"
                  iconColor={colors.danger}
                  accessibilityLabel={t('Delete')}
                />
              </DataTable.Cell>
            </>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  wide: {
    flex: 2,
  },
});
