import Link from 'next/link'
import { ChevronRight, MessageCircle, UserRound } from 'lucide-react'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { SignOut } from '../sign-out'

export const metadata = {title:'Ajustes'}

export default async function SettingsPage() {
  if (!(await auth())?.user?.id) redirect('/login')

  return <main className="narrow">
    <h1>Ajustes</h1>
    <section aria-label="Configurações da conta">
      <Link className="step-link" href="/admin/whatsapp">
        <MessageCircle aria-hidden="true"/> WhatsApp <ChevronRight aria-hidden="true"/>
      </Link>
      <Link className="step-link" href="/admin/perfil">
        <UserRound aria-hidden="true"/> Meu perfil <ChevronRight aria-hidden="true"/>
      </Link>
      <SignOut className="step-link"/>
    </section>
  </main>
}
