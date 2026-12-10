import Image from 'next/image'
import Link from 'next/link'
import logo from '../../public/easy-catalogo.png'

export function Brand({href, reload = false}: {href: "/" | "/admin"; reload?: boolean}) {
  const image = <Image src={logo} alt="Easy Catálogo" sizes="156px"/>
  return reload ? <a href={href} className="brand">{image}</a> :
    <Link href={href} className="brand">{image}</Link>
}

export function BrandIcon() {
  return <Image src="/icon.png" alt="" width={30} height={30} unoptimized/>
}
