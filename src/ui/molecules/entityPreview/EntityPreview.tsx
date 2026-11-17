import React, { PropsWithChildren, ReactNode } from 'react';
import clsx from 'clsx';

import Card from 'ui/atoms/card/Card';
import Center from 'ui/atoms/center/Center';
import ErrorState from 'ui/atoms/errorState/ErrorState';
import Flex from 'ui/atoms/flex/Flex';
import Loader from 'ui/atoms/loader/Loader';
import Paragraph from 'ui/atoms/typography/Paragraph';
import Title from 'ui/atoms/typography/Title';

import classes from './EntityPreview.module.scss';

type TProps = PropsWithChildren & {
  placeholder: string;
  title?: string;
  description?: string;
  isLoading?: boolean;
  isError?: boolean;
  actions?: ReactNode;
  className?: string;
};

export default function EntityPreview(props: TProps) {
  const {
    placeholder, title, description, isLoading, isError, actions, className, children,
  } = props;

  const renderContent = () => {
    if (isLoading) {
      return (
        <Flex vertical gap={16}>
          {actions && <Flex justify="flex-end">{actions}</Flex>}
          <Center className={classes.entity_preview__placeholder}>
            <Loader />
          </Center>
        </Flex>
      );
    }

    if (isError) {
      return (
        <Flex vertical gap={16}>
          {actions && <Flex justify="flex-end">{actions}</Flex>}
          <ErrorState />
        </Flex>
      );
    }

    if (!title) {
      return (
        <Flex vertical gap={16}>
          {actions && <Flex justify="flex-end">{actions}</Flex>}
          <Center className={classes.entity_preview__placeholder}>
            <Paragraph color="secondary">{placeholder}</Paragraph>
          </Center>
        </Flex>
      );
    }

    return (
      <Flex vertical gap={16}>
        <Flex vertical gap={8}>
          <Flex justify="space-between" align="center" gap={12} wrap="wrap">
            <Title level={4}>{title}</Title>
            {actions && <Flex align="center" gap={12}>{actions}</Flex>}
          </Flex>
          {description && (
            <Paragraph color="secondary" className={classes.entity_preview__description}>
              {description}
            </Paragraph>
          )}
        </Flex>
        {children}
      </Flex>
    );
  };

  return (
    <Card className={clsx(classes.entity_preview, className)}>
      {renderContent()}
    </Card>
  );
}
