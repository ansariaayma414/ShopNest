import mongoose from "mongoose"
import bcrypt from "bcrypt"

const usersSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        trim:true
    },
    password:{
        type:String,
        required:true,
        trim:true
    },
    phoneNumber:{
        type:String,
        required:true,
        unique:true
    },
    role:{
        type:String,
        enum:["customer","admin"],
        default:"customer"

    }   
})

usersSchema.pre("save",async function(){
    
    if(!this.isModified("password")){
        return;
    }
    
    this.password = await bcrypt.hash(this.password,12)
})

const Users = mongoose.model("Users",usersSchema)
console.log("Model created")


export default Users;