import React from 'react';
import { useController, useFormContext } from 'react-hook-form';

import StatusBadge, { TStatusBadgeProps } from 'ui/atoms/statusBadge/StatusBadge';

type TProps = {
  name: string;
} & TStatusBadgeProps;

export default function FormStatusBadge(props: TProps) {
  const {
    name, value, onChange, ...restProps
  } = props;

  const { control } = useFormContext();
  const { field } = useController({
    name,
    control,
    defaultValue: '',
  });

  const handleChange = (value: boolean) => {
    field.onChange(value);
    onChange?.(value);
  };

  return (
    <StatusBadge
      name={name}
      value={field.value}
      onChange={handleChange}
      {...restProps}
    />
  );
}
