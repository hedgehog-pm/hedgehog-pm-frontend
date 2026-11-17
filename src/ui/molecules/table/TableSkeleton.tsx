import React from 'react';
import { ColumnsType } from 'antd/es/table';

import SkeletonOneLine from 'ui/atoms/skeleton/SkeletonOneLine';
import Table from 'ui/molecules/table/Table';

type TProps<T> = {
  columns: ColumnsType<T>;
  rows?: number;
  showHeader?: boolean;
  size?: 'small' | 'middle' | 'large';
  className?: string;
};

const DEFAULT_ROWS = 5;

export default function TableSkeleton<T>(props: TProps<T>) {
  const {
    columns, rows = DEFAULT_ROWS, showHeader, size, className,
  } = props;

  const skeletonColumns = columns.map((column) => ({
    ...column,
    sorter: false,
    render: () => <SkeletonOneLine />,
  }));

  return (
    <Table
      className={className}
      rowKey="id"
      dataSource={Array.from({ length: rows }, (_, index) => ({ id: index }))}
      columns={skeletonColumns as ColumnsType<object>}
      showHeader={showHeader}
      size={size}
      pagination={false}
    />
  );
}
