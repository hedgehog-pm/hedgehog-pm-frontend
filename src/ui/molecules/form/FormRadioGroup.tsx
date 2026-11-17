import React from 'react';
import { useController, useFormContext } from 'react-hook-form';

import RadioGroup, { TRadioGroupProps } from 'ui/molecules/radioGroup/RadioGroup';

type TProps = {
  name: string;
} & TRadioGroupProps;

export default function FormRadioGroup(props: TProps) {
  const {
    name, onChange, ...restProps
  } = props;

  const { control } = useFormContext();
  const { field, fieldState } = useController({
    name,
    control,
    defaultValue: '',
  });

  const handleChange = (newValue: string) => {
    field.onChange(newValue);
    onChange?.(newValue);
  };

  return (
    <RadioGroup {...props} name={name} value={field.value} onChange={handleChange} />
  );
}
