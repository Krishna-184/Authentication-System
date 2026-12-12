import mongoose from "mongoose";
import bcrypt from "bcrypt"
const authSchema = new mongoose.Schema({
    name:{
        type:String,
        required:[true,"Name is required"],
        trim:true
    },
    email:{
        type:String,
        required:[true,"Email is required"],
        trim:true,
        unique:true,
        lowercase:true
    },
    password:{
        type:String,
        required:[true,"Password is required"],
        select:false,
        minlength:[8,"password contain atleast 8 characters "]
    }
},
{timestamps:true}
)

authSchema.pre("save",async function(){
    
    if (!this.isModified('password')) return

    this.password = await bcrypt.hash(this.password,12)

})



const UserModel = mongoose.model('User',authSchema)

export default UserModel