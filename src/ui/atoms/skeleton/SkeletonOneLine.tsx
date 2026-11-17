import React from 'react';

import Skeleton, { TSkeletonProps } from './Skeleton';
import classes from './SkeletonOneLine.module.scss';

type TProps = TSkeletonProps;

export default function SkeletonOneLine(props: TProps) {
  const {
    children, ...rest
  } = props;

  return (
    <Skeleton
      paragraph={{ className: classes.skeleton_paragraph, rows: 0 }}
      title={{ className: classes.skeleton_title, width: '100%' }}
      active
      {...rest}
    >
      {children}
    </Skeleton>
  );
}
