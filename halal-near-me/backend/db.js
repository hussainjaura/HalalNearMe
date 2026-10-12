import pg from 'pg'

const { Pool } = pg 

const pool = new Pool({
    // user: process.env.DB_USER,
    // host:process.env.DB_HOST, 
    // database:process.env.DB_NAME,
    // password:process.env.DB_PASS,
    // port:process.env.DB_PORT
    // one string that keeps all and SSL settings and this is coming from NEON:
    connectionString: process.env.NEON_DATABASE_URL,
    max: 1
})

// testing connection:
pool.connect((err,client,release) => {
    if(err){
        console.log('Database connection error:', err)
    } else {
        console.log('Database connected successfully')
        release()
    }
})

export default pool