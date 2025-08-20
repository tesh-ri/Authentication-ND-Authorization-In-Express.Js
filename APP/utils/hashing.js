const { hash, compare } = require("bcrypt")
const {createHmac}=require("crypto")

exports.doHashed=async (value , salt)=>{
    const hashedPassword=await hash(value , salt);
    return hashedPassword;
}
exports.doHashValidation=async(pswd  , hashedPassword)=>{
       const result=compare(pswd , hashedPassword);
       return result;
}
//nowfor opt create a digital signature using hmac---from cryoto library
exports.hmacProcess=async(codevalue , secretkey)=>{
    const hmcaCode= createHmac('sha256' , secretkey).update(codevalue).digest('hex')
    return hmcaCode;
}