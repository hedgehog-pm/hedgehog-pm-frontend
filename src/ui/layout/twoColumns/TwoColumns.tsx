import React, { PropsWithChildren } from 'react';
import clsx from 'clsx';

import classes from './TwoColumns.module.scss';

type TProps = PropsWithChildren<{ className?: string }>;

export default function TwoColumns(props: TProps) {
  const { children, className } = props;

  return (
    <div className={clsx(classes.two_columns, className)}>
      {children}
    </div>
  );
}
