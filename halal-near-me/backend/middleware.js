import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

// this is a middleware with next()
// checks if token is valid or not and then if the token is valid then pass 
// then pass to the actual route handler:
const authMiddleware = (req,res,next) => {
    // to get the token from the req headers:
    // the split would split Bearer and the actual token
    // and [1] would get the token rather than the "Bearer" which is [0]
    const token = req.headers.authorization?.split(' ')[1]

    console.log('JSON TOKEN FOR DEVELOPMENT PURPOSES ONLY:', token)

    if(!token){
        return res.status(401).json({ error: 'No token provided' })
    }

    try {
        // verify THE token:
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        // attach the user info to request:
        // now any route after this middleware will be able to access req.user
        req.user = decoded


        next()

    } catch(err) {
        return res.status(401).json({ error: 'Invalid token!' })
    }



}

export default authMiddleware;