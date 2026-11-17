import { Link, type LinkProps } from 'react-router'
import classes from './LinkRouter.module.scss'

type Props = LinkProps & { color?: 'primary' | 'accent'; withHover?: boolean }

export function LinkRouter({ color = 'accent', withHover, className, ...rest }: Props) {
  const names = [classes.link_router, className, withHover && classes.link_router_with_hover,
    color === 'accent' && classes.link_router_color_accent]
  return <Link {...rest} className={names.filter(Boolean).join(' ')} />
}
