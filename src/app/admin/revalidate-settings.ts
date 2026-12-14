import { revalidatePath } from 'next/cache'

export function revalidateSettings(message: string) {
  try {
    revalidatePath('/admin', 'layout')
    return { ok: true, message }
  } catch {
    return { ok: true, message, refreshNeeded: true }
  }
}
