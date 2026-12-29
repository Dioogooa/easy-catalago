import { Link2 } from 'lucide-react'
import { HomeStableLink } from './home-stable-link'
import { exampleShop } from './example-catalog'
import { StorefrontAssembly } from './home-storefront-assembly'
import { HomeAppearanceDemo } from './home-appearance-demo'

export function HomeResources() {
  return <section id="recursos" className="home-resources" aria-labelledby="home-resources-title">
    <StorefrontAssembly>
      <HomeAppearanceDemo
        title={<>
          <p className="home-kicker">Recursos</p>
          <h2 id="home-resources-title" tabIndex={-1}>A vitrine leva o nome <em>da sua loja.</em></h2>
        </>}
        address={<div className="home-demo-address"><Link2 size={17} aria-hidden="true"/>{exampleShop.path}</div>}
      />
    </StorefrontAssembly>
    <HomeStableLink/>
  </section>
}
