import AppLink from './AppLink'
import styles from './Button.module.css'

export function Button({
  variant = 'primary',
  to,
  href,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  const classes = `${styles.button} ${styles[variant] || styles.primary} ${className}`.trim()

  if (to) {
    return (
      <AppLink to={to} className={classes} {...rest}>
        {children}
      </AppLink>
    )
  }

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    )
  }

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  )
}

export default Button
