const joi=require("joi")


exports.signupSchema=joi.object({
    name:joi.string().required(),
    email:joi.string().required().email({
        tlds:{allow:['com' , 'net']}
    }),
    password:joi.string().required().min(6)
})
exports.signinSchema=joi.object({
    email:joi.string().required().email({
        tlds:{allow:['com' , 'net']}
    }),
    password:joi.string().required().min(6)
}) 
exports.acceptCodeSchema=joi.object({
    email:joi.string().required().email({
        tlds:{
            allow:["com" , "net"]
        }
    }),
    providedCode:joi.string().required()
})
exports.updatePasswordSchema=joi.object({
    email:joi.string().required().email({
        tlds:{allow:['com' , 'net']}
    }),
    newPassword:joi.string().required().min(6),
    oldPassword:joi.string().required().min(6)
})

exports.acceptPasswordCodeSchema=joi.object({
    email:joi.string().required().email({
        tlds:{
            allow:["com" , "net"]
        }
    }),
    otp:joi.string().required(),
      newPassword:joi.string().required().min(6),
})