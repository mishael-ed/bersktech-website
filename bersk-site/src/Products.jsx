import { ArrowRight, Box, Plus } from 'lucide-react'
import { PRODUCTS, COMING_SOON } from './products.js'

// Home page products section. The content lives in products.js.
// Product links are plain <a> tags: product pages are standalone, outside the app router.
export default function Products() {
  return (
    <section className="section section-solid" id="products" aria-labelledby="products-title">
      <div className="container">
        <div className="section-eyebrow">Products</div>
        <h2 className="section-title" id="products-title">Our Products</h2>
        <p className="section-body">Ready to use tools we built from solving real business problems.</p>
        <div className="products-grid">
          {PRODUCTS.map((p) => (
            <article key={p.name} className="glass-card service-card product-card">
              <div className="product-visual">
                {p.image ? (
                  <img src={p.image} alt={p.alt} width="1600" height="1000" loading="lazy" decoding="async" />
                ) : (
                  <Box size={40} aria-hidden="true" />
                )}
              </div>
              <h3 className="service-title">{p.name}</h3>
              <p className="product-tagline">{p.tagline}</p>
              <p className="service-desc">{p.description}</p>
              <a href={p.url} className="btn btn-primary btn-lg product-link">
                See more about {p.name} <ArrowRight size={16} aria-hidden="true" />
              </a>
            </article>
          ))}
          {COMING_SOON && (
            <article className="glass-card service-card product-card">
              <div className="product-visual">
                <Plus size={40} aria-hidden="true" />
              </div>
              <h3 className="service-title">{COMING_SOON.name}</h3>
              <p className="service-desc">{COMING_SOON.description}</p>
            </article>
          )}
        </div>
      </div>
    </section>
  )
}
