import React from 'react';
import { Checkbox as CuiCheckbox, type CheckboxProps } from 'antd';
import clsx from 'clsx';

import classes from './Checkbox.module.scss';

export type TCheckboxProps = CheckboxProps;

export default function Checkbox(props: TCheckboxProps) {
  const {
    className, checked, indeterminate, ...rest
  } = props;

  return (
    <CuiCheckbox
      checked={checked}
      indeterminate={indeterminate}
      className={clsx(classes.checkbox, className, {
        [classes.checkbox_checked]: checked,
        [classes.checkbox_indeterminate]: indeterminate,
      })}
      {...rest}
    />
  );
}
