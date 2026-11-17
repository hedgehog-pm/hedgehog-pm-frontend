import React from 'react';
import { useController, useFormContext } from 'react-hook-form';

import Paragraph from 'ui/atoms/typography/Paragraph';
import RichEditor, { TRichEditorProps } from 'ui/molecules/rich-editor/RichEditor';

import classes from './Form.module.scss';

type TProps = {
  name: string;
  label?: string;
  classNameFormItem?: string;
} & Omit<TRichEditorProps, 'value'>;

export default function FormRichEditor(props: TProps) {
  const {
    name, label, classNameFormItem, id, onChange, onBlur, ...restProps
  } = props;

  const { control } = useFormContext();
  const { field } = useController({
    name,
    control,
  });

  const handleChange = (value: string) => {
    field.onChange(value);
    onChange?.(value);
  };

  const handleBlur: NonNullable<TRichEditorProps['onBlur']> = (event) => {
    field.onBlur();
    onBlur?.(event);
  };

  return (
    <div className={classNameFormItem}>
      {label && (
        <label htmlFor={id}>
          <Paragraph weight="bold" className={classes.label}>{label}</Paragraph>
        </label>
      )}
      <RichEditor
        id={id}
        value={field.value ?? ''}
        onChange={handleChange}
        onBlur={handleBlur}
        {...restProps}
      />
    </div>
  );
}
