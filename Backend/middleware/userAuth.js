export function validateUser(req, res, next) {



    const user = req.session?.user?._id;

    if (!user) {
        return res.status(401).json({
            message: "Please login first"
        });
    }
    next();
}

export default validateUser;