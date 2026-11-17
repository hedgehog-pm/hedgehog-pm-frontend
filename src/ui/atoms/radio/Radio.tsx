import React from 'react';
import { Radio as CuiRadio, RadioProps } from 'antd';

type TProps = RadioProps;

export default function Radio(props: TProps) {
  return (
    <CuiRadio {...props} />
  );
}
