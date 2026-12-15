'use client'

import { useLinkStatus } from 'next/link'
import { useEffect, useState } from 'react'
import styles from './section-link-status.module.css'

export function SectionLinkStatus() {
  const { pending } = useLinkStatus()
  const [elapsed, setElapsed] = useState(false)

  useEffect(() => {
    if (!pending) return

    const timer = window.setTimeout(() => setElapsed(true), 150)
    return () => window.clearTimeout(timer)
  }, [pending])

  if (!pending && elapsed) setElapsed(false)

  const visible = pending && elapsed
  return <span className={styles.status} role="status" data-visible={visible}>
    {visible ? <span className="sr-only">Carregando seção do painel…</span> : null}
  </span>
}
