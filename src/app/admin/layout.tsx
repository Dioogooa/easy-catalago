import { signOut } from '@/auth'
import { Brand } from '../brand'
import { Menu } from './menu'
import { LogOut } from 'lucide-react'
import './panel.css'

export default function Layout({children}:{children:React.ReactNode}) {
  return <div className="platform panel">
    <aside className="rail">
      <Brand/>
      <Menu/>
      <form action={async()=>{ 'use server'; await signOut({redirectTo:'/login'}) }}>
        <button><LogOut/> Sair</button>
      </form>
    </aside>
    {children}
  </div>
}
