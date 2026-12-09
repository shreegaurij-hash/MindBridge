import { useContext } from 'react'
import { EmergencyContext } from './contexts'

export function useEmergencyDrawer() {
  const ctx = useContext(EmergencyContext)
  if (!ctx) {
    throw new Error('useEmergencyDrawer must be used inside EmergencyProvider')
  }
  return ctx
}
