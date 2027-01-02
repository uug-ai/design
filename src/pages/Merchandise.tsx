import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ShirtPreview from '../components/ShirtPreview'
import type { ShirtTone, ShirtView } from '../components/ShirtPreview'
import './Merchandise.css'

type Theme = 'space' | 'dinos' | 'video' | 'skateboards'

interface ShirtDesign {
  file: string
  title: string
  description: string
  /** The first one is the group the design stands in, a filter shows all that have its theme. */
  themes: [Theme, ...Theme[]]
  /** Real width of the print in centimetres, as in the print file. */
  widthCm: number
  /** Height of the print divided by its width. */
  ratio: number
  /** How the card starts, so the page shows a mix. */
  tone: ShirtTone
  view: ShirtView
  /** Raise this when the print files change, so browsers do not show the old ones from their cache. */
  version?: number
}

const designs: ShirtDesign[] = [
  {
    file: 'uug-astronaut',
    title: 'Astronaut',
    description: 'Upside down: the legs are the second U, on a line to a satellite.',
    themes: ['space'],
    widthCm: 22,
    ratio: 0.5029,
    tone: 'black',
    view: 'woman',
  },
  {
    file: 'uug-retro-sun',
    title: 'Retro sun',
    description: 'The logo in three lines, in front of a striped sun.',
    themes: ['space'],
    widthCm: 18,
    ratio: 0.7595,
    tone: 'white',
    view: 'boy',
  },
  {
    file: 'uug-lift-off',
    title: 'Lift-off',
    description: 'A rocket leaves the logo behind on four stripes.',
    themes: ['space'],
    widthCm: 21,
    ratio: 0.4773,
    tone: 'white',
    view: 'woman',
  },
  {
    file: 'uug-orbits',
    title: 'Orbits',
    description: 'Every letter drawn as four orbits around the same point.',
    themes: ['space'],
    widthCm: 22,
    ratio: 0.3872,
    tone: 'black',
    view: 'boy',
  },
  {
    file: 'uug-launch-pad',
    title: 'Launch pad',
    description: 'A rocket leaves from the second U, on four stripes.',
    themes: ['space'],
    widthCm: 22,
    ratio: 0.5862,
    tone: 'white',
    view: 'woman',
  },
  {
    file: 'uug-balloons',
    title: 'Balloons',
    description: 'An astronaut holds on to the letters like balloons.',
    themes: ['space'],
    widthCm: 20,
    ratio: 0.8624,
    tone: 'black',
    view: 'boy',
  },
  {
    file: 'uug-black-hole',
    title: 'Black hole',
    description: 'The logo in the middle of four rings of light.',
    themes: ['space'],
    widthCm: 22,
    ratio: 0.555,
    tone: 'black',
    view: 'woman',
  },
  {
    file: 'uug-looking-out',
    title: 'Looking out',
    description: 'An astronaut waves from inside the second U.',
    themes: ['space'],
    widthCm: 22,
    ratio: 0.517,
    tone: 'white',
    view: 'boy',
  },
  {
    file: 'uug-in-the-rings',
    title: 'In the rings',
    description: 'The logo stands in the middle of four rings.',
    themes: ['space'],
    widthCm: 22,
    ratio: 0.2932,
    tone: 'black',
    view: 'woman',
  },
  {
    file: 'uug-cool-rex',
    title: 'Cool rex',
    description: 'A T-rex with UUG glasses on a skateboard.',
    themes: ['dinos', 'skateboards'],
    widthCm: 17,
    ratio: 1.2155,
    version: 2,
    tone: 'white',
    view: 'boy',
  },
  {
    file: 'uug-x-ray',
    title: 'X-ray',
    description: 'A T-rex with its bones showing, and UUG glasses on.',
    themes: ['dinos'],
    widthCm: 18,
    ratio: 1.1064,
    version: 2,
    tone: 'black',
    view: 'woman',
  },
  {
    file: 'uug-space-ride',
    title: 'Space ride',
    description: 'An astronaut rides a long-necked dino with UUG glasses.',
    themes: ['dinos', 'space'],
    widthCm: 21,
    ratio: 0.9701,
    version: 2,
    tone: 'black',
    view: 'boy',
  },
  {
    file: 'uug-on-camera',
    title: 'On camera',
    description: 'A T-rex with UUG glasses in the picture of a camera.',
    themes: ['video', 'dinos'],
    widthCm: 20,
    ratio: 0.9721,
    version: 2,
    tone: 'white',
    view: 'woman',
  },
  {
    file: 'uug-dino-sunset',
    title: 'Dino sunset',
    description: 'A T-rex with UUG glasses in front of a striped setting sun.',
    themes: ['dinos'],
    widthCm: 19,
    ratio: 1.1606,
    version: 2,
    tone: 'black',
    view: 'boy',
  },
  {
    file: 'uug-big-eye',
    title: 'Big eye',
    description: 'A T-rex looks through a magnifying glass.',
    themes: ['dinos'],
    widthCm: 18,
    ratio: 1.059,
    tone: 'white',
    view: 'shirt',
  },
  {
    file: 'uug-t-rex-detected',
    title: 'T-rex detected',
    description: 'The camera is 98% sure that this is a T-rex.',
    themes: ['video', 'dinos'],
    widthCm: 18,
    ratio: 1.2053,
    tone: 'black',
    view: 'woman',
  },
  {
    file: 'uug-astronaut-found',
    title: 'Astronaut found',
    description: 'The camera is 99% sure that this is an astronaut.',
    themes: ['video', 'space'],
    widthCm: 13,
    ratio: 1.6425,
    tone: 'white',
    view: 'boy',
  },
  {
    file: 'uug-every-move',
    title: 'Every move',
    description: 'The camera follows how an astronaut moves.',
    themes: ['video', 'space'],
    widthCm: 14,
    ratio: 1.3817,
    tone: 'black',
    view: 'shirt',
  },
  {
    file: 'uug-cameraman',
    title: 'Cameraman',
    description: 'A T-rex films with an old film camera.',
    themes: ['video', 'dinos'],
    widthCm: 19,
    ratio: 1.027,
    tone: 'white',
    view: 'woman',
  },
  {
    file: 'uug-under-the-camera',
    title: 'Under the camera',
    description: 'A security camera looks at a T-rex.',
    themes: ['video', 'dinos'],
    widthCm: 18,
    ratio: 1.2517,
    tone: 'black',
    view: 'boy',
  },
  {
    file: 'uug-on-the-trail',
    title: 'On the trail',
    description: 'The camera follows an astronaut from far to close.',
    themes: ['video', 'space'],
    widthCm: 22,
    ratio: 0.8969,
    tone: 'white',
    view: 'shirt',
  },
  {
    file: 'uug-camera-wall',
    title: 'Camera wall',
    description: 'Four screens with a T-rex, an astronaut, a long neck and the logo.',
    themes: ['video', 'dinos', 'space'],
    widthCm: 21,
    ratio: 0.7206,
    tone: 'black',
    view: 'woman',
  },
  {
    file: 'uug-thermal',
    title: 'Thermal',
    description: 'A T-rex in the picture of a heat camera.',
    themes: ['video', 'dinos'],
    widthCm: 19,
    ratio: 1.1316,
    tone: 'black',
    view: 'boy',
  },
  {
    file: 'uug-privacy-first',
    title: 'Privacy first',
    description: 'An astronaut with a blurred face.',
    themes: ['video', 'space'],
    widthCm: 14,
    ratio: 1.3719,
    tone: 'white',
    view: 'woman',
  },
  {
    file: 'uug-ask-the-camera',
    title: 'Ask the camera',
    description: 'You ask for dinos, and the camera sends a picture.',
    themes: ['video', 'dinos'],
    widthCm: 15,
    ratio: 1.4472,
    version: 2,
    tone: 'black',
    view: 'shirt',
  },
  {
    file: 'uug-camera-head',
    title: 'Camera head',
    description: 'A T-rex with a security camera as its head.',
    themes: ['video', 'dinos'],
    widthCm: 21,
    ratio: 0.8737,
    tone: 'white',
    view: 'boy',
  },
  {
    file: 'uug-ollie',
    title: 'Ollie',
    description: 'A T-rex jumps with its skateboard.',
    themes: ['skateboards', 'dinos'],
    widthCm: 16,
    ratio: 1.3299,
    tone: 'black',
    view: 'woman',
  },
  {
    file: 'uug-moon-skater',
    title: 'Moon skater',
    description: 'An astronaut skates over the moon.',
    themes: ['skateboards', 'space'],
    widthCm: 20,
    ratio: 0.998,
    tone: 'white',
    view: 'boy',
  },
  {
    file: 'uug-half-pipe',
    title: 'Half-pipe',
    description: 'A T-rex skates in a half-pipe as wide as the logo.',
    themes: ['skateboards', 'dinos'],
    widthCm: 17,
    ratio: 1.0963,
    tone: 'black',
    view: 'shirt',
  },
  {
    file: 'uug-rocket-board',
    title: 'Rocket board',
    description: 'A T-rex on a skateboard with a rocket behind it.',
    themes: ['skateboards', 'dinos', 'space'],
    widthCm: 16,
    ratio: 1.3074,
    tone: 'white',
    view: 'woman',
  },
  {
    file: 'uug-scan',
    title: 'Scan',
    description: 'A scan line turns dots into a T-rex.',
    themes: ['video', 'dinos'],
    widthCm: 16,
    ratio: 1.2864,
    tone: 'black',
    view: 'boy',
  },
  {
    file: 'uug-live-from-the-moon',
    title: 'Live from the moon',
    description: 'A camera films an astronaut on the moon.',
    themes: ['video', 'space'],
    widthCm: 21,
    ratio: 0.957,
    tone: 'white',
    view: 'shirt',
  },
]

const themes: { value: Theme; label: string }[] = [
  { value: 'space', label: 'Space' },
  { value: 'dinos', label: 'Dinos' },
  { value: 'video', label: 'AI and video' },
  { value: 'skateboards', label: 'Skateboards' },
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

const iconStroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

function DesignCard({ design }: { design: ShirtDesign }) {
  const [tone, setTone] = useState(design.tone)
  const [view, setView] = useState(design.view)
  const { file, title, description, widthCm, ratio, version } = design
  const print = `${import.meta.env.BASE_URL}brand/merchandise/${file}-print${tone === 'white' ? '-white-shirt' : ''}`
  const query = version ? `?v=${version}` : ''

  const fullScreen = useRef<HTMLDialogElement>(null)
  const [isFullScreen, setIsFullScreen] = useState(false)

  const preview = (
    <ShirtPreview
      view={view}
      tone={tone}
      print={`${print}.svg${query}`}
      ratio={ratio}
      widthCm={widthCm}
      label={`${title} on a ${tone} T-shirt${wornBy[view]}`}
    />
  )
  const viewButtons = (
    <div className="shop-card-views" role="group" aria-label={`Show ${title} on`}>
      {viewOptions.map(({ value, label }) => (
        <button key={value} type="button" aria-pressed={view === value} onClick={() => setView(value)}>
          {label}
        </button>
      ))}
    </div>
  )
  const toneButtons = (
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
    </div>
  )

  return (
    <article className="shop-card">
      <div className="shop-card-preview">
        {preview}
        <button
          type="button"
          className="shop-card-expand"
          aria-label={`Show ${title} full screen`}
          title="Full screen"
          onClick={() => {
            setIsFullScreen(true)
            fullScreen.current?.showModal()
          }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" {...iconStroke} aria-hidden="true">
            <path d="M11 2h5v5M16 2l-5.5 5.5M7 16H2v-5M2 16l5.5-5.5" />
          </svg>
        </button>
        {viewButtons}
      </div>
      <dialog
        ref={fullScreen}
        className="shop-full-screen"
        aria-label={`${title}, full screen`}
        onClose={() => setIsFullScreen(false)}
      >
        {isFullScreen && (
          <>
            {preview}
            <div className="shop-full-screen-controls">
              {viewButtons}
              {toneButtons}
            </div>
            <button
              type="button"
              className="shop-full-screen-close"
              aria-label="Close full screen"
              title="Close"
              onClick={() => fullScreen.current?.close()}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" {...iconStroke} aria-hidden="true">
                <path d="M3 3l12 12M15 3L3 15" />
              </svg>
            </button>
          </>
        )}
      </dialog>
      <div className="shop-card-body">
        <div className="shop-card-heading">
          <h3>{title}</h3>
          <span className="shop-card-price">Not for sale</span>
        </div>
        <p>{description} {widthCm} cm wide.</p>
        <div className="shop-card-footer">
          {toneButtons}
          <div className="shop-card-links">
            <a href={`${print}.svg${query}`} download aria-label={`Download the ${title} print file for a ${tone} shirt as SVG`}>
              SVG
            </a>
            <a href={`${print}-4096.png${query}`} download aria-label={`Download the ${title} print file for a ${tone} shirt as PNG`}>
              PNG
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}

function Merchandise() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filter = themes.find(({ value }) => value === searchParams.get('theme'))
  const groups = filter
    ? [{ ...filter, designs: designs.filter((design) => design.themes.includes(filter.value)) }]
    : themes.map((theme) => ({ ...theme, designs: designs.filter((design) => design.themes[0] === theme.value) }))
  const filterOptions = [
    { value: undefined, label: 'All', count: designs.length },
    ...themes.map(({ value, label }) => ({
      value,
      label,
      count: designs.filter((design) => design.themes.includes(value)).length,
    })),
  ]

  return (
    <div className="page merchandise-page">
      <h1>Merchandise</h1>
      <p>
        Our T-shirt designs, for black and for white shirts. It looks like a shop, but
        nothing here is for sale: pick a design and a colour, and take the print file to
        a printer.
      </p>

      <div className="shop-filters" role="group" aria-label="Filter by theme">
        {filterOptions.map(({ value, label, count }) => (
          <button
            key={label}
            type="button"
            aria-pressed={filter?.value === value}
            onClick={() => setSearchParams(value ? { theme: value } : {}, { replace: true })}
          >
            {label} <span>{count}</span>
          </button>
        ))}
      </div>

      {groups.map((group) => (
        <section key={group.value} aria-labelledby={`shop-${group.value}`}>
          <h2 id={`shop-${group.value}`}>{group.label}</h2>
          <div className="shop-grid">
            {group.designs.map((design) => <DesignCard key={design.file} design={design} />)}
          </div>
        </section>
      ))}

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
