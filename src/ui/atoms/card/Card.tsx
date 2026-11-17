import React,  {
  type CSSProperties, type ForwardedRef, forwardRef, type PropsWithChildren,
} from 'react';
import clsx from 'clsx';

import classes from './Card.module.scss';

type TProps = PropsWithChildren & {
  className?: string;
  style?: CSSProperties;
};

function Card(props: TProps, ref: ForwardedRef<HTMLDivElement>) {
  const { className, style, children } = props;

  return (
    <div className={clsx(classes.card, className)} style={style} ref={ref}>
      {children}
    </div>
  );
}

export default forwardRef(Card);
