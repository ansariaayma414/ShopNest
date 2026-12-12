import bcrypt from "bcrypt"
import Users from "../models/users.js";

export async function signup(req, res, next) {
  const { name, email, password, phoneNumber } = req.body;

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    typeof phoneNumber !== "string"
  ) {
    return res.status(400).json({
        message:"Please enter valid credentials"
    })
  }

  if(
    !name.trim()||
    !email.trim()||
    password.length < 8||
    !/^\d{10}$/.test(phoneNumber.trim())){
      return res.status(400).json({
        message:"Please enter a valid credentials"
      })
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        message: "Enter a valid email address"
      });
    }

  try{

    await Users.create({
        name:name.trim(),
        email:email.trim().toLowerCase(),
        password,
        phoneNumber:phoneNumber.trim(),
        role:"customer"
  })

  return res.status(201).json({
    message:"Account created successfully"
  })
  }

  catch(error){

    if(error.code === 11000){
        return res.status(409).json({
            message:"This email is already registered"
        })
    }

    return next(error)
  }
}

export default signup;