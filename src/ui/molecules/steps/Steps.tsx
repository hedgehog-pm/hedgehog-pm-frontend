import React, { Fragment } from 'react';
import clsx from 'clsx';

import Paragraph from 'ui/atoms/typography/Paragraph';
import Flex from 'ui/atoms/flex/Flex';

import classes from './Steps.module.scss';

type TProps = {
  stepsNumber: number;
  currentStep?: number;
};

export default function Steps(props: TProps) {
  const { stepsNumber, currentStep = 0 } = props;

  return (
    <Flex align="center">
      {Array.from({ length: stepsNumber }).map((_, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <div
              className={clsx(classes.step_divider, {
                [classes.step_divider_is_accent]: i <= currentStep,
              })}
            />
          )}
          <div
            className={clsx(classes.step_item, {
              [classes.step_item_is_current]: i === currentStep,
              [classes.step_item_is_finished]: i < currentStep,
            })}
          >
            <Paragraph variant="footnote-large" weight="medium">{i + 1}</Paragraph>
          </div>
        </Fragment>
      ))}
    </Flex>
  );
}
