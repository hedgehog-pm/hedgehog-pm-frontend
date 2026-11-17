import React from 'react';
import { Table as CuiTable, TableProps } from 'antd';
import clsx from 'clsx';

import classes from './Table.module.scss';
import EmptyText from './ui/EmptyText';

type TProps = TableProps & {
  emptyTitle?: string;
  emptyDescription?: string | null;
};

export default function Table(props: TProps) {
  const {
    emptyTitle, emptyDescription, className, ...rest
  } = props;

  return (
    <div className={clsx(classes.table, className)}>
      <CuiTable
        locale={{
          emptyText: <EmptyText title={emptyTitle} description={emptyDescription} />,
        }}
        {...rest}
      />
    </div>
  );
}
