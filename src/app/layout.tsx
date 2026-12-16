import './globals.css'
import './dialog-motion.css'

export const metadata = { title: { default: 'Easy Catálogo', template: '%s | Easy Catálogo' } }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>
}
