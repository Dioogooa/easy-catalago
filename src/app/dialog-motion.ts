import type { ToggleEvent } from 'react'

export function syncDialogInteractivity(event: ToggleEvent<HTMLDialogElement>) {
  if (event.target === event.currentTarget) {
    event.currentTarget.inert = event.newState === 'closed'
  }
}
