import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { applyShareMetaToDocument } from '../lib/shareMeta'

/** Updates share tags as guests move between homepage sections and other pages. */
export default function ShareMeta() {
  const location = useLocation()

  useEffect(() => {
    applyShareMetaToDocument(location.pathname, location.hash)
  }, [location.pathname, location.hash])

  return null
}
