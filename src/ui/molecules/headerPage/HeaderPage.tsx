import React, { PropsWithChildren, useRef } from 'react';
import clsx from 'clsx';

import Card from 'ui/atoms/card/Card';

import useStickyHeader from 'utils/hooks/drawers/useStickyHeader';

import classes from './HeaderPage.module.scss';

type TProps = PropsWithChildren & {
  className?: string
  sticky?: boolean;
};

export default function HeaderPage(props: TProps) {
  const { className, sticky = true, children } = props;

  const headerRef = useRef<HTMLDivElement>(null);
  const { isTop } = useStickyHeader({ ref: headerRef });

  return (
    <Card
      className={clsx(className, classes.header_page, {
        [classes.header_page_sticky]: sticky,
        [classes.header_page_is_top]: isTop && sticky,
      })}
      ref={headerRef}
    >
      {children}
    </Card>
  );
}
