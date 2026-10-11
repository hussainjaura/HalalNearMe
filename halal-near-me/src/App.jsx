import {BrowserRouter, Routes, Route, Link, useNavigate, Navigate} from 'react-router-dom'
import { useApp } from './context/AppContext'
import Home from './pages/Home'
import Saved from './pages/Saved'
import About from './pages/About'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'

// we are working on a protected route function that if a user tries to go to /saved route directly
// they get directed back to sigin for security reasons:
function ProtectedRoute({ children }){
  const { isAuthenticated } = useApp()
  if(!isAuthenticated){
    return <Navigate to="/signin" replace />
  }
  return children
}


function Navigation(){

  const { isAuthenticated, logout, user } = useApp()
  const navigate = useNavigate()

  const handleLogout =() => {
    // this would clear the tokens from the appcontext:
    logout()
    // navigate to home page as you are logged out:
    navigate('/')
  }

  // now we need to have a functionality where if user is authenticated then we have to show the user:
  // signIN and Hello username: 
  return (
    <nav>
      <Link to="/">Home</Link>
      <Link to="/about">About</Link>
      {isAuthenticated ? (
        <>
        <span>Hello {user?.fullName}!</span>
        <Link to='/saved'>Saved</Link>
        <button onClick={handleLogout} >Signout</button>
        </>
      ) : (
        <>
        <Link to="/signin">Sign In</Link>
        <Link to="/signup">Sign Up</Link>
        </>
      ) }
    </nav>
  )
}


function App(){
  return(
    <BrowserRouter>        {/* ← opens here */}
            <Navigation />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/signin" element={<SignIn />} />
                <Route path='/signup' element={<SignUp />} />
                <Route path='/saved' element={
                  <ProtectedRoute>
                    {/* saved is children that is passed down from its parent element */}
                    <Saved />
                  </ProtectedRoute>
                } />
            </Routes>
    </BrowserRouter>    
  )
}

export default App