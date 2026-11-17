import React from 'react';
import clsx from 'clsx';

import Paragraph from 'ui/atoms/typography/Paragraph';
import Flex from 'ui/atoms/flex/Flex';
import LampIcon from 'ui/atoms/icons/new/Lamp';
import LightbulbIcon from 'ui/atoms/icons/lightbulb.svg?react';

import classes from './FactsBlock.module.scss';

type TProps = {
  facts: string[];
  size?: 'mini' | 'medium';
  bordered?: boolean;
  variant?: 'accent' | 'error' | 'success';
  className?: string;
}

export default function FactsBlock(props: TProps) {
  const {
    facts, size = 'medium', bordered, variant = 'accent', className,
  } = props;

  return (
    <Flex
      align="center"
      gap={16}
      className={clsx(classes.facts_block, {
        [classes.facts_block_size_mini]: size === 'mini',
        [classes.facts_block_bordered]: bordered,
        [classes.facts_block_error]: variant === 'error',
        [classes.facts_block_success]: variant === 'success',
      }, className)}
    >
      {size === 'mini' ? <LightbulbIcon /> : <LampIcon />}
      {size === 'mini' ? (
        <Paragraph color={variant}>{facts.join('. ')}</Paragraph>
      ) : (
        <Flex vertical gap={4}>
          {facts.map((fact, idx) => (
            <Paragraph key={idx} color={variant}>{fact}</Paragraph>
          ))}
        </Flex>
      )}
    </Flex>
  );
}
