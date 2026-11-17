import React from 'react';
import { useController, useFormContext } from 'react-hook-form';
import { CheckboxChangeEvent } from 'antd/es/checkbox';

import Flex from 'ui/atoms/flex/Flex';
import Checkbox, { TCheckboxProps } from 'ui/atoms/checkbox/Checkbox';
import Paragraph from 'ui/atoms/typography/Paragraph';

type TProps = {
  name: string;
  label?: string;
  classNameFormItem?: string;
} & TCheckboxProps;

export default function FormCheckbox(props: TProps) {
  const {
    name, label, classNameFormItem, type, id, onChange, ...restProps
  } = props;

  const { control } = useFormContext();
  const { field } = useController({
    name,
    control,
    defaultValue: '',
  });

  const handleChange = (e: CheckboxChangeEvent) => {
    field.onChange(e.target.checked);
    onChange?.(e);
  };

  return (
    <Flex align="center" gap={12} className={classNameFormItem}>
      <Checkbox
        name={name}
        checked={field.value}
        id={id}
        onChange={handleChange}
        type={type}
        {...restProps}
      />
      {label && (
        <label htmlFor={id}>
          <Paragraph>{label}</Paragraph>
        </label>
      )}
    </Flex>
  );
}
