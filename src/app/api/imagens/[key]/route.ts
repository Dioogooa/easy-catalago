import { subscription } from '@/lib/subscription'
import { auth } from '@/auth'
import { prisma } from '@/lib/db/prisma'
import { validPhone } from '@/lib/shop'

export async function GET(_request:Request,{params}:{params:Promise<{key:string}>}) {
  const {key} = await params
  const headers = {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
  const missing = () => new Response(null,{status:404,headers})
  const asset = await prisma.asset.findUnique({where:{key},select:{store:{
    select:{id:true,ownerId:true,publication:true,firstPublishedAt:true,paidUntil:true,logoKey:true,owner:{select:{emailVerified:true}},
      settings:{select:{whatsappNumber:true,heroImageKey:true,showHero:true}},
      products:{where:{status:'ACTIVE',OR:[{imageKey:key},{galleryKeys:{has:key}}]},take:1,select:{id:true}},
    },
  }}})
  if (!asset) return missing()
  const s = asset.store
  const publicImage = s.publication==='PUBLISHED' && !subscription(s).expired && s.owner.emailVerified &&
    validPhone(s.settings?.whatsappNumber??'') && (s.products.length || s.logoKey===key ||
    (s.settings?.showHero && s.settings.heroImageKey===key))
  if (!publicImage && (await auth())?.user?.id!==s.ownerId) return missing()
  const file = await prisma.asset.findUnique({where:{key,storeId:s.id},select:{body:true}})
  return file ? new Response(new Uint8Array(file.body),{headers:{...headers,'Content-Type':'image/webp'}}) : missing()
}
