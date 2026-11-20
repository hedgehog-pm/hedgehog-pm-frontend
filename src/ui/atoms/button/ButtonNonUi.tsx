import type { ButtonHTMLAttributes } from 'react'
import classes from './ButtonNonUi.module.scss'

export function ButtonNonUi({ className, disabled, type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const names = [className, classes.button_non_ui, disabled && classes.button_non_ui_disabled]
  return <button type={type} disabled={disabled} className={names.filter(Boolean).join(' ')} {...rest} />
}

export default ButtonNonUi
