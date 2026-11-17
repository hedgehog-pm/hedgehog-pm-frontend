import { Input as CuiInput, type InputProps } from 'antd'
import clsx from 'clsx'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import Collapse from '../../animations/collapseHidden/Collapse'
import HideIcon from '../icons/new/Hide'
import ShowIcon from '../icons/new/Show'
import classes from './Input.module.scss'

type Props = InputProps & {
  label: string
  error?: string
}

export function Input({ label, error, id, className, type, ...rest }: Props) {
  const { t } = useTranslation()
  const generatedId = useId()
  const inputId = id ?? generatedId
  const inputProps: InputProps = {
    ...rest,
    id: inputId,
    className: clsx(classes.input, error && classes.input_error, className),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? inputId + '-error' : undefined,
  }

  return (
    <div className={classes.field}>
      <label htmlFor={inputId}>{label}</label>
      <div>
        {type === 'password' ? (
          <CuiInput.Password {...inputProps} iconRender={visible => (
            <button type="button" disabled={rest.disabled} aria-pressed={visible}
              aria-label={t(visible ? 'hidePassword' : 'showPassword')}>
              {visible ? <ShowIcon aria-hidden="true" /> : <HideIcon aria-hidden="true" />}
            </button>
          )} />
        ) : <CuiInput {...inputProps} type={type} />}
        <Collapse isOpen={Boolean(error)} animateOnMount={false}>
          {error && <p id={inputId + '-error'} className={classes.error_message} role="alert">{error}</p>}
        </Collapse>
      </div>
    </div>
  )
}
