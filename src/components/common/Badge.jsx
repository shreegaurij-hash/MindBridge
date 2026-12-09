import styles from './Badge.module.css'

export function Badge({ tone = 'default', className = '', children }) {
  const toneClass = tone !== 'default' ? styles[tone] || '' : ''
  return <span className={`${styles.badge} ${toneClass} ${className}`.trim()}>{children}</span>
}

export default Badge
