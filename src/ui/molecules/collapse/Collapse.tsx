import React from 'react';
import { Collapse as CuiCollapse, CollapseProps } from 'antd';
import clsx from 'clsx';

import classes from './Collapse.module.scss';

type TProps = CollapseProps;

export default function Collapse(props: TProps) {
  const { className, ...rest } = props;

  return (
    <CuiCollapse className={clsx(classes.collapse, className)} {...rest} />
  );
}
