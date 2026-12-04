import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { prisma } from '@/lib/db/prisma'
import { open } from '@/modules/auth/services/profile'
import { AccountForms } from '../account-forms'
import '../panel.css'

export const metadata = {title:'Meu perfil'}

export default async function Account() {
  const id = (await auth())?.user?.id
  if (!id) redirect('/login')
  const user = await prisma.user.findUniqueOrThrow({where:{id},select:{profile:true,name:true,email:true}})
  return <main className="narrow"><h1>Meu perfil</h1>
      <AccountForms initial={open(user.profile)} name={user.name} email={user.email}/>
    </main>
}
