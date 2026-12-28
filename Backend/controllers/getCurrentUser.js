import Users from "../models/users.js";

export async function getCurrentUser(req, res, next) {
  console.log("Cookie recieved : ", Boolean(req.headers.cookie))
  console.log("Session exists : ", Boolean(req.session))
  console.log("Session user : ", Boolean(req.session?.user))
  try {
    const userId = req.session?.user?._id;

    if (!userId) {
     return res.status(401).json({
        message: "User is not authenticate",
      });
    }

    const findUser = await Users.findById(userId).select("_id name email")

    if(!findUser){
        return res.status(404).json({
            message:"User not found"
        })
    }

    return res.status(200).json({
        findUser
    })
  } 
  catch (error) {
   return next(error);
  }
}
