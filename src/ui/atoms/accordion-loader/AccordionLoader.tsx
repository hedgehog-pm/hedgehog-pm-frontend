import React from 'react';
import clsx from 'clsx';

import classes from './AccordionLoader.module.scss';

const BLOCKS = ['█', '▓', '▒'];
const TRACK_GLYPH = '░';
const TRACK_LENGTH = 16;

type TProps = {
  className?: string;
};

export default function AccordionLoader(props: TProps) {
  const { className } = props;

  return (
    <span role="status" className={clsx(classes.accordion_loader, className)}>
      <span aria-hidden className={classes.accordion_loader__track}>
        {TRACK_GLYPH.repeat(TRACK_LENGTH)}
      </span>
      {BLOCKS.map((glyph) => (
        <span key={glyph} aria-hidden className={classes.accordion_loader__block}>
          {glyph}
        </span>
      ))}
    </span>
  );
}
