
const express=require("express")
const dotenv=require('dotenv')
const mongoose=require("mongoose")
const helmet=require("helmet")
const cors=require("cors")
const cookie_parser=require("cookie-parser")
const authRouter=require("./APP/routers/auth.router")
const app=express()
app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(cookie_parser())
app.use(helmet())
app.use(cors())
app.use("/api/auth" , authRouter)

dotenv.config();

mongoose.connect(process.env.MONGODB_URI).then(()=>{
    console.log("db connected ")
}).catch(err=>console.log(err))

const port=process.env.PORT||3000

app.listen(port ,()=>{
    console.log(`app is running at port no ${port}`)
} )