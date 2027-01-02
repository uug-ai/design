import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, useLocation, useNavigationType } from 'react-router-dom'
import ThemeToggle from '../ThemeToggle'
import SiteFooter from '../SiteFooter'
import CookieConsentNotice from '../CookieConsent/component'
import './component.css'

interface NavItem {
  path: string
  label: string
  /** Pages in the dropdown menu below this link. */
  children?: NavItem[]
}

interface LayoutProps {
  children: React.ReactNode
}

function Layout({ children }: LayoutProps) {
  const location = useLocation()
  const navigationType = useNavigationType()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null)
  const githubUrl = 'https://github.com/uug-ai/design'

  const navItems: NavItem[] = [
    { path: '/', label: 'Home' },
    { path: '/colors', label: 'Colors' },
    { path: '/typography', label: 'Typography' },
    { path: '/spacing', label: 'Spacing' },
    { path: '/branding', label: 'Branding', children: [{ path: '/merchandise', label: 'Merchandise' }] },
    { path: '/draw', label: 'Draw' },
    { path: '/components', label: 'Storybook' },
  ]

  useEffect(() => {
    setIsMenuOpen(false)
    setOpenSubmenu(null)
  }, [location.pathname])

  // On the document, because a menu opened with the mouse has no focus inside it.
  useEffect(() => {
    if (!openSubmenu) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      const submenu = document.activeElement?.closest('.nav-submenu')
      submenu?.parentElement?.querySelector<HTMLElement>('.nav-submenu-toggle')?.focus()
      setOpenSubmenu(null)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [openSubmenu])

  // Browser tab, in the same form as the other UUG sites: "UUG | Design - Branding".
  // index.html has the home title for the first paint.
  const pageLabel = navItems.flatMap((item) => [item, ...(item.children ?? [])]).find((item) => item.path === location.pathname)?.label
  useEffect(() => {
    const page = !pageLabel || location.pathname === '/' ? 'Colors, type and components' : pageLabel
    document.title = `UUG | Design - ${page}`
  }, [pageLabel, location.pathname])

  // Following a link opens the page at its top. Back and forward (POP) keep the
  // position the browser restores, and a filter in the address (REPLACE) stays where it is.
  useLayoutEffect(() => {
    if (navigationType !== 'PUSH' || location.hash) return
    window.scrollTo(0, 0)
  }, [location.key, location.hash, navigationType])

  const navLink = (item: NavItem, hasOpenChild = false) => (
    <Link
      key={item.path}
      to={item.path}
      className={`nav-link ${location.pathname === item.path || hasOpenChild ? 'active' : ''}`}
      aria-current={location.pathname === item.path ? 'page' : undefined}
      onClick={() => {
        setIsMenuOpen(false)
        setOpenSubmenu(null)
      }}
    >
      {item.label}
    </Link>
  )

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-content">
          <div className="header-logo">
            <a href="https://uug.ai/" aria-label="UUG website">UUG</a>
            <span className="header-logo-rule" />
            <Link to="/" aria-label="UUG Design home">DESIGN</Link>
          </div>
          <nav id="primary-navigation" className={`nav ${isMenuOpen ? 'nav-open' : ''}`} aria-label="Primary navigation">
            {navItems.map((item) => item.children ? (
              <div
                key={item.path}
                className={`nav-group ${openSubmenu === item.path ? 'nav-group-open' : ''}`}
                onPointerEnter={(event) => event.pointerType === 'mouse' && setOpenSubmenu(item.path)}
                onPointerLeave={(event) => event.pointerType === 'mouse' && setOpenSubmenu(null)}
                onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpenSubmenu(null)}
              >
                {navLink(item, item.children.some((child) => child.path === location.pathname))}
                <button
                  type="button"
                  className="nav-submenu-toggle"
                  aria-expanded={openSubmenu === item.path}
                  aria-controls={`submenu${item.path.replace('/', '-')}`}
                  aria-label={`More in ${item.label}`}
                  onClick={() => setOpenSubmenu((open) => open === item.path ? null : item.path)}
                >
                  <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M1 1l4 4 4-4" />
                  </svg>
                </button>
                <div id={`submenu${item.path.replace('/', '-')}`} className="nav-submenu">
                  <div className="nav-submenu-panel">
                    {item.children.map((child) => navLink(child))}
                  </div>
                </div>
              </div>
            ) : navLink(item))}
          </nav>
          <div className="header-actions">
            <ThemeToggle />
            <a
              className="header-icon-link"
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Open UUG design repository on GitHub"
              title="GitHub"
            >
              <svg className="header-icon-svg" height="24" fill="currentColor" viewBox="3 3 18 18" aria-hidden="true">
                <path d="M12 3C7.0275 3 3 7.12937 3 12.2276c0 4.0833 2.57625 7.5321 6.15374 8.7548C9.60374 21.0631 9.77249 20.7863 9.77249 20.5441 9.77249 20.3249 9.76125 19.5982 9.76125 18.8254 7.5 19.2522 6.915 18.2602 6.735 17.7412 6.63375 17.4759 6.19499 16.6569 5.8125 16.4378 5.4975 16.2647 5.0475 15.838 5.80124 15.8264 6.51 15.8149 7.01625 16.4954 7.18499 16.7723 7.99499 18.1679 9.28875 17.7758 9.80625 17.5335 9.885 16.9337 10.1212 16.53 10.38 16.2993 8.3775 16.0687 6.285 15.2728 6.285 11.7432c0-1.0035.34875-1.834.92249-2.47994C7.1175 9.03257 6.8025 8.08674 7.2975 6.81794c0 0 .753749999999999-.24223 2.47499.94583.72001-.20762 1.48501-.31143 2.25001-.31143C12.7875 7.45234 13.5525 7.55615 14.2725 7.76377c1.7212-1.19959 2.475-.94583 2.475-.94583C17.2424 8.08674 16.9275 9.03257 16.8375 9.26326 17.4113 9.9092 17.76 10.7281 17.76 11.7432c0 3.5411-2.1037 4.3255-4.1063 4.5561C13.98 16.5877 14.2613 17.1414 14.2613 18.0065 14.2613 19.2407 14.25 20.2326 14.25 20.5441 14.25 20.7863 14.4188 21.0746 14.8688 20.9824 16.6554 20.364 18.2079 19.1866 19.3078 17.6162c1.0999-1.5705 1.6917-3.4551 1.6922-5.3886C21 7.12937 16.9725 3 12 3z" />
              </svg>
            </a>
            <button
              type="button"
              className={`menu-toggle ${isMenuOpen ? 'open' : ''}`}
              aria-expanded={isMenuOpen}
              aria-controls="primary-navigation"
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setIsMenuOpen((open) => !open)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>
      <main className="main-content">{children}</main>
      <SiteFooter />
      <CookieConsentNotice />
    </div>
  )
}

export default Layout