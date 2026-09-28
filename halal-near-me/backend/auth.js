import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';

// initializing the router:
const router = express.Router();

// to read users from the file:
const getUsers = () => {
    const data = fs.readFileSync('./users.json', 'utf8')
    return JSON.parse(data)
}

// to save users to file:
const saveUsers = (users) => {
    fs.writeFileSync('./users.json', JSON.stringify(users, null, 2));
}

// Register Route:
router.post('/register', async (req,res) => {
    const {fullName, email, password} = req.body

    // check if all the fields are filled:
    if(!fullName || !email || !password){
        return res.status(400).json({ error:'Please fill in all the fields!' })
    }

    const users = getUsers();

    // check if email is already taken:
    const existingUser = users.find(u => u.email === email)
    if(existingUser){
        return res.status(400).json({error: 'Email already registered!'})
    }

    // hash the password now:
    // this will hash password upto 10 rounds and then
    const hashedPassword = await bcrypt.hash(password, 10);

    // create new user:
    const newUser = {
        id: Date.now().toString(),
        fullName,
        email,
        // storing hashed password here not plain as not secure:
        password: hashedPassword
    }

    users.push(newUser)
    saveUsers(users)


    // create token:
    const token = jwt.sign(
        { userId: newUser.id, email: newUser.email }, process.env.JWT_SECRET,
        { expiresIn: '7d' }
    )

    res.status(201).json({
        message: 'Account created successfully!',
        token,
        user: { id: newUser.id, fullName, email }
    })
})


// lets work on the sign in route now:
router.post('/signin', async (req,res) => {
    const {email, password} = req.body

    if(!email || !password){
        return res.status(400).json({ error: 'Please fill in all the fields!' })
    }

    const users = getUsers();

    // find a user by email:
    const user = users.find(u => u.email === email);
    if(!user){
        return res.status(400).json({ error: 'Invalid email or password!' })
    }

    // check password:
    const isMatch = await bcrypt.compare(password, user.password)
    if(!isMatch){
        return res.status(400).json({ error: 'Invalid email or password!' })
    }

    // to create a token:
    const token = jwt.sign(
        {userId: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    )

    res.json({
        message: 'Signed in Successfully!',
        token,
        user: { id: user.id, fullName: user.fullName, email: user.email }
    })

})

export default router
