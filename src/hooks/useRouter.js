import { useContext } from 'react'
import { RouterContext } from './contexts'

export function useRouter() {
  const ctx = useContext(RouterContext)
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider')
  }
  return ctx
}
