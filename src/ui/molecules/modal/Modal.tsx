import React from 'react';
import { Modal as CuiModal, ModalProps } from 'antd';
import { useTranslation } from 'react-i18next';

import Button from 'ui/atoms/button/Button';
import Flex from 'ui/atoms/flex/Flex';
import Title from 'ui/atoms/typography/Title';

import { ns } from 'utils/locales';
import { MODAL_Z_INDEX } from 'utils/zIndices';

import classes from './Modal.module.scss';

export type TModalProps = ModalProps & {
  title?: string;
  isCloseDisabled?: boolean;
  onClose?: () => void;
};

export default function Modal(props: TModalProps) {
  const {
    title, children, isCloseDisabled, onClose, ...rest
  } = props;

  const { t } = useTranslation();

  return (
    <CuiModal
      destroyOnClose
      maskClosable
      footer={null}
      closeIcon={null}
      onCancel={onClose}
      zIndex={MODAL_Z_INDEX}
      classNames={{
        content: classes.content,
      }}
      {...rest}
    >
      {title && (
        <Flex justify="space-between" align="center" className={classes.header}>
          <Title level={3}>{title}</Title>
          <Button disabled={isCloseDisabled} onClick={onClose}>{t(`${ns.buttons}:close`)}</Button>
        </Flex>
      )}
      {children}
    </CuiModal>
  );
}
