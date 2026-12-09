const usermodel = require("../models/user.model")
const jwt = require("jsonwebtoken")




async function authMiddleware(req,res,next){
    const token = req.cookies.token|| req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({message:"Unauthorized"})
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = await usermodel.findById(decoded.userId)
        next()
    } catch (error) {
        return res.status(401).json({message:"Invalid token"})
    }
}

module.exports = authMiddleware