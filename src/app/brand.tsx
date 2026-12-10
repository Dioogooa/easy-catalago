import Image from 'next/image'
import Link from 'next/link'
import logo from '../../public/easy-catalogo.png'

export function Brand({href}: {href: "/" | "/admin"}) {
  return <Link href={href} className="brand">
    <Image src={logo} alt="Easy Catálogo" sizes="156px"/>
  </Link>
}

export function BrandIcon() {
  return <Image src="/icon.png" alt="" width={30} height={30} unoptimized/>
}
