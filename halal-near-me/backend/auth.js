import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from './db.js';
import dotenv from 'dotenv'
dotenv.config()


// now we want to use our database
// and connect everything to database now


// initializing the router:
const router = express.Router();


// Register Route:
router.post('/register', async (req, res) => {
    const { fullName, email, password } = req.body

    if (!fullName || !email || !password) {
        return res.status(400).json({ error: 'Please fill in all fields!' })
    }

    try {
        // this checks if email already exists in database:
        const existingUser = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        )

        // if already exists then return err:
        if (existingUser.rows.length > 0) {
            return res.status(400).json({ error: 'Email already registered!' })
        }

        // hash password:
        const hashedPassword = await bcrypt.hash(password, 10)

        // insert new user into database:
        // we will use $1 and $2 here so that hackers cant hack our database as its sql injection attack
        // so placeholders are used instead rather than directly putting the values inside:
        const result = await pool.query(
            'INSERT INTO users (full_name, email, password) VALUES ($1, $2, $3) RETURNING id, full_name, email',
            [fullName, email, hashedPassword]
        )

        const newUser = result.rows[0]

        // create token:
        const token = jwt.sign(
            { userId: newUser.id, email: newUser.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        )

        // only for developement purposes:
        console.log('Token Recieved:', token)

        res.status(201).json({
            message: 'Account created successfully!',
            token,
            user: {
                id: newUser.id,
                fullName: newUser.full_name,
                email: newUser.email
            }
        })

    } catch(err) {
        console.log('Register error:', err)
        res.status(500).json({ error: 'Something went wrong!' })
    }
})


// lets work on the sign in route now:
router.post('/signin', async (req, res) => {
    const { email, password } = req.body

    if (!email || !password) {
        return res.status(400).json({ error: 'Please fill in all fields' })
    }

    try {
        // find user by email:
        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        )

        if (result.rows.length === 0) {
            return res.status(400).json({ error: 'Invalid email or password' })
        }

        const user = result.rows[0]

        // check password:
        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid email or password' })
        }

        // create token:
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        )

        // only for developement purposes:
        console.log('Token Recieved:', token)

        res.json({
            message: 'Signed in successfully!',
            token,
            user: {
                id: user.id,
                fullName: user.full_name,
                email: user.email
            }
        })

    } catch(err) {
        console.log('Signin error:', err)
        res.status(500).json({ error: 'Something went wrong!' })
    }
})

export default router
