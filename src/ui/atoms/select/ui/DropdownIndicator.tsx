import React from 'react';
import clsx from 'clsx';

import classes from '../Select.module.scss';
import ChevronUpIcon from '../../icons/new/ChevronUp';

type TProps = {
  menuIsOpen: boolean;
};

export default function DropdownIndicator(props: TProps) {
  const { menuIsOpen } = props;

  return (
    <ChevronUpIcon className={clsx(classes.dropdown_indicator, {
      [classes.dropdown_indicator_collapsed]: menuIsOpen,
    })}
    />
  );
}
