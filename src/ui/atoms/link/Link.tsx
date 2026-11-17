import React, { HTMLAttributeAnchorTarget, MouseEvent, ReactNode } from 'react';
import clsx from 'clsx';
import { Link as RouterLink } from 'react-router-dom';

import classes from './Link.module.scss';

type TProps = {
  children: ReactNode;
  href?: string;
  to?: string;
  className?: string;
  underline?: boolean;
  target?: HTMLAttributeAnchorTarget;
  onClick?: () => void;
};

export default function Link(props: TProps) {
  const {
    children, href, to, className = '', underline = false, target, onClick,
  } = props;

  const linkClassName = clsx(classes.link, className, underline && classes.link_underline);
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.stopPropagation();
    onClick?.();
  };

  return (
    to ? (
      <RouterLink
        to={to}
        className={linkClassName}
        target={target}
        onClick={handleClick}
      >
        {children}
      </RouterLink>
    ) : (
      <a
        href={href}
        className={linkClassName}
        target={target}
        onClick={handleClick}
      >
        <div>
          {children}
        </div>
      </a>
    )
  );
}
