"use client"

import { useEffect, useState, ReactNode } from "react"
import { createPortal } from "react-dom"

interface PortalProps {
  children: ReactNode
}

export default function Portal({ children }: PortalProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const handle = requestAnimationFrame(() => {
      setMounted(true)
    })
    return () => cancelAnimationFrame(handle)
  }, [])

  if (!mounted) return null

  return createPortal(children, document.body)
}
