import mongoose from "mongoose"

export async function connectDB(){

    await mongoose.connect(process.env.CONNECT_DB)
    console.log("Database connected")
}

export default connectDB;