import React, { ReactElement, ReactNode } from 'react';
import { DrawerProps, Drawer as CuiDrawer } from 'antd';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';

import Title from 'ui/atoms/typography/Title';
import Button from 'ui/atoms/button/Button';
import Flex from 'ui/atoms/flex/Flex';

import { ns } from 'utils/locales';
import { DRAWER_Z_INDEX } from 'utils/zIndices';

import classes from './Drawer.module.scss';

type TProps = DrawerProps & {
  title?: string | ReactNode;
  headerExtra?: ReactElement;
  closeDisabled?: boolean;
};

export default function Drawer(props: TProps) {
  const {
    title, headerExtra, closeDisabled, children, onClose, classNames, width, rootClassName, ...rest
  } = props;
  const { header, body, ...restClassNames } = classNames ?? {};

  const { t } = useTranslation();

  return (
    <CuiDrawer
      classNames={{
        header: clsx(classes.header, header),
        body: clsx(classes.body, body),
        ...restClassNames,
      }}
      rootClassName={clsx({ [classes.root_default_width]: width === undefined }, rootClassName)}
      placement="left"
      width={width ?? '76%'}
      zIndex={DRAWER_Z_INDEX}
      onClose={onClose}
      {...rest}
    >
      {title && (
        <Flex justify="space-between" align="center" className={classes.custom_header}>
          <Title level={3}>{title}</Title>
          <Flex align="center" gap={12}>
            {headerExtra}
            <Button disabled={closeDisabled} onClick={onClose}>{t(`${ns.buttons}:close`)}</Button>
          </Flex>
        </Flex>
      )}
      {children}
    </CuiDrawer>
  );
}
