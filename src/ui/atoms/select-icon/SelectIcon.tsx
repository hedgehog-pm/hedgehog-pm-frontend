import React, { ReactNode } from 'react';
import CuiSelect, { MultiValue, SingleValue } from 'react-select';
import clsx from 'clsx';

import QuestionIcon from 'modules/diagram/assets/icons/QuestionIcon';

import classes from './SelectIcon.module.scss';

export type TSelectIconOption = {
  value: string
  label: ReactNode
}

type TProps = {
  options: TSelectIconOption[];
  value?: string
  onChange?: (value: string) => void;
}

export default function SelectIcon(props: TProps) {
  const { options, value, onChange } = props;

  const valueOption = value
    ? options.find(({ value: curValue }) => curValue === value)
    : null;

  const handleChange = (newValue: MultiValue<TSelectIconOption>
    | SingleValue<TSelectIconOption> | null) => {
    if (Array.isArray(newValue) || !newValue) {
      return;
    }

    onChange?.((newValue as TSelectIconOption).value);
  };

  return (
    <CuiSelect<TSelectIconOption>
      components={{
        DropdownIndicator: null,
        IndicatorSeparator: null,
        Placeholder: () => <QuestionIcon />,
        Input: () => null,
      }}
      classNames={{
        control: ({ menuIsOpen }) => clsx(classes.control, {
          [classes.control_menu_is_open]: menuIsOpen,
          [classes.control_no_value]: !value,
        }),
        singleValue: () => classes.single_value,
        menu: () => classes.menu,
        menuList: () => classes.menu_list,
        option: ({ isSelected }) => clsx(classes.option, {
          [classes.option_selected]: isSelected,
        }),
      }}
      isSearchable={false}
      options={options}
      value={valueOption}
      onChange={handleChange}
    />
  );
}
