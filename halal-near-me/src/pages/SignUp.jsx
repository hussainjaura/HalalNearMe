import { useState, useEffect } from "react";

function SignUp(){

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');


  const handleSubmit = (e) => {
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
        <button type="submit">Register</button>
    </form>
  )


}



export default SignUp;