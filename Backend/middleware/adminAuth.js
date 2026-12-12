import Users from "../models/users.js";

export async function validateAdmin(req, res, next) {
  try {
    const user = await Users.findById(req.session?.user?._id);

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    if (user.role === "admin") {
      return next();
    }

    return res.status(403).json({
      message: "Access denied, Admin privileges required",
    });
  } catch (error) {
    console.error("Admin validation error", error);
    return res.status(500).json({
      message: "Internal server problem",
    });
  }
}

export default validateAdmin;