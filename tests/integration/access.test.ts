import { afterEach, expect, it, vi } from 'vitest'
import { randomUUID } from 'node:crypto'
import { prisma } from '@/lib/db/prisma'
import { profileSchema } from '@/lib/validations/profile'
import { issue, consume } from '@/modules/auth/services/links'
import { open } from '@/modules/auth/services/profile'
import { registerUserAction } from '@/modules/auth/actions/register.user'
import { enter, hasRegistrationSession } from '@/app/(auth)/actions'
import { CredentialsSignin } from 'next-auth'
import { isRegistrationOwner } from '@/modules/auth/services/registration-session'
import { updateProfile } from '@/app/admin/account'
import { profile } from '../profile'

const mocks = vi.hoisted(()=>({ auth:vi.fn(), send:vi.fn(), signIn:vi.fn() }))
vi.mock('@/auth',()=>({auth:mocks.auth, signIn:mocks.signIn}))
vi.mock('next-auth',()=>{
  class AuthError extends Error {}
  class CredentialsSignin extends AuthError {}
  return {AuthError,CredentialsSignin}
})
vi.mock('next/cache',()=>({revalidatePath:vi.fn()}))
vi.mock('@/modules/auth/services/mail',()=>({sendLink:mocks.send}))

const emails:string[] = []
function form() {
  const email = randomUUID()+'@example.com'
  emails.push(email)
  const data = new FormData()
  for (const [k,v] of Object.entries({...profile,email,name:'Pessoa Teste',storeName:randomUUID(),
    password:'Exemplo@123',confirmPassword:'Exemplo@123'})) data.set(k,String(v))
  return {email,data}
}
const create = (data:FormData)=>registerUserAction({status:'idle',message:''},data)
afterEach(async()=>{
  vi.resetAllMocks()
  await prisma.user.deleteMany({where:{email:{in:emails.splice(0)}}})
})

it('rejeita CPF inválido e exige número ou indicação explícita',()=>{
  for (const cpf of ['12345678900','11111111111','529x98224725','52998224724']) {
    expect(profileSchema.safeParse({...profile,cpf}).success).toBe(false)
  }
  expect(profileSchema.safeParse({...profile,noNumber:false}).success).toBe(false)
  expect(profileSchema.safeParse({...profile,number:'12'}).success).toBe(false)
  expect(profileSchema.safeParse({...profile,number:'12',noNumber:false}).success).toBe(true)
})

it('recupera falha sem duplicar loja e limita reenvio e consumo concorrente',async()=>{
  const {email,data} = form()
  mocks.send.mockRejectedValueOnce(new Error())
  expect(await create(data)).toMatchObject({status:'success',message:'Loja criada.',emailDelivery:'unavailable'})
  expect((await create(data)).status).toBe('error')
  const {id} = await prisma.user.findUniqueOrThrow({where:{email}})
  expect(await prisma.store.count({where:{ownerId:id}})).toBe(1)
  const request = ()=>issue(id,'VERIFY',email,0)
  const token = ()=>mocks.send.mock.lastCall![2] as string
  expect(await consume(token())).toBeNull()
  expect(await request()).toBe('wait')
  const expire = ()=>prisma.accountLink.updateMany({where:{userId:id},
    data:{createdAt:new Date(0),expiresAt:new Date(1)}})
  await expire()
  expect((await Promise.all([request(),request()])).sort()).toEqual(['sent','wait'])
  const old = token()
  await expire()
  expect(await consume(old)).toBeNull()
  expect(await request()).toBe('sent')
  expect(await consume(old)).toBeNull()
  expect(await consume(token(),'Senha@123')).toBeNull()
  expect((await prisma.accountLink.findFirstOrThrow({where:{userId:id}})).digest).not.toBe(token())
  expect((await Promise.all([consume(token()),consume(token())])).sort()).toEqual(['VERIFY',null])
},15000)

it('confirma a loja quando o e-mail foi aceito e o login automático foi recusado', async () => {
  const {email,data} = form()
  let allowedOwners: boolean[] = []
  mocks.signIn.mockImplementationOnce(async () => {
    const owner = await prisma.user.findUniqueOrThrow({where:{email}})
    allowedOwners = [isRegistrationOwner(owner.id), isRegistrationOwner('outra-conta')]
    throw new CredentialsSignin()
  })
  const result = await enter(true, {status:'idle',message:''}, data)

  expect(result).toEqual({
    status:'success', message:'Loja criada.', emailDelivery:'sent', access:'sign-in-required',
  })
  expect(await prisma.store.count({where:{owner:{email}}})).toBe(1)
  expect(mocks.send).toHaveBeenCalledTimes(1)
  expect(allowedOwners).toEqual([true,false])
})

it('usa o e-mail efetivamente cadastrado para entrar quando o campo se repete', async () => {
  const {email,data} = form()
  data.set('email', 'outra-conta@example.com')
  data.append('email', email)
  mocks.signIn.mockResolvedValueOnce('http://localhost:3101/admin')

  const result = await enter(true, {status:'idle',message:''}, data)

  expect(await prisma.store.count({where:{owner:{email}}})).toBe(1)
  expect(mocks.signIn).toHaveBeenCalledWith('credentials', expect.objectContaining({email}))
  expect(result).toMatchObject({status:'success',access:'signed-in'})
  expect(result.registrationId).toBeUndefined()
})

it('só confirma o acesso automático quando o cookie da nova sessão é aceito', async () => {
  const id = randomUUID()
  mocks.auth.mockResolvedValueOnce(null)
  mocks.auth.mockResolvedValueOnce({user:{id:'outro lojista'},registrationId:randomUUID()})
  mocks.auth.mockResolvedValueOnce({user:{id:'novo lojista'},registrationId:id})

  expect(await hasRegistrationSession(id)).toBe(false)
  expect(await hasRegistrationSession(id)).toBe(false)
  expect(await hasRegistrationSession(id)).toBe(true)
})

it('ignora ID de outro lojista e protege o conteúdo cifrado',async()=>{
  const a = form(), b = form()
  await Promise.all([create(a.data),create(b.data)])
  const get = (email:string)=>prisma.user.findUniqueOrThrow({where:{email},include:{profile:true}})
  const self = await get(a.email), other = await get(b.email)
  expect(self.profile?.cpf).toBeNull()
  expect(()=>open({...self.profile!,userId:other.id})).toThrow()
  mocks.auth.mockResolvedValue({user:{id:self.id}})
  a.data.set('userId',other.id)
  a.data.set('city','Recife')
  await updateProfile({status:'idle'},a.data)
  expect(open((await get(a.email)).profile).city).toBe('Recife')
  expect(open((await get(b.email)).profile).city).toBe(profile.city)
},15000)
