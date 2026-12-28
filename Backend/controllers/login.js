import Users from "../models/users.js";
import bcrypt from "bcrypt";

export async function login(req, res, next) {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return res.status(400).json({
      message: "Please enter a valid email and password",
    });
  }

  try {
    const user = await Users.findOne({ email: email.trim().toLowerCase() });

    const passwordMatches = user
      ? await bcrypt.compare(password, user.password)
      : false;

    if (!user || !passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    req.session.regenerate((error) => {
      if (error) return next(error);

      req.session.user = {
        _id: user._id,
        role:user.role
      };

      console.log("Session ID:", req.sessionID);
      console.log("Session:", req.session);

      req.session.save((error) => {
        if (error) return next(error);

        return res.status(200).json({
          message: "Login successful",
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role:user.role
          },
        });
      });
    });
  } catch (error) {
    return next(error);
  }
}

export default login;
