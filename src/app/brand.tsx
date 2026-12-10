import Link from 'next/link'

export function Brand({href}: {href: "/" | "/admin"}) {
  return <Link href={href} className="brand">
    <BrandIcon/>Easy Catálogo
  </Link>
}

export function BrandIcon() {
  return <svg aria-hidden="true" width="34" height="38" viewBox="0 0 34 38" fill="none">
      <path d="M10 13V10a7 7 0 0 1 14 0v3" stroke="currentColor" strokeWidth="3"/>
      <path fill="currentColor" d="M4 11h26l2 21q0 4-4 4H6q-4 0-4-4Z"/>
      <path d="M11 22q6 9 12 0" stroke="#F38C6D" strokeWidth="3" strokeLinecap="round"/>
    </svg>
}
