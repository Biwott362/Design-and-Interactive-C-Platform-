import { Link, NavLink } from 'react-router-dom'
import './Header.css'

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/learn', label: 'Learn C++' },
  { to: '/practice', label: 'Practice' },
  { to: '/progress', label: 'Progress' },
  { to: '/accessibility', label: 'Accessibility' },
]

function Header() {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="brand" aria-label="CodeAble home">
          <span className="brand__mark" aria-hidden="true">
            C++
          </span>
          <span className="brand__name">CodeAble</span>
        </Link>
        <nav aria-label="Main navigation">
          <ul className="site-nav">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.end}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

export default Header
