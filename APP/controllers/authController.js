const {
  signupSchema,
  signinSchema,
  acceptCodeSchema,
  updatePasswordSchema,
  acceptPasswordCodeSchema
} = require("../middlewares/validators");
const userModel = require("../models/userModel");
const bcrypt = require("bcrypt");
const dotenv = require("dotenv");
const { doHashed, hmacProcess ,doHashValidation } = require("../utils/hashing");
const jwt = require("jsonwebtoken");
const transport = require("../middlewares/sendMail");
dotenv.config();
exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const { error, value } = signupSchema.validate({ name, email, password });
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }
    //check user is present or not

    const existingUser = await userModel.findOne({
      email,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "user already exist",
      });
    }
    //hashed the password using bcrypt
    const hashedpassword = await doHashed(password, 10);

    const newUser = await userModel.create({
      email,
      password: hashedpassword,
      name,
    });

    newUser.password = undefined;
    return res.status(201).json({
      success: true,
      message: "user created successfully ",
      user: newUser,
    });
  } catch (error) {
    res.status(500).json({
      msg: "Something went wrong while creating a user",
      error: error,
    });
  }
};

exports.signin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const { error, value } = signinSchema.validate({ email, password });

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message,
      });
    }
    //now check whether email/user is present or not
    const existingUser = await userModel.findOne({ email }).select("+password");
    if (!existingUser) {
      return res.status(401).json({
        success: false,
        message: "user email is invalid",
      });
    }
    //verify password
    const isValid = await bcrypt.compare(password, existingUser.password);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: "user credentials are  invalid",
      });
    }

    //user exist then create a token and bind in cookie
    const token = await jwt.sign(
      {
        userId: existingUser._id,
        verified: existingUser.verified,
        email: existingUser.email,
      },
      "secret-key",
      { expiresIn: "1m" }
    );
    //now create a cookie

    res
      .cookie("Authorization", "Bearer " + token, {
        expires: new Date(Date.now() +  1 * 60 * 1000),
      })
      .json({
        success: true,
        token,
        message: "user logged In ",
      });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
      error,
    });
  }
};

exports.signout = async (req, res) => {
  try {
    res.clearCookie("Authorization");
    return res.status(200).json({
      success: true,
      message: "Logout successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error,
    });
  }
};

exports.sendVerificationCode = async (req, res) => {
  const { email } = req.body;
  try {
    const existingUser = await userModel.findOne({ email });
    if (!existingUser) {
      return res.status(401).json({
        success: false,
        message: "user does not exist",
      });
    }

    if (existingUser.verified) {
      return res.status(400).json({
        success: false,
        message: "user already verified",
      });
    }
    //otp generator{you can create an utils fn which genrate this}
    const codeValue = Math.floor(Math.random() * 1000000).toString();
    //now send the mail , create a function which can do this

    let info = await transport.sendMail({
      from: "rc18.offiycial@gmail.com",
      to: existingUser.email,
      subject: "Verification Code",
      html: ` <div style="max-width: 500px; margin: auto; background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 0 10px rgba(0,0,0,0.1);">
    <h2 style="color: #333;">Hello,</h2>
    <p style="font-size: 16px;">Your one-time password (OTP) is:</p>
    <h1 style="text-align: center; background: #007BFF; color: #fff; padding: 15px; border-radius: 5px;">${codeValue}</h1>
    <p style="font-size: 14px; color: #555;">This code is valid for 5 minutes. Do not share it with anyone.</p>
    <p style="margin-top: 30px; font-size: 12px; color: #888;">If you didn’t request this code, please ignore this email.</p>
  </div>`,
    });
    if (info.accepted[0] === existingUser.email) {
      const hmacCode = await hmacProcess(codeValue, "hmacSecretkey");
      //i need to add the hmac code and the verification time

      existingUser.verificationCodeValidation = Date.now();

      existingUser.verificationCode = hmacCode;
      //  console.log(existingUser.verificationCode , existingUser.verificationCodeValidation)
      await existingUser.save();

      return res.status(200).json({
        success: true,
        msg: "code send successfully",
      });
    }
    return res.status(400).json({
      success: false,
      msg: "Code sent failed",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error,
    });
  }
};

//now i need to validate the code , take the code from frontend/client and validate it using same crypto library and if valid then mark verified as true

exports.verifyVerificationCode = async (req, res) => {
  const { email, providedCode } = req.body;
  try {
    //schema validation
    const { error, value } = acceptCodeSchema.validate({ email, providedCode });

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message,
      });
    }

    //first check email is present or not
    const existingUser = await userModel
      .findOne({ email })
      .select("+verificationCode +verificationCodeValidation");

    if (!existingUser) {
      return res.status(401).json({
        success: false,
        message: "user does not exist",
      });
    }

    if (existingUser.verified) {
      return res.status(400).json({
        success: false,
        message: "user already verified",
      });
    }
    if (
      !existingUser.verificationCode ||
      !existingUser.verificationCodeValidation
    ) {
      return res.status(400).json({
        success: false,
        message: "Something is wrong with the code",
      });
    }
    if (Date.now() - existingUser.verificationCodeValidation > 5 * 60 * 1000) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new code",
      });
    }
    //verify the code
    const hmacCode = await hmacProcess(providedCode, "hmacSecretkey");

    if (hmacCode !== existingUser.verificationCode) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new code",
      });
    }
    existingUser.verified = true;
    existingUser.verificationCode = undefined;
    existingUser.verificationCodeValidation = undefined;
    await existingUser.save();

    return res.status(200).json({
      success: true,
      message: "User verified Successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error,
    });
  }
};

//change the password this is applicable only when you have valid token and then after extract the email from token and compare with body email both are not same then reject the request and if same then find the email from db if present then get passowrd and then take new pswd from body hashed it and then update into the table

exports.changePassword=async(req, res)=>{
  try { 
    const user=req.user;

  const{email , newPassword , oldPassword }=req.body;
//  console.log(req.body)
  //validate this using joi
  const{error , value}=updatePasswordSchema.validate({email , newPassword , oldPassword})
  
     if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

  

  //now compare with token email and this email both are same or not
  if(user.email!=email){
      return res.status(401).json({
         success: false,
        message: "Invalid token for this email"
      })
  }
    

  //now it has verified that both email are same so we need to find the email is present or not 

  const existingUser= await userModel.findOne({email}).select("+password")
  
 if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "user does not exist",
      });
    }
     const isPasswordCorrect=await doHashValidation(oldPassword , existingUser.password)
   if(!isPasswordCorrect){
    return res.status(401).json({
        success: false,
        message: "old password is Incorrect",
      });
   }
    if(oldPassword==newPassword){
       return res.status(400).json({
        success: false,
        message: "new  password is same as oldpassword",
      });
    }


  //it exist
  //hash password and then modified in db also
  const hashedPassword=await bcrypt.hash(newPassword , 10);
  existingUser.password=hashedPassword;
  await existingUser.save()  
  return res.status(200).json({
    success:true,
    message:"Password Updated Successfully"
  })

} catch (error) {
    return res.status(500).json({
      message:"Something went wrong",
      error
    })
  }


}

//forgot password fucntion -- we have two approach 1) using OTP , 2) using reset link
exports.resetPassword=async(req, res)=>{
  try {
    const {email}=req.body;
    if(!email){
    return  res.status(400).json({
        success:false,
        message:"Email is not present"
      })
    }
   const existingUser=await userModel.findOne({email})
   if(!existingUser){
    return res.status(404).json({
      success:false,
      message:"User not found"
    })
   }

   //now generate an otp and then send through email , and then hmac this otp and store in db 
   const otpValue=Math.floor(1000000+Math.random()*1000000).toString()
   
       let info = await transport.sendMail({
      from: "rc18.offiycial@gmail.com",
      to: existingUser.email,
      subject: "Verification Code",
      html: ` <div style="max-width: 500px; margin: auto; background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 0 10px rgba(0,0,0,0.1);">
    <h2 style="color: #333;">Hello,</h2>
    <p style="font-size: 16px;">Your one-time password (OTP) is:</p>
    <h1 style="text-align: center; background: #007BFF; color: #fff; padding: 15px; border-radius: 5px;">${otpValue}</h1>
    <p style="font-size: 14px; color: #555;">This code is valid for 5 minutes. Do not share it with anyone.</p>
    <p style="margin-top: 30px; font-size: 12px; color: #888;">If you didn’t request this code, please ignore this email.</p>
  </div>`,
    });
    if (info.accepted[0] === existingUser.email) {
      const hmacCode = await hmacProcess(otpValue, "hmacSecretkey");
      //i need to add the hmac code and the verification time

      existingUser.forgotPasswordCodeValidation = Date.now();

      existingUser.forgotPasswordCode = hmacCode;
      //  console.log(existingUser.verificationCode , existingUser.verificationCodeValidation)
      await existingUser.save();

      return res.status(200).json({
        success: true,
        msg: "code send successfully",
      });
    }
    return res.status(400).json({
      success: false,
      msg: "Code sent failed",
    });




  } catch (error) {
       return res.status(500).json({
        success:false,
        error
       })
  }
  

}


//now verify code and  email if all are correct then update the password

exports.verifyPasswordVerificationCode=async(req , res)=>{
  try {
    const{otp , email , newPassword}=req.body
 
    //validate this body
    const{error , value}=acceptPasswordCodeSchema.validate({email , otp,newPassword})
   
    if(error){
      return res.status(400).json({
        success:false , 
       message: error.details[0].message,
      })
    }
    //  now check this email exist in db?
        const existingUser = await userModel
      .findOne({ email })
      .select("+forgotPasswordCode +forgotPasswordCodeValidation +password");
      if(!existingUser){
        return res.status(404).json({
          success:false,
          message:"User does not exist"
        })
      }
      const isSamePassword = await bcrypt.compare(newPassword, existingUser.password);
if (isSamePassword) {
  return res.status(400).json({
    success: false,
    message: "New password cannot be the same as the old password"
  });
}

      // now check opt expiry time
       if (Date.now() - existingUser.forgotPasswordCodeValidation > 5 * 60 * 1000) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new code",
      });
    }
    //verify the code
    const hmacCode = await hmacProcess(otp, "hmacSecretkey");
    
    if (hmacCode !== existingUser.forgotPasswordCode) {
      return res.status(400).json({
        success: false,
        message: "OTP is incorrect. Please request a new code",
      });
    }
    //now hashed the new password and save it 
    const newHashedPassword=await doHashed(newPassword , 10);
    existingUser.password=newHashedPassword
    existingUser.forgotPasswordCode = undefined;
    existingUser.forgotPasswordCodeValidation = undefined;
    await existingUser.save();

    return res.status(200).json({
      success: true,
      message: "Password has been changed Successfully",
    });


  } catch (error) {
    return res.status(500).json({
      success:false,
      error
    })
  }
}