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

const app = express()
const PORT = process.env.PORT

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



app.listen(PORT,()=>{
    console.log(`Server is running at port ${PORT}`)
})
}
server()

