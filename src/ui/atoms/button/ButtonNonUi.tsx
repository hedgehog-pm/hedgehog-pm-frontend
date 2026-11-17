import React, { type HTMLAttributes } from 'react';
import clsx from 'clsx';

import classes from './ButtonNonUi.module.scss';

type TProps = HTMLAttributes<HTMLButtonElement> & {
  disabled?: boolean;
};

export default function ButtonNonUi(props: TProps) {
  const { className, disabled, ...rest } = props;

  return (
    <button
      type="button"
      disabled={disabled}
      className={clsx(className, classes.button_non_ui, {
        [classes.button_non_ui_disabled]: disabled,
      })}
      {...rest}
    />
  );
}
