import {BrowserRouter, Routes, Route} from 'react-router-dom'
import { Link } from 'react-router-dom'
import Home from './pages/Home'
import Saved from './pages/Saved'
import About from './pages/About'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'

function Navigation(){
  return (
    <nav>
      <Link to="/">Home</Link>
      <Link to="/about">About</Link>
      <Link to="/signin">Sign IN</Link>
      <Link to="/signup">Sign Up</Link>
      <Link to="/saved">Saved</Link>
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
                <Route path='/saved' element={<Saved />} />
            </Routes>
    </BrowserRouter>    
  )
}

export default App