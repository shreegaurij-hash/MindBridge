import styles from './Card.module.css'

export function Card({ tone = 'default', as: Component = 'div', className = '', children, ...rest }) {
  const toneClass = tone !== 'default' ? styles[tone] || '' : ''
  return (
    <Component className={`${styles.card} ${toneClass} ${className}`.trim()} {...rest}>
      {children}
    </Component>
  )
}

export default Card
