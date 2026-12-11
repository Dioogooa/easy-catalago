import { MessageCircle } from 'lucide-react'
import { Brand } from './brand'
import { HomeLinks } from './home-links'

export function HomeFooter({ signedIn, supportUrl }: { signedIn: boolean; supportUrl: string | null }) {
  return <footer className="home-footer">
    <div className="home-width home-footer-inner">
      <Brand href={signedIn ? '/admin' : '/'} reload={!signedIn}/>
      <nav aria-label="Seções da página no rodapé"><HomeLinks/></nav>
      {supportUrl && <a className="home-footer-contact" href={supportUrl}>
        <MessageCircle size={17} aria-hidden="true"/> WhatsApp
      </a>}
    </div>
  </footer>
}
