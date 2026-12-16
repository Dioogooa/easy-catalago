import type { ToggleEvent } from 'react'

export function syncDialogInteractivity(event: ToggleEvent<HTMLDialogElement>) {
  if (event.target === event.currentTarget) {
    event.currentTarget.inert = event.newState === 'closed'
  }
}

export async function dialogExitFinished(dialog: HTMLDialogElement) {
  if (dialog.open) return false
  await Promise.allSettled(dialog.getAnimations().map(animation => animation.finished))
  return !dialog.open && getComputedStyle(dialog).display === 'none'
}
