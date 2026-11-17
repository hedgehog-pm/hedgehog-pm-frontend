import React from 'react';
import { useController, useFormContext, useFormState } from 'react-hook-form';
import dayjs, { Dayjs } from 'dayjs';

import DatePicker, { TDatePickerProps } from 'ui/atoms/datePicker/DatePicker';
import Paragraph from 'ui/atoms/typography/Paragraph';

import classes from './Form.module.scss';

type TProps = {
  name: string;
  label?: string;
  classNameFormItem?: string;
} & TDatePickerProps;

export default function FormDatePicker(props: TProps) {
  const {
    name, label, classNameFormItem, type, id, onChange, ...restProps
  } = props;

  const { control, resetField } = useFormContext();
  const formState = useFormState();
  const { field, fieldState } = useController({
    name,
    control,
    defaultValue: '',
  });

  const handleChange = (date: Dayjs | null) => {
    field.onChange(date?.toDate() ?? null);
    // @ts-ignore
    onChange?.(date, date?.toString());
  };

  return (
    <div className={classNameFormItem}>
      {label && (
        <label htmlFor={id}>
          <Paragraph weight="bold" className={classes.label}>{label}</Paragraph>
        </label>
      )}
      <DatePicker
        name={name}
        // @ts-ignore
        value={field.value ? dayjs(field.value) : ''}
        id={id}
        onChange={handleChange}
        type={type}
        error={!!fieldState?.error}
        errorMessage={formState.errors[name]?.message?.toString()}
        {...restProps}
      />
    </div>
  );
}
