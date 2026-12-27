import { useState } from 'react'
import {BrowserRouter, Routes, Route, Link, useNavigate, Navigate} from 'react-router-dom'
import { useApp } from './context/AppContext'
import Home from './pages/Home'
import Saved from './pages/Saved'
import Toast from './components/Toast'
import About from './pages/About'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import './styles/index.css'
import './styles/Navbar.css'
import './styles/Footer.css'

// ProtectedRoute checks if user is logged in before rendering the page.
// If not logged in, redirects to /signin, replacing history so Back doesn't loop:
function ProtectedRoute({ children }){
  const { isAuthenticated } = useApp()
  if(!isAuthenticated){
    return <Navigate to="/signin" replace />
  }
  return children
}

// the other way round, the sign in and sign up pages make no sense when you are already signed in
// so they send you home, replace is so the back button doesnt bounce you back here:
function GuestRoute({ children }){
  const { isAuthenticated } = useApp()
  if(isAuthenticated){
    return <Navigate to="/" replace />
  }
  return children
}

// Navigation bar fixed to top with hamburger menu on mobile:
function Navigation(){
  const { isAuthenticated, logout, user, saved } = useApp()
  const navigate = useNavigate()

  // Controls whether the mobile drawer is open or closed
  const [drawerOpen, setDrawerOpen] = useState(false)

  const handleLogout = () => {
    // going home first and logging out one tick later, if the logout happens in the same moment
    // then the protected saved page sees it before the navigation finished and sends you to sign in:
    navigate('/')
    setDrawerOpen(false)
    setTimeout(logout, 0)
  }

  // Close drawer when a link is clicked
  const closeDrawer = () => setDrawerOpen(false)

  return (
    <>
      <nav className="navbar">
        <div className="navbar__inner">

          {/* brand logo, this is the new arch pin tile sitting right next to the name: */}
          <Link to="/" className="navbar__brand" onClick={closeDrawer}>
            <img src="/logo.png" alt="HalalNearMe" className="navbar__logo" />
            <span className="navbar__brand-name">HalalNearMe<span className="navbar__brand-dot">.</span></span>
          </Link>

          {/* Desktop links — hidden on mobile */}
          <ul className="navbar__links">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about">About</Link></li>
            {isAuthenticated ? (
              <>
                <li className="navbar__greeting">Hi, {user?.fullName?.split(' ')[0]}</li>
                <li>
                  {/* small green count next to saved so you can see the heart worked from any page: */}
                  <Link to="/saved" className="navbar__saved-link">
                    Saved
                    {saved.length > 0 && <span className="navbar__badge">{saved.length}</span>}
                  </Link>
                </li>
                <li>
                  <button className="navbar__signout" onClick={handleLogout}>
                    Sign out
                  </button>
                </li>
              </>
            ) : (
              <>
                <li><Link to="/signin">Sign in</Link></li>
                <li>
                  <Link to="/signup">
                    <button className="btn-primary" style={{ padding: '7px 16px', fontSize: '14px' }}>
                      Sign up
                    </button>
                  </Link>
                </li>
              </>
            )}
          </ul>

          {/* Hamburger button visible only on mobile: */}
          <button
            className={`navbar__hamburger ${drawerOpen ? 'navbar__hamburger--open' : ''}`}
            onClick={() => setDrawerOpen(prev => !prev)}
            aria-label="Open menu"
          >
            {/* three lines that animate into an X when open */}
            <span className="navbar__hamburger-line" />
            <span className="navbar__hamburger-line" />
            <span className="navbar__hamburger-line" />
          </button>

        </div>
      </nav>

      {/* Semi transparent backdrop if clicking it closes the drawer: */}
      <div
        className={`navbar__backdrop ${drawerOpen ? 'navbar__backdrop--open' : ''}`}
        onClick={closeDrawer}
      />

      {/* Mobile slide in drawer: */}
      <div className={`navbar__drawer ${drawerOpen ? 'navbar__drawer--open' : ''}`}>

        {isAuthenticated && (
          <p className="navbar__drawer-greeting">Hi, {user?.fullName}</p>
        )}

        <Link to="/" onClick={closeDrawer}>Home</Link>
        <Link to="/about" onClick={closeDrawer}>About</Link>

        {isAuthenticated ? (
          <>
            <Link to="/saved" onClick={closeDrawer}>
              Saved
              {saved.length > 0 && <span className="navbar__badge">{saved.length}</span>}
            </Link>
            <button className="navbar__drawer-signout" onClick={handleLogout}>
              Sign out
            </button>
          </>
        ) : (
          <>
            <Link to="/signin" onClick={closeDrawer}>Sign in</Link>
            <Link to="/signup" onClick={closeDrawer}>Sign up</Link>
          </>
        )}

      </div>
    </>
  )
}

// Footer that will be shown on every page:
function Footer(){
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div>
          {/* footer logo, same tile as the navbar one: */}
          <div className="footer__brand">
            <img src="/logo.png" alt="HalalNearMe" className="footer__logo" />
            <span>HalalNearMe<span className="footer__brand-dot">.</span></span>
          </div>
          <div className="footer__tagline">Find halal spots near you, anywhere in the UK.</div>
        </div>
        <ul className="footer__links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/about">About</Link></li>
          <li><Link to="/saved">Saved</Link></li>
        </ul>
      </div>
      <div className="footer__copy">
        © {new Date().getFullYear()} HalalNearMe. Built for the community.
      </div>
    </footer>
  )
}

function App(){
  return(
    <BrowserRouter>
      <Navigation />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/signin" element={<GuestRoute><SignIn /></GuestRoute>} />
        <Route path='/signup' element={<GuestRoute><SignUp /></GuestRoute>} />
        <Route path='/saved' element={
          <ProtectedRoute>
            <Saved />
          </ProtectedRoute>
        } />
      </Routes>
      <Footer />
      {/* toast sits outside the routes so it shows on every page: */}
      <Toast />
    </BrowserRouter>
  )
}

export default App
