const express = require('express')
const cors = require('cors')
require('dotenv').config()


const app = express();

// this wll allow React app to talk to this server and we can use foursqaure api now:
app.use(cors({
    origin: 'http://localhost:5173'
}))


// test route
app.get('/', (req, res) => {
    res.json({ message: 'HalalNearMe API is running!' })
})

// this is halal restaurants route:
app.get('/api/restaurants', async (req, res) => {
    const { lat, lng } = req.query
    // lat and lng come from React!

    try {
        const response = await fetch(
            `https://places-api.foursquare.com/places/search?query=halal+food&ll=${lat},${lng}&radius=5000&limit=20`,
            {
                method: 'GET',
                headers: {
                    'Authorization': process.env.FOURSQUARE_API_KEY,
                    'Accept': 'application/json'
                }
            }
        )

        const data = await response.json()
        console.log('Foursquare response:', data)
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