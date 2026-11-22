import {
  type ChangeEvent, type ReactElement, type ReactNode, useState, type FocusEventHandler,
} from 'react';
import { type InputProps, Input as CuiInput } from 'antd';
import clsx from 'clsx';
import type { PasswordProps } from 'antd/es/input/Password';
import { type TextAreaProps } from 'antd/es/input';

import classes from './Input.module.scss';
import Collapse from '../../animations/collapseHidden/Collapse';
import Paragraph from '../typography/Paragraph';
import ShowIcon from '../icons/new/Show';
import HideIcon from '../icons/new/Hide';
import { sleep } from '../../../utils/asyncHelpers';
import ClearIcon from '../icons/new/Clear';

export type TInputProps = Omit<InputProps & TextAreaProps, 'onChange' | 'prefix'> & {
  dropdown?: ReactElement;
  dropdownContainerClassname?: string;
  dropdownVisible?: boolean;
  error?: boolean;
  errorMessage?: string;
  prefix?: ReactNode;
  inputContainerClassName?: string;
  onChange?: (value: string) => void;
  iconRender?: PasswordProps['iconRender'];
  errorMessageId?: string;
};

const BLUR_DELAY_MS = 100;

export default function Input(props: TInputProps) {
  const {
    className,
    allowClear,
    prefix,
    inputContainerClassName,
    dropdown,
    dropdownContainerClassname,
    dropdownVisible = true,
    error = false,
    errorMessage,
    errorMessageId,
    iconRender,
    onChange,
    onFocus,
    onBlur,
    ...rest
  } = props;

  const [isFocused, setIsFocused] = useState(false);

  const handleFocus: FocusEventHandler<HTMLInputElement | HTMLTextAreaElement> = (e) => {
    setIsFocused(true);

    // @ts-ignore
    onFocus?.(e);
  };

  const handleBlur: FocusEventHandler<HTMLInputElement | HTMLTextAreaElement> = async (e) => {
    await sleep(BLUR_DELAY_MS);
    setIsFocused(false);

    // @ts-ignore
    onBlur?.(e);
  };

  const InputTag = rest.type === 'password' ? CuiInput.Password : rest.type === 'textarea' ? CuiInput.TextArea : CuiInput;

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    onChange?.(e.target.value);
  };

  const isDropdownVisible = dropdownVisible && isFocused;

  const renderInput = () => (
    <div className={inputContainerClassName}>
      <InputTag
        {...rest}
        allowClear={allowClear && { clearIcon: <ClearIcon /> }}
        className={clsx(classes.input, className, {
          [classes.input_error]: error,
        })}
        // @ts-ignore
        prefix={prefix ?? undefined}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        {...(props.type === 'password'
          ? { iconRender: iconRender ?? ((visible: boolean) => (visible ? <ShowIcon /> : <HideIcon />)) }
          : {}
        )}
      />
      <Collapse isOpen={!!errorMessage}>
        <Paragraph id={errorMessageId} role={errorMessage ? "alert" : undefined} color="error" className={classes.error_message}>{errorMessage}</Paragraph>
      </Collapse>
    </div>
  );

  return (
    !dropdown ? renderInput() : (
      <div className={clsx(classes.dropdown_container, dropdownContainerClassname)}>
        {renderInput()}
        <Collapse
          isOpen={isDropdownVisible}
          className={clsx(classes.dropdown, {
            [classes.dropdown_is_open]: isDropdownVisible,
          })}
        >
          {dropdown}
        </Collapse>
      </div>
    )
  );
}
