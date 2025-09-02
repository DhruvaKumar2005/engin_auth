import userModel from "../models/userModel.js"
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import transporter from "../config/nodemailer.js";

const createToken=(userId)=>{
    return jwt.sign({id:userId},process.env.JWT_SECRET,{expiresIn:"7d"});
}
export const register=async(req,res)=>{

    const {name,email,password}=req.body

if(!name || !email || !password){
    return res.json({success:false,message:"Missing Details"})
}

try {
    const existingUser=await userModel.findOne({email})
    
    if(existingUser){
        return res.json({success:false,message:"User already exists"})
    }
    
    const hashedPassword=await bcrypt.hash(password,10)
    
    const user=await userModel.create({name,email,password:hashedPassword})

    const token=createToken(user._id)

    res.cookie('token',token,{
        httpOnly:true,
        secure:process.env.NODE_ENV==='production',
        sameSite:process.env.NODE_ENV==='production'?'none':'strict',
        maxAge:7*24*60*60*1000
    })

    //Sending welcome email
    const mailOptions={
        from:process.env.SENDER_EMAIL,
        to:email,
        subject:'Welcome to Amazon',
        text:`Welcome to amazon website. Your account has been created with email id: ${email}`
    }
    await transporter.sendMail(mailOptions)
    return res.json({success:true})

} catch (error) {  
    res.json({success:false,message:error.message})
}
}

export const login= async (req,res)=>{

   const {email,password}=req.body;

   if(!email || !password){

    return res.json({success:false,message:"Email and password are required"})
  
}
   try {

    const user=await userModel.findOne({email})

    if(!user){
        return res.json({success:false,message:"Invalid email"})
    }

    const isMatch=await bcrypt.compare(password,user.password)
    
    if(!isMatch){
        return res.json({success:false,message:"invalid password"})

    }

    const token = createToken(user._id)
    
    res.cookie('token',token,{
        httpOnly:true,
        secure:process.env.NODE_ENV==='production',
        sameSite:process.env.NODE_ENV==='production'?'none':'strict',
        maxAge:7*24*60*60*1000
    })

    return res.json({success:true})

} catch (error) {
    return res.json({success:false,message:error.message})
   }
}

export const logout =async(req,res)=>{
    try {
        res.clearCookie("token",{
            httpOnly:true,
            secure:process.env.NODE_ENV === 'production',
            sameSite:process.env.NODE_ENV === 'production'?
            'none':'strict',
        })
        return res.json({success:true,message:"Logged Out"})
    } catch (error) {
         return res.json({success:false,message:error.message})
    }
    
}
//Send Verification OTP to User's Email
export const sendVerifyOtp=async (req,res)=>{
    try {
        const userId = req.userId;
        const user = await userModel.findById(userId)
        if(user.isAccountVerified){
            return res.json({success:false,message:"Account Already verified"})
        }
     const otp =String(Math.floor(100000 + Math.random() *900000))
     user.verifyOtp=otp
     user.verifyOtpExpireAt=Date.now()+24*60*60*1000

     await user.save()

     const mailOption = {
        from:process.env.SENDER_EMAIL,
        to:user.email,
        subject:'Account Verification OTP',
        text:`Your OTP is ${otp}.Verify your account using this OTP`
     }
     await transporter.sendMail(mailOption)
     res.json({success:true,message:"Verification OTP sent on Email"})
    } catch (error) {
        res.json({success:false,message:error.message})
    }
}
//Verify the Email using OTP
export const verifyEmail= async (req,res)=>{
    const {otp} = req.body;
    const userId=req.userId

    if(!userId || !otp){
        return res.json({success:false,message:"Missing Details"})
    }

    try {
        const user=await userModel.findById(userId)

        if(!user){
            return res.json({success:false,message:'User not found'})
        }

        if(user.verifyOtp==='' || user.verifyOtp !== otp){
            return res.json({success:false,message:"Invalid OTP"})
        }

        if(user.verifyOtpExpireAt < Date.now()){
            return res.json({success:false,message:"OTP Expired"})
        }
        user.isAccountVerified=true
        user.verifyOtp=""
        user.verifyOtpExpireAt=0
        await user.save()
        return res.json({success:true,message:"Email verified successfully"})
    } catch (error) {
        return res.json({success:false,message:error.message})
    }
}
//Check if the user is authenticated
export const isAuthenticated=(req,res,next)=>{
try {
    return res.json({success:true})
} catch (error) {
    return res.json({success:false,message:error.message})
}
}

//Send Password reset OTP
export const sendResetOtp=async (req,res)=>{
    const {email}=req.body;

    if(!email){
        return res.json({success:false,message:"Email is required"})
    }

    try {
        const user=await userModel.findOne({email})
        if(!user){
            return res.json({success:false,message:'User not found'})
        }
             const otp =String(Math.floor(100000 + Math.random() *900000))
     user.resetOtp=otp
     user.resetOtpExpireAt=Date.now()+15*60*1000
     await user.save()

     const mailOption = {
        from:process.env.SENDER_EMAIL,
        to:user.email,
        subject:'Password Reset OTP',
        text:`Your OTP for resetting your password is ${otp}.Use this OTP to proceed with resetting your password`
     }
     await transporter.sendMail(mailOption)
     return res.json({success:true,message:"OTP sent to your email"})
    } catch (error) {
        return res.json({success:false,message:error.message})
    }
}

//Reset user password
export const resetPassword = async (req,res)=>{
    const {email,otp,newpassword}=req.body

    if(!email || !otp || !newpassword){
        return res.json({success:false,message:"Email,OTP, and new password are required"})
    }
    try {
        const user = await userModel.findOne({email})
        if(!user){
            return res.json({success:false,message:"User not found"})
        }
        if(user.resetOtp === ""|| user.resetOtp !== otp){
            return res.json({success:false,message:"Invalid OTP"})
        }
        if(user.resetOtpExpireAt<Date.now()){
            return res.json({success:false,message:"OTP Expired"})
        }

        const hashedPassword=await bcrypt.hash(newpassword,10)

        user.password=hashedPassword
        user.resetOtp=""
        user.resetOtpExpireAt=0

        await user.save()
        res.json({success:true,message:"Password has been reset successfully"})

    } catch (error) {
        return res.json({success:false,message:error.message})
    }
}