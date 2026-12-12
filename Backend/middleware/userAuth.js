export function validateUser(req, res, next) {

    console.log("Request Session ID:", req.sessionID);
    console.log("Session User:", req.session?.user);
    console.log("Cookie received:", Boolean(req.headers.cookie));

    const user = req.session?.user?._id;

    if (!user) {
        return res.status(401).json({
            message: "Please login first"
        });
    }
    console.log("Validate user executed")
    console.log("User ID : ", req.session?.user?._id)
    next();
}

export default validateUser;