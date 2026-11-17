import React from 'react';

import OkIcon from '../icons/new/Ok';
import CancelIcon from '../icons/new/Cancel';

import classes from './BooleanFlag.module.scss';

type TProps = {
  value: boolean;
}

export default function BooleanFlag(props: TProps) {
  const { value } = props;

  return (
    value
      ? <OkIcon className={classes.ok_icon} />
      : <CancelIcon className={classes.cancel_icon} />
  );
}
