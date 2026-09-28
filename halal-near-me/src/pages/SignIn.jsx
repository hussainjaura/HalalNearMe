import { useState } from "react";
import { useApp } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
 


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
            const res = await fetch('http://localhost:3000/auth/signin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            })

            const data = await res.json();

            console.log('Login details from SignIN.jsx:', data)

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
        <div>
            <form onSubmit={handleSubmit} >
                <div className="container">
                    <label><b>Email</b></label>
                    <input
                        type="text"
                        placeholder="Enter Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <label htmlFor="psw"><b>Password</b></label>
                    <input
                        type="password"
                        placeholder="Enter Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    {error && <p style={{color: 'red'}}>{error}</p>}

                    <button type="submit" disabled={loading} >{loading ? 'Signing In...' : 'Sign In'}</button>

                    <label>
                        <input
                            type="checkbox"
                            defaultChecked={true}
                            name="remember"
                        /> Remember me
                    </label>
                </div>
            </form>
        </div>
    )
}

export default SignIn;