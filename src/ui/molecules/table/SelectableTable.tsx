import React from 'react';
import { ColumnsType } from 'antd/es/table';

import { useBasePagination } from 'utils/pagination/useBasePagination';

import Table from './Table';
import classes from './SelectableTable.module.scss';

type TRecord = {
  id: string;
};

type TPagination = {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
};

type TProps<T extends TRecord> = {
  dataSource: T[];
  columns: ColumnsType<T>;
  pagination?: TPagination;
  selectedId?: string;
  loading?: boolean;
  showHeader?: boolean;
  disabled?: boolean;
  emptyTitle?: string;
  emptyDescription?: string | null;
  className?: string;
  onSelect: (record: T) => void;
};

export default function SelectableTable<T extends TRecord>(props: TProps<T>) {
  const {
    dataSource, columns, pagination, selectedId, loading, disabled, emptyTitle, emptyDescription,
    className, onSelect, showHeader,
  } = props;

  const { basePagination } = useBasePagination();

  const select = (record: T) => {
    if (!disabled) onSelect(record);
  };

  return (
    <Table
      className={className}
      dataSource={dataSource}
      columns={columns as ColumnsType<object>}
      rowKey="id"
      loading={loading}
      showHeader={showHeader}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      rowClassName={classes.selectable_table__row}
      pagination={pagination ? {
        ...basePagination,
        current: pagination.page,
        pageSize: pagination.pageSize,
        total: pagination.total,
        showSizeChanger: false,
        onChange: pagination.onChange,
      } : false}
      rowSelection={{
        type: 'radio',
        selectedRowKeys: selectedId ? [selectedId] : [],
        getCheckboxProps: () => ({ disabled }),
        onChange: (_, [record]) => select(record as T),
      }}
      onRow={(record) => ({ onClick: () => select(record as T) })}
    />
  );
}
