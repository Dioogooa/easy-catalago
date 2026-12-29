'use client'

import { useLayoutEffect, useRef, useCallback, type ReactNode } from 'react'
import { Example } from './example'
import { exampleShop } from './example-catalog'
import { connectJourney } from './home-journey-motion'
import styles from './home-opening.module.css'

export function HomeJourney({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null)
  const journey = useRef<ReturnType<typeof connectJourney> | null>(null)

  useLayoutEffect(() => {
    const controller = connectJourney(track.current!)
    journey.current = controller
    return () => {
      controller.dispose()
      journey.current = null
    }
  }, [])

  const setShirt = useCallback((selected: boolean) => {
    journey.current?.selectShirt(selected)
  }, [])

  return <div className={styles.journey} ref={track}>
    {children}
    <section id="exemplo" className={styles.order} aria-labelledby="home-example-title">
      <div className={styles.stage}>
        <Example onSelection={setShirt}/>
        <span aria-hidden="true" className={styles.tag + ' ' + styles.traveller}>
          #{exampleShop.items[0].ref}
        </span>
      </div>
    </section>
  </div>
}
