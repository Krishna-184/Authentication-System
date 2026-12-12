import UserModel from "../model/user.model.js";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

export const registerController = async (req, res) => {
    try {

        console.log(req.body);
        
        const { name, email, password } = req.body;

        // 1. Required fields validation
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // 2. Type validation
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid input format"
            });
        }

        // 3. Normalize inputs
        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedName) {
            return res.status(400).json({
                success: false,
                message: "Name cannot be empty"
            });
        }

        // 4. Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email"
            });
        }

        // 5. Password validation
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        // 6. Check existing user
        const existingUser = await UserModel.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists with this email"
            });
        }

        // 7. Create user
        const newUser = await UserModel.create({
            name: normalizedName,
            email: normalizedEmail,
            password
        });

        // 8. Send response
        return res.status(201).json({
            success: true,
            message: "User created successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email
            }
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        console.error("Registration Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const loginController = async (req,res) => {

    try {

        const {email,password} = req.body ?? {}

        if (
            typeof email !== "string" ||
            typeof password !== "string"
        ){
            return res.status(400).json({
                success:false,
                message:'Email and password are required'
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        if (!normalizedEmail || !password.trim()){
            return res.status(400).json({
                success:false,
                message:'Emial and Password are required'
            })
        }

        const user = await UserModel.findOne({email:normalizedEmail}).select("+password")

        if (!user){
            return res.status(400).json({
                success:false,
                message:"Invalid Email or Password"
            })
        }

        const isPasswordCorrect = await bcrypt.compare(password,user.password)

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }
        
        const jwtSecret = process.env.JWT_ACCESS_SECRET


        const accessToken = jwt.sign({id:user._id},jwtSecret,{expiresIn:"15m"})


        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
            accessToken:accessToken
    });
        
    } catch (error) {
        console.error("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }

}