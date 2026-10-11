import express from 'express'
import pool from './db.js'
import authMiddleware from './middleware.js'

const router = express.Router()

// get the saved for the users that are currently logged In:
// here the code will check if the token is valid or not then it willl run
// the middleware runs first:
router.get('/', authMiddleware, async(req,res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM saved_restaurants WHERE user_id = $1 ORDER BY saved_at DESC', [req.user.userId]
        )

        res.json({ restaurants: result.rows })
    } catch(err) {
        console.log('Error:', err)
        res.status(500).json({ error: 'Something went wrong!' })
    }
})

// post request to save the restaurants to the database:
router.post('/', authMiddleware, async (req,res) => {
    const { fsq_place_id, name, address, postcode, locality, phone, distance } = req.body

    // if missing fsq_place_id then:
    if(!fsq_place_id || !name){
        return res.status(400).json({ error: 'Missing Required Fields!' })
    }

    try {
        // check if its already saved:
        const existing = await pool.query(
            'SELECT * FROM saved_restaurants WHERE user_id = $1 AND fsq_place_id = $2', [req.user.userId, fsq_place_id]
        )

        if(existing.rows.length > 0){
            return res.status(400).json({ error: 'Already Saved!' })
        }

        // save to database if not exist:
        const result = await pool.query(
            'INSERT INTO saved_restaurants (user_id, fsq_place_id, name, address, postcode, locality, phone, distance) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
            [req.user.userId, fsq_place_id, name, address, postcode, locality, phone, distance]
        )

        res.status(201).json({ restaurant: result.rows[0] })

    } catch(err) {
        console.log('Error:', err)
        res.status(500).json({ error: 'Something went wrong!' })
    }
})

// to delete a restaurant from database means unsaving a restaurant:
router.delete('/:fsq_place_id', authMiddleware, async (req, res) => {
    // taking from the query:
    const { fsq_place_id } = req.params

    try {
        await pool.query(
            'DELETE FROM saved_restaurants WHERE user_id = $1 AND fsq_place_id = $2',
            [req.user.userId, fsq_place_id]
        )

        res.json({ message: 'Restaurant removed!' })

    } catch(err) {
        console.log('Error:', err)
        res.status(500).json({ error: 'Something went wrong!' })
    }
})

export default router