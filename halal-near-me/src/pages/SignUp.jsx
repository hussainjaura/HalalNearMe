import { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { useNavigate } from "react-router-dom";

function SignUp(){

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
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

    // basic checks for passwords:
    if(password !== confirmPassword){
        setError('Passwords do not match! Please try again.')
        return
    }

    setLoading(true)

    try{
      const res = await fetch('http://localhost:3000/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ fullName, email, password })
      })


      const data = await res.json();
      console.log('data recieved for Register:', data)

      if(data.error){
        setError(data.error)
        setLoading(false)
        return
      }

      login(data.user, data.token)

      // redirect to the home page:
      navigate('/')


    } catch {
      console.log('Error:', err)
      setError('Something went wrong!')
      setLoading(false)
    }

    // if everything is good then just:
    console.log('fullName:',fullName);
    console.log('Email:',email);
    console.log('password:',password);
    console.log('confirmPassword:',confirmPassword);
    setError('');
    setSuccessMessage('Account created successfully!');
    setFullName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');

  }
  return(
    <form onSubmit={handleSubmit}>
        <input
        type="text"
        placeholder="fullName"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}>
        </input>
        <input
        type="email"
        placeholder="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}>
        </input>
        <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        />
        <input
        type="password"
        placeholder="confirmPassword"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}>
        </input>
        {error && <p style={{color: 'red'}}>{error}</p>}
        {successMessage && <p style={{color: 'green'}}>{successMessage}</p>}
        <button type="submit" disabled={loading}>
              {loading ? 'Creating account...' : 'Sign Up'}
        </button>
    </form>
  )


}



export default SignUp;