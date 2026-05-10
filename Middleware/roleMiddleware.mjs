export const authorizedRole = (...authorizedRole)=>{
   return (req , res , next )=>{
    if(!authorizedRole.includes(req.user.role)){
        return res.status(403).json({message:"Access Denied"});
    }
    next();
   }
}

