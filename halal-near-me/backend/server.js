import app from './app.js'

// this port is for my laptop to run as app.js is for both lambda and my laptop:
const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})