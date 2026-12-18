import express from "express"
import login from "./controllers/login.js"
import signup from "./controllers/signup.js"
import { connectDB } from "./db_connect.js"
import router from "./routes/cartRoutes.js"
import session from "express-session";
import cors from "cors"
import { getCurrentUser } from "./controllers/getCurrentUser.js"
import { loginLimiter } from "./controllers/rateLimiting.js"
import { logout } from "./controllers/logout.js"
import productsRouter from "./routes/productRoutes.js"
import redisClient from "./config/redis.js"
import adminRoute from "./routes/adminRoutes.js"
import wishlistRouter from "./routes/wishlistRoutes.js"
import orderRouter from "./routes/orderRoutes.js"

const app = express()
const PORT = process.env.PORT


const connection = async()=>{

    try{
    await redisClient.connect()
    console.log("Redis connection created successfully")
    }
    catch(error){
        console.log("Redis connection failed ", error)
    }
} 

await connection()

app.use(cors({
    origin:process.env.CLIENT_URL,
    credentials:true
}))

app.use(express.json())


app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite:"lax",
        maxAge: 1000 * 60 * 60 * 24
    }
}));

export async function server(){

    await connectDB()

app.post("/login",loginLimiter,login)
app.post("/signup",signup)
app.post("/logout",logout) 
app.get("/auth/me",getCurrentUser)
app.use("/cart",router)
app.use("/products",productsRouter)
app.use("/admin",adminRoute)
app.use("/wishlist",wishlistRouter)
app.use("/order",orderRouter)


app.listen(PORT,()=>{
    console.log(`Server is running at port ${PORT}`)
    console.log("Process ID: ", process.pid)
})
}
server()

