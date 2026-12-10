import { HomeCatalogPreview } from './home-catalog-preview'

export function HomeResources() {
  return <section id="recursos" className="home-section" aria-labelledby="home-resources-title">
    <div className="home-width">
      <h2 id="home-resources-title" tabIndex={-1}>Recursos</h2>
      <article className="home-resource-brand">
        <div className="home-resource-copy">
          <h3>Vitrine com a sua marca</h3>
          <p>Use seu logo e suas cores para apresentar os produtos em grade ou lista.</p>
        </div>
        <HomeCatalogPreview showcase/>
      </article>
      <div className="home-resources-grid">
        <article className="home-resource-copy"><h3>Catálogo organizado</h3><p>Agrupe produtos por categoria e escolha a ordem em que aparecem.</p></article>
        <article className="home-resource-copy"><h3>Métricas da vitrine</h3><p>Acompanhe sessões com visita e sessões com clique no WhatsApp.</p></article>
      </div>
    </div>
  </section>
}
