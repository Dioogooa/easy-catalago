import { signOut } from '@/auth'
import { LogOut } from 'lucide-react'

export function SignOut({className}: {className?: string}) {
  return <form action={async()=>{ 'use server'; await signOut({redirectTo:'/login'}) }}>
    <button className={className}><LogOut aria-hidden="true"/> Sair</button>
  </form>
}
