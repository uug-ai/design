import { Link } from 'react-router-dom'
import DesignIllustration, { type DesignDrawing } from '../components/DesignIllustration'
import '../components/Button/component.css'
import './Home.css'

function Home() {
  const foundations: { to: string; title: string; description: string; drawing: DesignDrawing }[] = [
    {
      to: '/colors',
      title: 'Colors',
      description: 'Thoughtful color palettes for accessibility and brand expression.',
      drawing: 'colors',
    },
    {
      to: '/typography',
      title: 'Typography',
      description: 'Type scales, font families, and text styles for clear communication.',
      drawing: 'typography',
    },
    {
      to: '/spacing',
      title: 'Spacing',
      description: 'Consistent spacing system for layout harmony and visual rhythm.',
      drawing: 'spacing',
    },
    {
      to: '/branding',
      title: 'Branding',
      description: 'Logo usage, brand values, and visual identity guidelines.',
      drawing: 'branding',
    },
    {
      to: '/draw',
      title: 'Draw',
      description: 'Blocks and templates to draw architectures the same way.',
      drawing: 'draw',
    },
    {
      to: '/components',
      title: 'Storybook',
      description: 'One component library for Agent, Vault, Factory and Hub.',
      drawing: 'storybook',
    },
  ]

  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-copy">
          <h1>The design system behind UUG</h1>
          <p>
            One set of colors, type, spacing and components for everything we make, from
            the website to Agent, Vault, Factory and Hub.
          </p>
          <div className="hero-actions">
            <Link to="/branding" className="btn btn-primary">Explore the brand</Link>
            <Link to="/components" className="btn btn-secondary">Browse components</Link>
          </div>
        </div>
        <DesignIllustration drawing="layers" className="hero-drawing" />
      </section>

      <section className="section foundations-section">
        <h2>Design system foundations</h2>
        <p>
          Our design system is built on fundamental principles that guide every decision:
        </p>
        <div className="foundations-grid">
          {foundations.map((foundation) => (
            <Link key={foundation.title} to={foundation.to} className="foundation-card">
              <DesignIllustration drawing={foundation.drawing} className="foundation-drawing" />
              <h3>{foundation.title}</h3>
              <p>{foundation.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="benefits-grid">
          <div className="benefit-card">
            <h3>Consistency</h3>
            <p>
              Unified visual language and user experience across all products and platforms.
            </p>
          </div>
          <div className="benefit-card">
            <h3>Efficiency</h3>
            <p>
              Reusable components and patterns accelerate design and development workflows.
            </p>
          </div>
          <div className="benefit-card">
            <h3>Scalability</h3>
            <p>
              Build new features faster while maintaining quality and brand consistency.
            </p>
          </div>
          <div className="benefit-card">
            <h3>Collaboration</h3>
            <p>
              Shared vocabulary and tools improve communication between teams.
            </p>
          </div>
        </div>
      </section>

      <section className="section cta-section">
        <h2>Design architectures with Draw</h2>
        <p>Our way to design and draw architectures. Explore real deployment templates, then launch Draw to bring your own system into view.</p>
        <Link to="/draw" className="btn btn-primary">Explore Draw</Link>
      </section>

      <section className="section cta-section">
        <h2>Get started</h2>
        <p>
          Explore our design foundations and component library to start building with
          the UUG design system.
        </p>
        <div className="cta-buttons">
          <Link to="/colors" className="btn btn-primary">
            View Colors
          </Link>
          <Link to="/components" className="btn btn-secondary">
            Explore Storybook
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Home
