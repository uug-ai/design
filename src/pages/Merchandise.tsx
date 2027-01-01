import { useState } from 'react'
import ShirtPreview from '../components/ShirtPreview'
import type { ShirtTone, ShirtView } from '../components/ShirtPreview'
import './Merchandise.css'

interface ShirtDesign {
  file: string
  title: string
  description: string
  /** Real width of the print in centimetres, as in the print file. */
  widthCm: number
  /** Height of the print divided by its width. */
  ratio: number
  /** How the card starts, so the page shows a mix. */
  tone: ShirtTone
  view: ShirtView
}

const designs: ShirtDesign[] = [
  {
    file: 'uug-astronaut',
    title: 'Upside-down astronaut',
    description: 'The legs are the second U, and a line leads to a satellite.',
    widthCm: 30,
    ratio: 0.5029,
    tone: 'black',
    view: 'woman',
  },
  {
    file: 'uug-retro-sun',
    title: 'Retro sun',
    description: 'The logo in three lines, in front of a striped sun.',
    widthCm: 24,
    ratio: 0.7595,
    tone: 'white',
    view: 'boy',
  },
  {
    file: 'uug-lift-off',
    title: 'Lift-off',
    description: 'A rocket leaves the logo behind on four stripes.',
    widthCm: 28,
    ratio: 0.4773,
    tone: 'white',
    view: 'woman',
  },
  {
    file: 'uug-orbits',
    title: 'Orbits',
    description: 'Every letter drawn as four orbits around the same point.',
    widthCm: 30,
    ratio: 0.3872,
    tone: 'black',
    view: 'boy',
  },
]

const toneOptions: { value: ShirtTone; label: string }[] = [
  { value: 'black', label: 'Black' },
  { value: 'white', label: 'White' },
]

const viewOptions: { value: ShirtView; label: string }[] = [
  { value: 'shirt', label: 'Shirt' },
  { value: 'woman', label: 'Woman' },
  { value: 'boy', label: 'Boy' },
]

const wornBy: Record<ShirtView, string> = {
  shirt: '',
  woman: ', worn by a woman',
  boy: ', worn by a boy',
}

function DesignCard({ design }: { design: ShirtDesign }) {
  const [tone, setTone] = useState(design.tone)
  const [view, setView] = useState(design.view)
  const { file, title, description, widthCm, ratio } = design
  const print = `${import.meta.env.BASE_URL}brand/merchandise/${file}-print${tone === 'white' ? '-white-shirt' : ''}`

  return (
    <article className="shop-card">
      <div className="shop-card-preview">
        <ShirtPreview
          view={view}
          tone={tone}
          print={`${print}.svg`}
          ratio={ratio}
          widthCm={widthCm}
          label={`${title} on a ${tone} T-shirt${wornBy[view]}`}
        />
        <div className="shop-card-views" role="group" aria-label={`Show ${title} on`}>
          {viewOptions.map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={view === value} onClick={() => setView(value)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="shop-card-body">
        <div className="shop-card-heading">
          <h2>{title}</h2>
          <span className="shop-card-price">Not for sale</span>
        </div>
        <p>{description} {widthCm} cm wide.</p>
        <div className="shop-card-footer">
          <div className="shop-card-tones" role="group" aria-label={`${title} shirt colour`}>
            {toneOptions.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                className={`shop-card-tone shop-card-tone--${value}`}
                aria-pressed={tone === value}
                aria-label={label}
                title={label}
                onClick={() => setTone(value)}
              />
            ))}
            <span>{tone === 'black' ? 'Black' : 'White'}</span>
          </div>
          <div className="shop-card-links">
            <a href={`${print}.svg`} download aria-label={`Download the ${title} print file for a ${tone} shirt as SVG`}>
              Print file
            </a>
            <a href={`${print}-4096.png`} download aria-label={`Download the ${title} print file for a ${tone} shirt as PNG`}>
              PNG
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}

function Merchandise() {
  return (
    <div className="page merchandise-page">
      <h1>Merchandise</h1>
      <p>
        Our T-shirt designs, for black and for white shirts. It looks like a shop, but
        nothing here is for sale: pick a design and a colour, and take the print file to
        a printer.
      </p>

      <div className="shop-grid">
        {designs.map((design) => <DesignCard key={design.file} design={design} />)}
      </div>

      <h2>Printing</h2>
      <ul className="guidelines-list">
        <li>Take the file for the colour of your shirt: the white lines become dark ink on a white shirt</li>
        <li>Send the SVG, and use the PNG only if the printer cannot take SVG</li>
        <li>Every print has at most four flat colours without overlaps, ready for screen printing</li>
      </ul>
    </div>
  )
}

export default Merchandise
