import { Brand } from '../brand'
import { Menu } from './menu'
import { SignOut } from './sign-out'
import './panel.css'

export default function Layout({children}:{children:React.ReactNode}) {
  return <div className="platform panel">
    <aside className="rail">
      <Brand href="/admin"/>
      <Menu/>
      <SignOut/>
    </aside>
    {children}
  </div>
}
