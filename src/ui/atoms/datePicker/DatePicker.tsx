import React from 'react';
import { DatePicker as CuiDatePicker, type DatePickerProps } from 'antd';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';

import Calendar from '../icons/new/Calendar';
import ClearIcon from '../icons/new/Clear';
import Paragraph from '../typography/Paragraph';

import classes from './DatePicker.module.scss';
import Collapse from '../../animations/collapseHidden/Collapse';
import { ns } from '../../../utils/locales';

export type TDatePickerProps = DatePickerProps & {
  error?: boolean;
  errorMessage?: string;
};

export default function DatePicker(props: TDatePickerProps) {
  const {
    className, error, errorMessage, allowClear, ...rest
  } = props;

  const { t } = useTranslation();

  return (
    <div>
      <CuiDatePicker
        allowClear={{ clearIcon: <ClearIcon /> }}
        className={clsx(classes.date_picker, className)}
        suffixIcon={<Calendar />}
        placeholder={t(`${ns.placeholders}:selectDate`)}
        {...rest}
      />
      <Collapse isOpen={!!errorMessage}>
        <Paragraph color="error" className={classes.error_message}>{errorMessage}</Paragraph>
      </Collapse>
    </div>
  );
}
