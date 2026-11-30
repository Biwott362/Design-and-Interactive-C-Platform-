/** Title block shared by the inner pages. */
function PageHeader({ eyebrow, title, children }) {
  return (
    <header className="page-header">
      <div className="container">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {children && <div className="page-header__lead">{children}</div>}
      </div>
    </header>
  )
}

export default PageHeader
