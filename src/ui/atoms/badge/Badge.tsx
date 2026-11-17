import React, { type PropsWithChildren } from 'react';
import clsx from 'clsx';

import ButtonNonUi from '../button/ButtonNonUi';
import CancelAltIcon from '../icons/new/CancelAlt';

import classes from './Badge.module.scss';

export type TBadgeVariant = 'neutral' | 'danger' | 'warning' | 'success' | 'accent' | 'purple' | 'black';

type TProps = PropsWithChildren & {
  variant?: TBadgeVariant;
  className?: string;
  bordered?: boolean;
  deleteLabel?: string;
  onDelete?: () => void;
};

export default function Badge(props: TProps) {
  const {
    children,
    variant = 'neutral',
    className,
    bordered = false,
    deleteLabel,
    onDelete,
  } = props;

  return (
    <div className={clsx(classes.badge, {
      [classes.badge_variant_danger]: variant === 'danger',
      [classes.badge_variant_warning]: variant === 'warning',
      [classes.badge_variant_success]: variant === 'success',
      [classes.badge_variant_accent]: variant === 'accent',
      [classes.badge_variant_purple]: variant === 'purple',
      [classes.badge_variant_black]: variant === 'black',
      [classes.badge_bordered]: bordered,
    }, className)}
    >
      {children}
      {onDelete && (
        <ButtonNonUi aria-label={deleteLabel} onClick={onDelete}>
          <CancelAltIcon />
        </ButtonNonUi>
      )}
    </div>
  );
}
