import { ArrowUpRight } from 'lucide-react'
import { Brand } from './brand'
import { HomeLinks } from './home-links'

export function HomeFooter({ signedIn, supportUrl }: { signedIn: boolean; supportUrl: string | null }) {
  return <footer className="home-footer">
    <div className="home-width">
      <div className="home-footer-columns">
        <div className="home-footer-brand">
          <Brand href={signedIn ? '/admin' : '/'} reload={!signedIn}/>
          <p>Mostre seus produtos em uma vitrine com a sua marca e receba os pedidos pelo WhatsApp.</p>
        </div>
        <nav aria-labelledby="home-footer-nav">
          <h2 id="home-footer-nav">Explore</h2>
          <div className="home-footer-links"><HomeLinks/></div>
        </nav>
        <div>
          <h2>Contato</h2>
          <dl className="home-footer-details">
            {supportUrl && <div>
              <dt>WhatsApp</dt>
              <dd><a href={supportUrl}>Abrir conversa <ArrowUpRight size={14} aria-hidden="true"/></a></dd>
            </div>}
            <div><dt>E-mail de exemplo</dt><dd>contato@example.com</dd></div>
          </dl>
        </div>
        <div>
          <h2>Redes sociais</h2>
          <dl className="home-footer-details">
            <div><dt>Instagram</dt><dd>@easycatalogo.exemplo</dd></div>
            <div><dt>Facebook</dt><dd>Easy Catálogo Exemplo</dd></div>
          </dl>
          <small>Perfis de exemplo</small>
        </div>
      </div>
      <div className="home-footer-bottom"><small>© {new Date().getFullYear()} Easy Catálogo</small></div>
    </div>
  </footer>
}
