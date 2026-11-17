import React, { ReactNode } from 'react';
import { useController, useFormContext } from 'react-hook-form';

import Flex from 'ui/atoms/flex/Flex';
import Checkbox from 'ui/atoms/checkbox/Checkbox';

type TCheckboxOption = {
  label: ReactNode;
  value: string;
}

type TProps = {
  name: string;
  options?: TCheckboxOption[];
  onChange?: (value: string[]) => void;
};

export default function FormCheckboxGroup(props: TProps) {
  const {
    name, options, onChange,
  } = props;

  const { control } = useFormContext();
  const { field, fieldState } = useController({
    name,
    control,
    defaultValue: '',
  });

  const handleChange = (value: string) => {
    let newValue: string[] | null = field.value;

    if (!newValue) newValue = [value];
    else {
      const valueIndex = newValue.indexOf(value);

      if (valueIndex === -1) newValue = [...newValue, value];
      else newValue.splice(valueIndex, 1);
    }

    field.onChange(newValue);
    onChange?.(newValue);
  };

  return (
    <div>
      <input hidden value={field.value ?? ''} name={name} onChange={() => {}} />
      <Flex vertical gap={8}>
        {options?.map(({ value, label }) => (
          <Flex key={value} align="center" gap={10}>
            <Checkbox
              id={`${name}${value}`}
              value={value}
              checked={field.value?.includes(value)}
              onChange={((e) => handleChange(e.target.value))}
            />
            <label htmlFor={`${name}${value}`}>
              {label}
            </label>
          </Flex>
        ))}
      </Flex>
    </div>
  );
}
