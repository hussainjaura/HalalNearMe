import 'dotenv/config'
import authRoles from './auth.js'
import express from 'express'
import cors from 'cors'
import savedRoutes from './saved.js'

const app = express();


// allowed frontend addresses come from env, so we can add the Amplify URL later when we use AWS
// without changing code Falls back to the local Vite dev server:
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',')

// CORS Origin still need adding from AWS next step:
app.use(cors({
    origin: allowedOrigins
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

        if (!response.ok) {
            console.log('Foursquare error:', response.status, data)
            return res.status(502).json({ error: 'Restaurant search is temporarily unavailable' })
        }
        res.json(data)

    } catch(err) {
        console.log('Error:', err)
        res.status(500).json({ error: 'Failed to fetch restaurants!' })
    }
})

export default app