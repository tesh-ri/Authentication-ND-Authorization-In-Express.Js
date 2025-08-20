const mongoose=require("mongoose")
const { timestamp } = require("rxjs")
const userSchema=mongoose.Schema({
    name:{
        type:String,
        required:[true ,"name is required" ],
        trim:true
    },
    email:{
        type:String,
        required:[true , "email is required"],
        trim:true,
        unique:[true , "Email must be unique"],
        lowercase:true
    },
    password:{
        type:String ,
        required:[true , "Password is required"],
        trim:true , 
        select:false, //if you are geting the data of user by default password section will not come in data
        minLength:[6 , "Password length must be min 6"]

    },
    verified:{
        type:Boolean,
        default:false,

    },
     verificationCode:{
        type:String,
        select:false,
        
    },
     verificationCodeValidation:{
        type:Number,
        select:false,
        
    },
    forgotPasswordCode:{
        type:String , 
        select:false
    },
    forgotPasswordCodeValidation:{
        type:Number , 
        select:false
    }
} , {timestamps:true})

module.exports=mongoose.model("User" , userSchema)