import './Header.css'

function Header() {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <a href="#top" className="brand" aria-label="CodeAble home">
          <span className="brand__mark" aria-hidden="true">
            C++
          </span>
          <span className="brand__name">CodeAble</span>
        </a>
        <nav aria-label="Main navigation">
          <ul className="site-nav">
            <li>
              <a href="#modules">Modules</a>
            </li>
            <li>
              <a href="#features">Features</a>
            </li>
            <li>
              <a href="#status">System status</a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}

export default Header
