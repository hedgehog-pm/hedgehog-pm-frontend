import React, { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import Flex from 'ui/atoms/flex/Flex';
import Button from 'ui/atoms/button/Button';

import { CONFIRMATION_MODAL_Z_INDEX } from 'utils/zIndices';
import { ns } from 'utils/locales';

import Modal, { TModalProps } from './Modal';
import classes from './ConfirmationModal.module.scss';

type TProps = Omit<TModalProps, 'children' | 'onClose' | 'open'> & {
  open: boolean;
  onClose: () => void;
  content: ReactNode;
  confirmLoading?: boolean;
  onConfirm: () => void;
}

export default function ConfirmationModal(props: TProps) {
  const {
    content, confirmLoading, onConfirm, onClose, open, ...rest
  } = props;

  const { t } = useTranslation();

  return (
    <Modal
      onClose={onClose}
      open={open}
      width={548}
      {...rest}
      zIndex={CONFIRMATION_MODAL_Z_INDEX}
      isCloseDisabled={confirmLoading}
      maskClosable={!confirmLoading}
      keyboard={!confirmLoading}
    >
      {content}
      <Flex gap={12} className={classes.footer}>
        <Button variant="error" loading={confirmLoading} onClick={onConfirm}>{t(`${ns.buttons}:confirm`)}</Button>
        <Button disabled={confirmLoading} onClick={onClose}>{t(`${ns.buttons}:cancel`)}</Button>
      </Flex>
    </Modal>
  );
}
