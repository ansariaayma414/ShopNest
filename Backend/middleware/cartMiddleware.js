export function validateUser(req, res, next) {

    // console.log("Request Session ID:", req.sessionID);
    // console.log("Session User:", req.session?.user);
    // console.log("Cookie received:", Boolean(req.headers.cookie));

    const user = req.session?.user?._id;

    if (!user) {
        return res.status(401).json({
            message: "Please login first"
        });
    }

    next();
}

export default validateUser;