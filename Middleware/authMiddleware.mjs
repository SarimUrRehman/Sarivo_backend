import jwt from "jsonwebtoken";
const JWT_SECRET = process.env.JWT_SECRET || "your_secret_key";
export const authMiddleware = async (req , res , next)=>{
    const Token = req.headers["authorization"]?.split(" ")[1];

    if (!Token){
        return res.status(401).json({ message: "Access denied. No token provided." });
    }

    try {
        const decoded = jwt.verify(Token , JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(403).json({message:"Invalid token"})
    }
}