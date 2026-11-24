import { type ReactNode, useCallback, useRef } from 'react';
import CuiSelect, {
  type ActionMeta, components, type MultiValue, type Props, type SelectInstance, type SingleValue,
} from 'react-select';
import clsx from 'clsx';

import classes from './Select.module.scss';
import DropdownIndicator from './ui/DropdownIndicator';
import { type  TSelectOption } from './types';
import { sleep } from '../../../utils/asyncHelpers';
import Collapse from '../../animations/collapseHidden/Collapse';
import Paragraph from '../typography/Paragraph';
import Center from '../center/Center';
import Loader from '../loader/Loader';
import SearchIcon from '../icons/new/Search';

export type TSelectProps = Omit<Props<TSelectOption>, 'onMenuOpen' | 'value' | 'onChange' | 'options'> & {
  value?: string | string[];
  error?: boolean;
  errorMessage?: string;
  options: TSelectOption[];
  suffixIcon?: ReactNode;
  classNameContainer?: string;
  withDropdownIndicator?: boolean;
  onMenuOpen?: () => Promise<void>;
  onChange?: (value: string | string[] | null) => void;
};

export default function Select(props: TSelectProps) {
  const {
    value,
    className,
    error,
    errorMessage,
    options,
    suffixIcon,
    classNameContainer,
    withDropdownIndicator = true,
    isMulti,
    onMenuOpen,
    onChange,
    ...rest
  } = props;

  const dropdownIndicator = useCallback(
    (menuIsOpen: boolean) => <DropdownIndicator menuIsOpen={menuIsOpen} />,
    [],
  );

  const ref = useRef<SelectInstance>(null);

  const handleMenuOpen = async () => {
    await onMenuOpen?.();
    await sleep(0);
    ref.current?.inputRef?.focus();
  };

  const handleChange = (
    newValue: MultiValue<TSelectOption> | SingleValue<TSelectOption> | null,
    actionMeta: ActionMeta<TSelectOption>,
  ) => {
    if (actionMeta.action === 'clear') ref.current?.blur();

    if (Array.isArray(newValue)) {
      onChange?.(newValue.map(({ value }) => value));
      return;
    }

    if (!newValue) {
      onChange?.(null);
      return;
    }

    onChange?.((newValue as TSelectOption).value);
  };

  const isArrayValueEmpty = Array.isArray(value) ? !value.length : true;
  const selectedOption = Array.isArray(value)
    ? options.filter((option) => value?.includes(option.value))
    : options.find((option) => option.value === value)
    ?? null;

  return (
    <div className={classNameContainer}>
      <CuiSelect
        // @ts-ignore
        ref={ref}
        value={selectedOption}
        options={options}
        className={clsx(classes.select, className)}
        classNames={{
          control: ({ isDisabled, isFocused, menuIsOpen }) => (
            clsx(classes.select__control, {
              [classes.select__control_active]: isFocused || menuIsOpen,
              [classes.select__control_disabled]: isDisabled,
            })
          ),
          menu: () => classes.select__menu,
          option: ({ isFocused, isSelected }) => clsx(classes.select__option, {
            [classes.select__option_focused]: isFocused,
            [classes.select__option_selected]: isSelected,
          }),
          multiValue: () => classes.multi_value,
          multiValueRemove: () => classes.multi_value__remove,
          singleValue: ({ isDisabled }) => clsx(classes.select__single_value, {
            [classes.select__single_value_disabled]: isDisabled,
          }),
          placeholder: ({ isDisabled }) => clsx(classes.select__placeholder, {
            [classes.select__placeholder_disabled]: isDisabled,
          }),
          clearIndicator: () => classes.select__clear_indicator,
        }}
        components={{
          IndicatorSeparator: null,
          IndicatorsContainer: ({ children }) => (
            <div className={clsx(classes.indicators_container, {
              [classes.indicators_container_no_indicator_container]: !withDropdownIndicator,
            })}
            >
              {children}
            </div>
          ),
          DropdownIndicator: ({ selectProps }) => (
            withDropdownIndicator
              ? dropdownIndicator(selectProps.menuIsOpen)
              : null
          ),
          ValueContainer: suffixIcon ? ({ children, ...rest }) => (
            <components.ValueContainer
              {...rest}
              className={clsx({
                [classes.value_container_with_icon]: !!suffixIcon && isArrayValueEmpty,
              })}
            >
              {suffixIcon && (
                <div className={classes.icon_container}>
                  <SearchIcon className={classes.search_icon} />
                </div>
              )}
              {children}
            </components.ValueContainer>
          ) : components.ValueContainer,
          LoadingIndicator: () => null,
          LoadingMessage: () => (
            <Center>
              <Loader />
            </Center>
          ),
        }}
        isMulti={isMulti}
        onMenuOpen={handleMenuOpen}
        onChange={handleChange}
        {...rest}
      />
      <Collapse isOpen={!!errorMessage}>
        <Paragraph color="error" className={classes.error_message}>{errorMessage}</Paragraph>
      </Collapse>
    </div>
  );
}
