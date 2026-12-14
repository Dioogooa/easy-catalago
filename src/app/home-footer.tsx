import { ArrowUpRight } from 'lucide-react'
import { Brand } from './brand'
import { HomeLinks } from './home-links'

export function HomeFooter({ signedIn, supportUrl }: { signedIn: boolean; supportUrl: string | null }) {
  return <footer className="home-footer">
    <div className="home-width">
      <div className="home-footer-columns">
        <div className="home-footer-brand">
          <Brand href={signedIn ? '/admin' : '/'} reload={!signedIn}/>
          <p>Seu catálogo digital, com pedidos pelo WhatsApp.</p>
        </div>
        <nav aria-labelledby="home-footer-nav">
          <h2 id="home-footer-nav">Explore</h2>
          <div className="home-footer-links"><HomeLinks/></div>
        </nav>
        {supportUrl && <div>
          <h2>Contato</h2>
          <a className="home-text-link" href={supportUrl}>Abrir conversa no WhatsApp <ArrowUpRight size={16} aria-hidden="true"/></a>
        </div>}
      </div>
      <div className="home-footer-bottom"><small>© {new Date().getFullYear()} Easy Catálogo</small></div>
    </div>
  </footer>
}
