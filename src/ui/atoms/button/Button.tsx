import { type ButtonProps, Button as CuiButton, Flex } from 'antd';
import clsx from 'clsx';

import classes from './Button.module.scss';
import { getClassNameVariant } from './helpers/getClassNameVariant';
import { ButtonNonUi } from './ButtonNonUi';

export type TButtonVariant = 'secondary' | 'accent' | 'success' | 'error' | 'purple' | 'accent-alt' | 'ghost'
  | 'no-bg' | 'no-bg-success' | 'no-bg-error';

const noBgVariants: TButtonVariant[] = ['no-bg', 'no-bg-success', 'no-bg-error'];

type TProps = Omit<ButtonProps, 'type' | 'variant'> & {
  variant?: TButtonVariant;
};

export function Button(props: TProps) {
  const {
    className, variant, size, children, icon, ...rest
  } = props;

  if (variant && noBgVariants.includes(variant)) {
    const { htmlType, ...nativeProps } = rest;
    return (
      <ButtonNonUi
        className={clsx(classes.button_type_no_bg, {
          [classes.button_type_no_bg_disabled]: rest.disabled,
          [classes.button_type_no_bg_success]: variant === 'no-bg-success',
          [classes.button_type_no_bg_error]: variant === 'no-bg-error',
        }, className)}
        {...nativeProps}
        type={htmlType}
      >
        <Flex align="center" gap={6}>
          {icon}
          {children}
        </Flex>
      </ButtonNonUi>
    );
  }

  return (
    <CuiButton
      className={clsx(classes.button, getClassNameVariant(variant), {
        [classes.button_size_small]: size === 'small',
        [classes.button_size_large]: size === 'large',
      }, className)}
      size={size}
      icon={icon}
      {...rest}
    >
      {children}
    </CuiButton>
  );
}

export default Button;
