
export function logout(req,res){

    const userId = req.session?.user?._id

    if(!userId){
      return res.status(401).json({
            message:"You are not an authenticate user to logout"
        })
    }

    req.session.destroy((error)=>{
        if(error){
            res.status(401).json({
                message:"Unable to logout"
            })
        }
    })

    res.clearCookie("connect.sid",{
        httpOnly:true,
        secure:false,
        sameSite:"lax",
        path:"/"
    })

    return res.status(201).json({
        message:"Logout successfully"
    })
}