/**
 * A T-shirt print on a shirt: laid flat, or worn by a drawn woman or boy.
 * The people are made up, in the flat style of the prints. Everything is one
 * SVG, so the print keeps its place at any size.
 */
export type ShirtView = 'shirt' | 'woman' | 'boy'
export type ShirtTone = 'black' | 'white'

interface ShirtPreviewProps {
  view: ShirtView
  tone: ShirtTone
  /** URL of the print for this shirt colour. */
  print: string
  /** Height of the print divided by its width. */
  ratio: number
  /** Real width of the print in centimetres. */
  widthCm: number
  label: string
}

const tones = {
  black: { cloth: '#14141b', collar: '#282834', fold: '#30303e' },
  white: { cloth: '#ffffff', collar: '#e6e3f0', fold: '#dad6e8' },
}

// Middle of the chest, top of the print and pixels per centimetre, per view.
const placement = {
  shirt: { top: 345, scale: 13 },
  woman: { top: 455, scale: 7.7 },
  boy: { top: 485, scale: 6.2 },
}

const shirts = {
  shirt: 'M335 160Q450 225 565 160L700 208Q748 228 770 282L846 468L722 522L676 432Q668 650 684 872Q450 898 216 872Q232 650 224 432L178 522L54 468L130 282Q152 228 200 208Z',
  woman: 'M385 335C350 352 300 360 268 392C240 420 222 500 205 590L292 612L312 520C318 600 330 650 318 720C308 790 300 850 300 905Q450 930 600 905C600 850 592 790 582 720C570 650 582 600 588 520L608 612L695 590C678 500 660 420 632 392C600 360 550 352 515 335Q450 395 385 335Z',
  boy: 'M398 376C365 392 330 398 305 424C278 452 262 520 246 600L326 624L344 556C344 660 336 760 332 880Q450 900 568 880C564 760 556 660 556 556L574 624L654 600C638 520 622 452 595 424C570 398 535 392 502 376Q450 424 398 376Z',
}

const collars = {
  shirt: 'M322 165Q450 245 578 165',
  woman: 'M385 335Q450 395 515 335',
  boy: 'M398 376Q450 424 502 376',
}

const folds = {
  shirt: 'M676 432Q672 360 650 300M224 432Q228 360 250 300',
  woman: 'M312 520Q314 470 330 430M588 520Q586 470 570 430',
  boy: 'M344 556Q344 510 356 474M556 556Q556 510 544 474',
}

const round = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

function WomanBehind() {
  return (
    <>
      <path d="M326 205C316 92 398 44 455 46C548 46 594 108 582 212C576 290 616 340 598 424C566 452 520 446 505 430H395C378 448 332 450 302 424C284 340 332 290 326 205Z" fill="#2c1b33" />
      <path d="M410 262H490V345Q450 392 410 345Z" fill="#b87a58" />
      <path d="M250 540C232 660 228 800 244 1040" {...round} stroke="#cf9270" strokeWidth={62} />
      <path d="M650 540C664 630 720 690 722 738C716 790 640 812 590 830" {...round} stroke="#cf9270" strokeWidth={60} />
      <path d="M303 880H597L622 1000H278Z" fill="#3a34a0" />
    </>
  )
}

function WomanHead() {
  return (
    <>
      <ellipse cx={452} cy={196} rx={80} ry={98} fill="#cf9270" />
      <path d="M366 205C362 120 420 78 468 84C528 88 552 140 542 212C520 190 486 160 470 130C446 168 404 190 366 205Z" fill="#2c1b33" />
      <path d="M404 190Q418 180 434 188M472 188Q488 180 502 190" {...round} stroke="#2c1b33" strokeWidth={6} />
      <circle cx={420} cy={209} r={7} fill="#1b1122" />
      <circle cx={486} cy={209} r={7} fill="#1b1122" />
      <path d="M453 212Q446 230 455 234" {...round} stroke="#a96a4b" strokeWidth={5} />
      <path d="M424 250Q454 276 484 250" {...round} stroke="#8e2f45" strokeWidth={7} />
    </>
  )
}

function BoyBehind() {
  return (
    <>
      <path d="M418 320H482V384Q450 420 418 384Z" fill="#dba57f" />
      <path d="M288 560C276 660 282 760 352 850" {...round} stroke="#f0c19c" strokeWidth={50} />
      <path d="M612 560C636 650 690 716 720 676C742 640 744 570 748 506" {...round} stroke="#f0c19c" strokeWidth={50} />
      <path d="M730 470L716 424M744 464L740 408M760 466L766 412M774 476L792 430M726 492L700 470" {...round} stroke="#f0c19c" strokeWidth={17} />
      <circle cx={750} cy={482} r={32} fill="#f0c19c" />
      <path d="M334 860H566L584 1000H316Z" fill="#8b7df0" />
    </>
  )
}

function BoyHead() {
  return (
    <>
      <circle cx={366} cy={258} r={18} fill="#dba57f" />
      <circle cx={534} cy={258} r={18} fill="#dba57f" />
      <ellipse cx={450} cy={248} rx={84} ry={94} fill="#f0c19c" />
      <g fill="#8a4b2a">
        <circle cx={378} cy={196} r={34} />
        <circle cx={408} cy={164} r={42} />
        <circle cx={456} cy={148} r={46} />
        <circle cx={504} cy={166} r={40} />
        <circle cx={528} cy={200} r={28} />
        <circle cx={430} cy={186} r={30} />
        <circle cx={480} cy={184} r={28} />
      </g>
      <path d="M404 234Q418 226 430 234M470 234Q484 226 496 234" {...round} stroke="#6d3a20" strokeWidth={6} />
      <circle cx={418} cy={254} r={7} fill="#2a1a14" />
      <circle cx={482} cy={254} r={7} fill="#2a1a14" />
      <path d="M450 262Q444 274 452 277" {...round} stroke="#c98e68" strokeWidth={5} />
      <path d="M418 292Q450 328 482 292Z" fill="#ffffff" stroke="#8e3a3a" strokeWidth={6} strokeLinejoin="round" />
    </>
  )
}

function ShirtPreview({ view, tone, print, ratio, widthCm, label }: ShirtPreviewProps) {
  const { cloth, collar, fold } = tones[tone]
  const { top, scale } = placement[view]
  const width = widthCm * scale

  return (
    <svg className="shirt-preview" viewBox="0 0 900 1000" role="img" aria-label={label}>
      {view === 'woman' && <WomanBehind />}
      {view === 'boy' && <BoyBehind />}
      <path d={shirts[view]} fill={cloth} />
      <path d={folds[view]} {...round} stroke={fold} strokeWidth={4} />
      <path d={collars[view]} {...round} strokeLinecap="butt" stroke={collar} strokeWidth={view === 'shirt' ? 18 : 13} />
      <image href={print} x={450 - width / 2} y={top} width={width} height={width * ratio} />
      {view === 'woman' && <WomanHead />}
      {view === 'boy' && <BoyHead />}
    </svg>
  )
}

export default ShirtPreview
