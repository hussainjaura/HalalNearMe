import authRoles from './auth.js'
import express from 'express'
import cors from 'cors'
import savedRoutes from './saved.js'
// no env are being imported yet!
import pool from './db.js'
import dotenv from 'dotenv'
// dotenv.config()

const app = express();


// this wll allow React app to talk to this server and we can use foursqaure api now:
app.use(cors({
    origin: 'http://localhost:5173'
}))
// we need this to read req.body:
app.use(express.json())
app.use('/auth', authRoles)
app.use('/saved', savedRoutes)
// test route
app.get('/', (req, res) => {
    res.json({ message: 'HalalNearMe API is running!' })
})

// this is halal restaurants route:
app.get('/api/restaurants', async (req, res) => {
    const { lat, lng } = req.query
    // lat and lng come from React!

    // check key is being read!
    console.log('API Key being used:', process.env.FOURSQUARE_API_KEY)
    try {
        const response = await fetch(
            `https://places-api.foursquare.com/places/search?query=halal+food&ll=${lat},${lng}&radius=5000&limit=20`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${process.env.FOURSQUARE_API_KEY}`,
                    'Accept': 'application/json',
                    // foursqaure asked to add a version header:
                    'X-Places-Api-Version': '2025-06-17' 
                }
            }
        )

        const data = await response.json()
        // console.log('Foursquare response:', data)
        res.json(data)

    } catch(err) {
        console.log('Error:', err)
        res.status(500).json({ error: 'Failed to fetch restaurants!' })
    }
})

const PORT = 3000
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})