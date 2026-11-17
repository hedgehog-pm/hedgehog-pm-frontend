import React from 'react';
import { useTranslation } from 'react-i18next';

import Flex from 'ui/atoms/flex/Flex';
import Paragraph from 'ui/atoms/typography/Paragraph';

import { ns } from 'utils/locales';

import classes from './EmptyText.module.scss';

type TProps = {
  title?: string;
  description?: string | null;
};

export default function EmptyText(props: TProps) {
  const { title, description } = props;

  const { t } = useTranslation();

  const resolvedTitle = title ?? t(`${ns.tables}:empty.text1`);
  const resolvedDescription = description === undefined
    ? t(`${ns.tables}:empty.text2`)
    : description;

  return (
    <Flex vertical gap={4} className={classes.empty_text}>
      <Paragraph variant="footnote-large" weight="bold">{`${resolvedTitle} 🔎`}</Paragraph>
      {resolvedDescription && (
        <Paragraph variant="footnote-large">{`${resolvedDescription} 👀`}</Paragraph>
      )}
    </Flex>
  );
}
