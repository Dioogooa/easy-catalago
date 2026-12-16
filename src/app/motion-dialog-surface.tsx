'use client'

import type { CSSProperties, ReactNode, RefObject } from 'react'
import { useIsPresent, useReducedMotion, type Transition } from 'motion/react'
import * as m from 'motion/react-m'
import './motion-dialog-surface.css'

const resting = { y: 0, scale: 1, opacity: 1 }
const exitTransition: Transition = { duration: 0.24, ease: [0.4, 0, 0.8, 1] }
const desktopEntrance: Transition = {
  type: 'spring', visualDuration: 0.34, bounce: 0.13, opacity: { duration: 0.2 },
}
const sheetEntrance: Transition = { duration: 0.36, ease: [0.18, 0.78, 0.22, 1] }
const immediate: Transition = { duration: 0 }

export function MotionDialogSurface({ sheet, className, children, style, cardRef }: {
  sheet: boolean
  className: string
  children: ReactNode
  style?: CSSProperties
  cardRef?: RefObject<HTMLDivElement | null>
}) {
  const present = useIsPresent()
  const reduced = useReducedMotion()
  const start = sheet ? { y: 84, scale: 1, opacity: 0.72 } : { y: 40, scale: 0.93, opacity: 0.44 }

  return <>
    <m.div
      aria-hidden="true"
      className="motion-dialog-scrim"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reduced ? immediate : { duration: 0.22, ease: 'easeOut' }}
      exit={reduced ? { opacity: 1, transition: immediate } : { opacity: 0, transition: exitTransition }}
    />
    <m.div
      ref={cardRef}
      style={style}
      className={'motion-dialog-card ' + className}
      data-state={present ? 'open' : 'closing'}
      inert={!present}
      initial={reduced ? false : start}
      animate={resting}
      transition={reduced ? immediate : sheet ? sheetEntrance : desktopEntrance}
      exit={reduced
        ? { ...resting, transition: immediate }
        : { ...start, opacity: 0, transition: exitTransition }}
    >
      {children}
    </m.div>
  </>
}
