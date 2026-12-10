import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { isOutlineUnlocked } from '../lib/outlineAccess'

type Props = {
  children: ReactNode
  /** Where to send locked direct visits */
  redirectTo?: string
}

/** Soft-gate for routes that should only open from the Celebration outline. */
export default function OutlineGate({
  children,
  redirectTo = '/#outline',
}: Props) {
  const location = useLocation()

  if (!isOutlineUnlocked()) {
    return (
      <Navigate
        to={redirectTo}
        replace
        state={{ from: location.pathname }}
      />
    )
  }

  return children
}
