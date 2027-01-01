import { useEffect, useRef, useState } from 'react'
import CodeBlock from '../components/CodeBlock'
import Favicon from '../components/Favicon'
import '../components/Button/component.css'
import './Branding.css'

function BrandStudio({ kind, title }: { kind: 'banner' | 'logo' | 'signature'; title: string }) {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    let observer: ResizeObserver | undefined
    const connect = () => {
      observer?.disconnect()
      const content = frame.contentDocument?.querySelector<HTMLElement>('.studio')
      if (!content) {
        setError('The editor could not be loaded. Reload the Branding page to try again.')
        return
      }
      setError('')
      const resize = () => {
        const borderHeight = frame.offsetHeight - frame.clientHeight
        frame.style.height = `${Math.ceil(content.getBoundingClientRect().height) + borderHeight}px`
      }
      observer = new ResizeObserver(resize)
      observer.observe(content)
      resize()
    }
    frame.addEventListener('load', connect)
    if (frame.contentDocument?.readyState === 'complete' &&
        frame.contentDocument.URL !== 'about:blank') connect()
    return () => {
      frame.removeEventListener('load', connect)
      observer?.disconnect()
    }
  }, [])

  return (
    <article className="brand-toolkit-editor">
      {error && <p role="status">{error}</p>}
      <iframe
        ref={frameRef}
        className="brand-toolkit-frame"
        src={`/brand/${kind}.html?embed=1`}
        title={title}
        loading="lazy"
      />
    </article>
  )
}

function Branding() {
  const brandValues = [
    {
      title: 'Bold Clarity',
      description: 'Lead with simple, high-contrast statements before introducing product detail.',
    },
    {
      title: 'Operational Scale',
      description: 'Use metrics, maps, and system views to show that the platform handles real-world complexity.',
    },
    {
      title: 'Focused Accents',
      description: 'Reserve the gradient for actions, highlights, and section dividers rather than full-page fill.',
    },
    {
      title: 'Human Confidence',
      description: 'Write with authority and keep the interface reassuring, crisp, and controlled.',
    },
  ]

  const logoFiles = [
    { file: 'uug-logo-white', text: 'UUG', tone: 'white', width: 2275, height: 724 },
    { file: 'uug-ai-logo-white', text: 'UUG.AI', tone: 'white', width: 3775, height: 724 },
    { file: 'uug-logo-dark', text: 'UUG', tone: 'dark', width: 2275, height: 724 },
    { file: 'uug-ai-logo-dark', text: 'UUG.AI', tone: 'dark', width: 3775, height: 724 },
  ]

  const shirtPrints = [
    {
      file: 'uug-astronaut',
      title: 'Upside-down astronaut',
      description: 'The legs of the astronaut are the second U of the logo, and a line leads to a satellite.',
      width: 30,
    },
    {
      file: 'uug-retro-sun',
      title: 'Retro sun',
      description: 'The logo in three lines, in front of a striped sun.',
      width: 24,
    },
  ]

  const printInks = [
    { name: 'White', value: '#ffffff' },
    { name: 'Lilac', value: '#a69cff' },
    { name: 'Blue', value: '#5b3dff' },
    { name: 'Pink', value: '#ff2d78' },
  ]

  const logoUsage = `.brand-mark {
  font-family: var(--font-family-heading);
  font-size: 300px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.1em;
  text-align: center;
  color: var(--text-primary);
}`

  const faviconUsage = `<Favicon size={32} tone="surface" label="UUG favicon" />`

  return (
    <div className="page branding-page">
      <h1>Branding</h1>
      <p>
        The reference direction is clear: editorial-scale headlines, white space, crisp
        neutral layouts, and a blue-to-magenta accent system. The design language should
        communicate scale and intelligence without becoming visually noisy.
      </p>

      <section className="branding-section">
        <h2>Logo</h2>
        <p>
          The wordmark should feel closer to a product headline than a decorative logo.
          Outfit gives it the right weight and geometry. The logo is simply UUG, with the
          typography carrying the identity instead of extra decoration.
        </p>
        <div className="logo-showcase">
          <div className="logo-display" aria-label="UUG logo">
            UUG
          </div>
        </div>

        <h3>Logo files</h3>
        <p>
          The logo comes as <strong>UUG</strong> and as <strong>UUG.AI</strong>. Take the white one
          for anything dark, such as a T-shirt or a dark slide. Every file has a transparent
          background and a single flat colour. For print, send the SVG: it scales to any size
          and needs no font.
        </p>
        <div className="logo-files">
          {logoFiles.map(({ file, text, tone, width, height }) => (
            <div key={file} className="logo-file">
              <div className={`logo-file-preview logo-file-preview--${tone}`}>
                <img
                  src={`${import.meta.env.BASE_URL}brand/press/${file}.svg`}
                  width={width}
                  height={height}
                  alt={`${text} logo in ${tone}`}
                />
              </div>
              <div className="logo-file-footer">
                <span>{text}, {tone}</span>
                <a
                  href={`${import.meta.env.BASE_URL}brand/press/${file}.svg`}
                  download={`${file}.svg`}
                  aria-label={`Download the ${tone} ${text} logo as SVG`}
                >
                  SVG
                </a>
                <a
                  href={`${import.meta.env.BASE_URL}brand/press/${file}-4096.png`}
                  download={`${file}-4096.png`}
                  aria-label={`Download the ${tone} ${text} logo as PNG, 4096 pixels wide`}
                >
                  PNG
                </a>
              </div>
            </div>
          ))}
        </div>

        <BrandStudio kind="logo" title="UUG Logo Studio" />
        <BrandStudio kind="banner" title="Social Banner Studio" />

        <h3>Logo Usage Guidelines</h3>
        <ul className="guidelines-list">
          <li>Maintain minimum clear space of 16px around the logo</li>
          <li>Do not modify, rotate, or distort the logo</li>
          <li>Prefer the plain ink wordmark on light backgrounds</li>
          <li>Use the plain white wordmark on dark backgrounds, without a box behind it</li>
          <li>Keep the letter spacing open and the form centered</li>
          <li>Ensure sufficient contrast with the background</li>
        </ul>

        <CodeBlock code={logoUsage} language="html" />
      </section>

      <section className="branding-section">
        <h2>Email Signature</h2>
        <p>
          The signature pairs the globe mark with plain, high-contrast text. It uses Arial
          instead of Outfit and Inter, because most mail clients cannot load web fonts,
          and keeps the brand colours inside the globe mark only.
        </p>
        <BrandStudio kind="signature" title="Email Signature Studio" />
      </section>

      <section className="branding-section">
        <h2>Merchandise</h2>
        <p>
          Our T-shirt prints, made for black and other very dark shirts. The background is
          transparent, and each print uses flat colours without overlaps, ready for screen
          printing. Send the SVG to the printer, and use the PNG only if they cannot take SVG.
        </p>
        <div className="merchandise-grid">
          {shirtPrints.map(({ file, title, description, width }) => (
            <article key={file} className="merchandise-item">
              <div className="merchandise-preview">
                <img
                  src={`${import.meta.env.BASE_URL}brand/merchandise/${file}-tshirt.svg`}
                  width={820}
                  height={760}
                  loading="lazy"
                  alt={`Dark T-shirt with the ${title} print`}
                />
              </div>
              <div className="merchandise-details">
                <h3>{title}</h3>
                <p>{description} Print it {width} cm wide on the chest.</p>
                <div className="merchandise-links">
                  <a
                    href={`${import.meta.env.BASE_URL}brand/merchandise/${file}-print.svg`}
                    download={`${file}-print.svg`}
                    aria-label={`Download the ${title} print file as SVG`}
                  >
                    Print file (SVG)
                  </a>
                  <a
                    href={`${import.meta.env.BASE_URL}brand/merchandise/${file}-print-4096.png`}
                    download={`${file}-print-4096.png`}
                    aria-label={`Download the ${title} print as PNG, 4096 pixels wide`}
                  >
                    PNG
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
        <ul className="merchandise-inks" aria-label="Print colours">
          {printInks.map(({ name, value }) => (
            <li key={value}>
              <span style={{ backgroundColor: value }} aria-hidden="true" />
              {name} {value}
            </li>
          ))}
        </ul>
      </section>

      <section className="branding-section">
        <h2>Brand Colors</h2>
        <p>
          The design relies on a restrained palette. The gradient is the main signal of
          brand energy, while ink and white keep the interface precise.
        </p>
        <div className="brand-colors">
          <div className="brand-color-card">
            <div className="brand-color-preview" style={{ background: 'var(--brand-gradient)' }}></div>
            <div className="brand-color-name">Brand Gradient</div>
            <div className="brand-color-value">#2713FF -&gt; #FF0059</div>
          </div>
          <div className="brand-color-card">
            <div className="brand-color-preview" style={{ backgroundColor: '#0b0b12' }}></div>
            <div className="brand-color-name">Brand Ink</div>
            <div className="brand-color-value">#0b0b12</div>
          </div>
        </div>
      </section>

      <section className="branding-section">
        <h2>Favicon</h2>
        <p>
          The favicon uses the entire white UUG wordmark on the midnight background.
          Keep this same artwork on light and dark surfaces, with a quiet outer tile
          for documentation and presentations.
        </p>
        <div className="favicon-showcase" aria-label="UUG favicon examples">
          <div className="favicon-card">
            <span className="favicon-card-label">Primary tile</span>
            <Favicon size={32} label="UUG favicon on a light tile" />
          </div>
          <div className="favicon-card favicon-card--contrast">
            <span className="favicon-card-label">Contrast tile</span>
            <Favicon size={64} tone="contrast" label="UUG favicon on a dark tile" />
          </div>
        </div>

        <div className="brand-downloads">
          <a
            className="btn btn-primary"
            href={`${import.meta.env.BASE_URL}brand/uug-favicon-set.zip?v=uug-midnight`}
            download="uug-favicon-set.zip"
          >
            Download full favicon set (.zip)
          </a>
          <a
            className="btn btn-secondary"
            href={`${import.meta.env.BASE_URL}favicon.ico?v=uug-midnight`}
            download="uug-favicon.ico"
          >
            Download favicon (.ico)
          </a>
          <a
            className="btn btn-secondary"
            href={`${import.meta.env.BASE_URL}favicon-32x32.png?v=uug-midnight`}
            download="uug-favicon-32x32.png"
          >
            Download PNG (32 x 32)
          </a>
        </div>
        <p>
          The ZIP includes all browser, Apple and Android icons, a web manifest,
          and copy-paste HTML with setup instructions.
        </p>

        <h3>Favicon Usage</h3>
        <ul className="guidelines-list">
          <li>Use the native 16px and 32px assets for browser tabs</li>
          <li>Use the higher-resolution artwork for documentation and larger previews</li>
          <li>Keep the favicon centered inside a padded square tile</li>
          <li>Pair the icon with neutral or ink surfaces instead of decorative treatments</li>
          <li>Scale up the tile for presentations rather than stretching the image itself</li>
        </ul>

        <CodeBlock code={faviconUsage} language="tsx" />
      </section>

      <section className="branding-section">
        <h2>Brand Values</h2>
        <p>
          Our brand values guide our decisions and shape how we communicate with the world.
        </p>
        <div className="values-grid">
          {brandValues.map((value) => (
            <div key={value.title} className="value-card">
              <h3>{value.title}</h3>
              <p>{value.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="branding-section">
        <h2>Voice & Tone</h2>
        <div className="voice-tone-grid">
          <div className="voice-card">
            <h3>Direct</h3>
            <p>Start with a clear claim, then support it with product proof.</p>
          </div>
          <div className="voice-card">
            <h3>Technical</h3>
            <p>Use precise language that reflects real operational capability, not hype.</p>
          </div>
          <div className="voice-card">
            <h3>Confident</h3>
            <p>Sound certain and informed, with concise sentences and strong hierarchy.</p>
          </div>
          <div className="voice-card">
            <h3>Measured</h3>
            <p>Avoid decorative marketing language when product evidence can do the work.</p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Branding
