import React, { PropsWithChildren, ReactNode } from 'react';
import clsx from 'clsx';

import classes from './Overlay.module.scss';

type TProps = PropsWithChildren & {
  open: boolean;
  content: ReactNode;
};

export default function Overlay(props: TProps) {
  const { open, content, children } = props;

  return (
    <>
      <div className={clsx(classes.overlay__content, open && classes.overlay__content_covered)}>
        {children}
      </div>
      {open && <div className={classes.overlay__layer}>{content}</div>}
    </>
  );
}
