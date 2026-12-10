import Image from 'next/image'
import Link from 'next/link'

export function Brand({href}: {href: "/" | "/admin"}) {
  return <Link href={href} className="brand">
    <Image src="/easy-catalogo.png" alt="Easy Catálogo" width={1010} height={350} sizes="156px"/>
  </Link>
}

export function BrandIcon() {
  return <Image src="/icon.svg" alt="" width={30} height={30} unoptimized/>
}
