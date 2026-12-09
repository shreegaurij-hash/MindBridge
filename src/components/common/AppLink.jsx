import { buildPath } from '@logic/router'
import { useRouter } from '@hooks/useRouter'

export function AppLink({ to, query, className = '', onClick, children, ...rest }) {
  const { navigate } = useRouter()
  const href = typeof to === 'string' ? to : buildPath(to.pathname, query || to.query)

  const handleClick = (event) => {
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return
    }
    event.preventDefault()
    if (onClick) onClick(event)
    navigate(href)
  }

  return (
    <a href={href} className={className} onClick={handleClick} {...rest}>
      {children}
    </a>
  )
}

export default AppLink
