import { useState } from "react";
import { useApp } from "../context/AppContext";
import { useNavigate, Link } from "react-router-dom";
import '../styles/Auth.css'


function SignIn() {

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const { login } = useApp();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();


        // basics to check if all the fields are filled in:
        if(!email || !password){
            setError('PLease fill in all the fields')
            return
        }

        // add this before the success message:
         if (!email.includes('@')) {
            setError('Please enter a valid email address!')
            return
        }

        setLoading(true)


        try{
            const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/signin`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            })

            const data = await res.json();

            // check for error:
            if(data.error){
                setError(data.error)
                setLoading(false)
                return
            }

            login(data.user, data.token)

            navigate('/')

        } catch (err){
            console.log('Error:', err)
            setError('Something went Wrong')
            setLoading(false)
        }

    }

    return (
        <div className="auth-page">
            <div className="auth-card">

                <span className="auth-card__brand">
                    {/* this is the new arch pin logo, replaces the old moon that was here before: */}
                    <img src="/logo.png" alt="" className="auth-card__brand-logo" />
                    HalalNearMe
                </span>
                <h1 className="auth-card__title">Welcome back</h1>
                {/* this sub-heading adds a bit more personality under the title: */}
                <p className="auth-card__subtitle">Sign in to your account to continue</p>

                <form onSubmit={handleSubmit}>

                    <div className="auth-field">
                        <label className="form-label" htmlFor="email">Email</label>
                        <input
                            id="email"
                            className="input"
                            type="text"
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
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <label className="auth-remember">
                        <input type="checkbox" defaultChecked={true} name="remember" />
                        Keep me signed in
                    </label>

                    {error && <div className="auth-error">{error}</div>}

                    <button className="btn-primary auth-submit" type="submit" disabled={loading}>
                        {loading ? 'Signing in…' : 'Sign in'}
                    </button>

                </form>

                <p className="auth-footer">
                    New here? <Link to="/signup">Create an account</Link>
                </p>

            </div>
        </div>
    )
}

export default SignIn;
