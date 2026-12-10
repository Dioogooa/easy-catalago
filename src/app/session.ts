import { cache } from 'react'
import { auth } from '@/auth'

export const isSignedIn = cache(async () => Boolean((await auth())?.user?.id))
