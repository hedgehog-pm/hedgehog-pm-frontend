import React from 'react';
import { useController, useFormContext } from 'react-hook-form';

import CodeEditor, { CodeEditorProps } from 'ui/molecules/codeEditor/CodeEditor';
import Paragraph from 'ui/atoms/typography/Paragraph';

import classes from './Form.module.scss';

type TProps = {
  name: string;
  label?: string;
  classNameFormItem?: string;
} & CodeEditorProps;

export default function FormCodeEditor(props: TProps) {
  const {
    name, label, classNameFormItem, id, onChange, ...restProps
  } = props;

  const { control } = useFormContext();
  const { field } = useController({
    name,
    control,
    defaultValue: '',
  });

  const handleChange = (value: string) => {
    field.onChange(value);
    onChange?.(value);
  };

  return (
    <div className={classNameFormItem}>
      {label && (
        <label htmlFor={id}>
          <Paragraph weight="bold" className={classes.label}>{label}</Paragraph>
        </label>
      )}
      <CodeEditor
        name={name}
        value={field.value}
        id={id}
        onChange={handleChange}
        {...restProps}
      />
    </div>
  );
}
