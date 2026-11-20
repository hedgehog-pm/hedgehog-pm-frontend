import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import Input, { type TInputProps } from '../../atoms/input/Input'
import ShowIcon from '../../atoms/icons/new/Show'
import HideIcon from '../../atoms/icons/new/Hide'
import styles from './FormField.module.scss'

type Props = Omit<TInputProps, 'error' | 'errorMessage'> & {
  label: string
  error?: string
}

export function FormField({ label, error, id, ...props }: Props) {
  const generatedId = useId()
  const { t } = useTranslation()
  const inputId = id ?? generatedId
  return (
    <div className={styles.field}>
      <label htmlFor={inputId}>{label}</label>
      <Input {...props} id={inputId} error={Boolean(error)} errorMessage={error}
        errorMessageId={inputId + '-error'}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? inputId + '-error' : undefined}
        iconRender={visible => (
          <button type="button" disabled={props.disabled} aria-pressed={visible}
            aria-label={t(visible ? 'hidePassword' : 'showPassword')}>
            {visible ? <ShowIcon aria-hidden="true" /> : <HideIcon aria-hidden="true" />}
          </button>
        )} />
    </div>
  )
}
