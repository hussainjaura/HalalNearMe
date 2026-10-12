import serverless from 'serverless-http'
import app from './app.js'

// AWS Lambda calls this handler function for every request:
export const handler = serverless(app)