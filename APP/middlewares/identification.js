const jwt = require("jsonwebtoken")


exports.identifier=async(req, res, next)=>{
    let token;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

   
    if (!token && req.cookies?.Authorization) {
      token = req.cookies.Authorization.replace("Bearer ", ""); 
    }

   
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }
    try {
        const decoded=jwt.verify(token , "secret-key");
       
        req.user=decoded
        
     next()
    } catch (error) {
        return res.status(500).json({
            error,
            message:"something went wrong-in Middleware"
        })
    }

}