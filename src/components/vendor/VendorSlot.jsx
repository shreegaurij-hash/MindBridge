/**
 * VendorSlot provides a clean boundary for swapping in future third-party
 * UI primitives (e.g., React Bits animated containers or text reveals)
 * without coupling page logic or safety modules to a specific library.
 */
export function VendorSlot({ children, className = '', as: Component = 'div' }) {
  return <Component className={className}>{children}</Component>
}

export default VendorSlot
