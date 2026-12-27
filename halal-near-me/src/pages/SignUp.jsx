import { useState } from "react";
import { useApp } from "../context/AppContext";
import { useNavigate, Link } from "react-router-dom";
import '../styles/Auth.css'

function SignUp(){

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  // the setter was never used so only the value is kept here:
  const [successMessage] = useState('');
  const [loading, setLoading] = useState(false)

  // passed as a child:
  const { login } = useApp()
  const navigate = useNavigate()


  const handleSubmit = async (e) => {
    e.preventDefault();

    // basics checks for our fullname setFullName etc:
    if(!password || !fullName || !email || !confirmPassword){
      setError('please fill in all the fields!')
      return
    }

    // add this before the success message:
    if (!email.includes('@')) {
        setError('Please enter a valid email address!')
        return
    }

    // the server takes any password at all even 1 letter, so the length is checked here:
    if(password.length < 8){
        setError('Your password needs to be at least 8 characters.')
        return
    }

    // basic checks for passwords:
    if(password !== confirmPassword){
        setError('Passwords do not match! Please try again.')
        return
    }

    setLoading(true)

    try{
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        // trimming here too so a space on the end of the name or email doesnt get saved:
        body: JSON.stringify({ fullName: fullName.trim(), email: email.trim(), password })
      })


      const data = await res.json();

      if(data.error){
        setError(data.error)
        setLoading(false)
        return
      }

      login(data.user, data.token)

      // redirect to the home page:
      navigate('/')


    } catch(err){
      console.log('Error:', err)
      setError('Something went wrong!')
      setLoading(false)
    }

  }

  return(
    <div className="auth-page">
      <div className="auth-card">

        <span className="auth-card__brand">
          {/* this is the new arch pin logo, replaces the old moon that was here before: */}
          <img src="/logo.png" alt="" className="auth-card__brand-logo" />
          HalalNearMe
        </span>
        <h1 className="auth-card__title">Create an account</h1>
        {/* sub heading so the page doesnt feel too sparse: */}
        <p className="auth-card__subtitle">Join to save and discover halal restaurants near you</p>

        <form onSubmit={handleSubmit}>

          <div className="auth-field">
            <label className="form-label" htmlFor="fullName">Full name</label>
            <input
              id="fullName"
              className="input"
              type="text"
              placeholder="Your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="auth-field">
            <label className="form-label" htmlFor="email">Email</label>
            <input
              id="email"
              className="input"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="auth-field">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              className="input"
              type="password"
              autoComplete="new-password"
              placeholder="Choose a password (8+ characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="auth-field">
            <label className="form-label" htmlFor="confirmPassword">Confirm password</label>
            <input
              id="confirmPassword"
              className="input"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          {error && <div className="auth-error">{error}</div>}
          {successMessage && <p style={{ color: 'var(--success)', fontSize: 'var(--text-sm)', marginTop: '8px' }}>{successMessage}</p>}

          <button className="btn-primary auth-submit" type="submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>

        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/signin">Sign in</Link>
        </p>

      </div>
    </div>
  )
}

export default SignUp;
