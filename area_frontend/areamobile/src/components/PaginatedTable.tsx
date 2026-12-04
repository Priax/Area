import {useState, type ReactNode} from 'react';
import {StyleSheet} from 'react-native';
import {DataTable} from 'react-native-paper';
import {ListItem} from './motion';
import {useTranslation} from 'react-i18next';

const PAGE_SIZES = [5, 10, 20];

type Column = {title: string; flex?: number};

type Props<T> = {
  items: T[];
  columns: Column[];
  rowKey: (item: T) => string | number;
  renderRow: (item: T) => ReactNode;
  onPressRow?: (item: T) => void;
};

export default function PaginatedTable<T>({
  items,
  columns,
  rowKey,
  renderRow,
  onPressRow,
}: Props<T>) {
  const {t} = useTranslation();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(page, pageCount - 1);
  const from = current * pageSize;
  const to = Math.min(from + pageSize, items.length);

  return (
    <DataTable style={styles.table}>
      <DataTable.Header>
        {columns.map(column => (
          <DataTable.Title key={column.title} style={{flex: column.flex ?? 1}}>
            {column.title}
          </DataTable.Title>
        ))}
      </DataTable.Header>
      {items.slice(from, to).map(item => (
        <ListItem key={rowKey(item)}>
          <DataTable.Row onPress={onPressRow && (() => onPressRow(item))}>
            {renderRow(item)}
          </DataTable.Row>
        </ListItem>
      ))}
      <DataTable.Pagination
        page={current}
        numberOfPages={pageCount}
        onPageChange={setPage}
        label={`${from + 1}-${to} ${t('of')} ${items.length}`}
        numberOfItemsPerPageList={PAGE_SIZES}
        numberOfItemsPerPage={pageSize}
        onItemsPerPageChange={size => {
          setPageSize(size);
          setPage(0);
        }}
        showFastPaginationControls
        selectPageDropdownLabel={t('RowsPerPage')}
      />
    </DataTable>
  );
}

const styles = StyleSheet.create({
  table: {
    marginBottom: 20,
  },
});
