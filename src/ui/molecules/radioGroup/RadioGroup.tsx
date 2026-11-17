import React, { ReactNode } from 'react';
import { Radio as CuiRadio, RadioChangeEvent } from 'antd';

import Flex from 'ui/atoms/flex/Flex';
import Radio from 'ui/atoms/radio/Radio';

type TRadioOption = {
  label: ReactNode;
  value: string;
}

export type TRadioGroupProps = {
  options: TRadioOption[];
  value?: string;
  name?: string;
  onChange?: (value: string) => void;
};

export default function RadioGroup(props: TRadioGroupProps) {
  const {
    options, value, name, onChange,
  } = props;

  const handleChange = (e: RadioChangeEvent) => {
    onChange?.(e.target.value);
  };

  return (
    <CuiRadio.Group name={name} value={value} onChange={handleChange}>
      <Flex vertical gap={12}>
        {options.map(({ label, value }) => (
          <Radio value={value} key={value}>{label}</Radio>
        ))}
      </Flex>
    </CuiRadio.Group>
  );
}
