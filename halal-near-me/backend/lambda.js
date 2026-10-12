import serverless from 'serverless-http'
import app from './app.js'

// AWS Lambda calls this handler function for every request:
export const handler = serverless(app)

// to rebuild the zip if backend is changed for lambda:
// Remove-Item function.zip
// tar -a -cf function.zip app.js lambda.js db.js auth.js saved.js middleware.js package.json node_modules