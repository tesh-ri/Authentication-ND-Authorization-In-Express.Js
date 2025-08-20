const express=require("express");
const { signup, signin, signout, sendVerificationCode, verifyVerificationCode, changePassword, resetPassword, verifyPasswordVerificationCode } = require("../controllers/authController");
const { identifier } = require("../middlewares/identification");
const authRouter=express.Router();



authRouter.post("/signup" ,signup)
authRouter.post("/signin",signin)
authRouter.get("/signout", identifier,signout)//middleware is required
authRouter.patch("/verificationcode",identifier, sendVerificationCode)//middleware is required
authRouter.patch("/verify-verification-code" ,identifier, verifyVerificationCode)//middleware is required
authRouter.get("/dummy" , identifier , (req, res)=>{
    res.send("all okh")
})
authRouter.patch("/change-password" , identifier , changePassword)
authRouter.patch("/password-verification-code" , resetPassword)
authRouter.patch("/verify-reset-password-verification-code" ,verifyPasswordVerificationCode)//middleware is required

module.exports=authRouter