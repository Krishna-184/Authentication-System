import express from "express"
import cors from 'cors'
import cookieParser from "cookie-parser"
import router from "../routes/auth.route.js"

const app = express()

app.use(cors({
    origin:process.env.CLIENT_URL,
    credential:true
}))

app.use(express.json())
app.use(cookieParser())
app.use('/api/auth',router)

app.get('/',(req,res)=>{
    res.status(200).json({
        success:true,
        message:"Authentication server is running"
    })
})




export default app