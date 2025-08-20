const nodemailer=require("nodemailer")

const transport=nodemailer.createTransport({
    service:"gmail",
    auth:{
        user:"yourmail@gmail.com",
        pass:"gbtk-s---d-pkf--tntw---xgjfs"
    }
})
module.exports=transport