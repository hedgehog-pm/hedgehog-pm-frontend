import React, { type ReactNode } from 'react';
import { Result } from 'antd';
import { type ResultStatusType } from 'antd/es/result';
import { useTranslation } from 'react-i18next';
import { ns } from '../../../utils/locales';

const SUPPORTED_CODES = [403, 404, 500];

type TProps = {
  errorCode?: number;
  title?: ReactNode;
  message?: ReactNode;
  illustrated?: boolean;
  className?: string;
};

export default function ErrorState(props: TProps) {
  const {
    errorCode, title, message, illustrated = true, className,
  } = props;

  const { t } = useTranslation();

  const illustration = errorCode && SUPPORTED_CODES.includes(errorCode) ? errorCode as ResultStatusType : '500';

  return (
    <Result
      status={illustrated ? illustration : 'error'}
      title={title ?? errorCode}
      subTitle={message ?? t(`${ns.errors}:requestError`)}
      className={className}
    />
  );
}
