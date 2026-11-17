import React from 'react';
import { useController, useFormContext } from 'react-hook-form';

import Select, { TSelectProps } from 'ui/atoms/select/Select';
import Paragraph from 'ui/atoms/typography/Paragraph';

import classes from './Form.module.scss';

type TProps = {
  name: string;
  label?: string;
  classNameFormItem?: string;
} & TSelectProps;

export default function FormSelect(props: TProps) {
  const {
    name, label, classNameFormItem, id, onChange, ...restProps
  } = props;

  const { control } = useFormContext();
  const { field, fieldState } = useController({
    name,
    control,
    defaultValue: '',
  });

  const handleChange = (newValue: string | string[]) => {
    field.onChange(newValue);
    onChange?.(newValue);
  };

  return (
    <div className={classNameFormItem}>
      {label && (
        <label htmlFor={id}>
          <Paragraph weight="bold" className={classes.label}>{label}</Paragraph>
        </label>
      )}
      <Select
        name={name}
        value={field.value}
        id={id}
        // @ts-ignore
        onChange={handleChange}
        error={!!fieldState?.error}
        errorMessage={fieldState.error?.message}
        {...restProps}
      />
    </div>
  );
}
