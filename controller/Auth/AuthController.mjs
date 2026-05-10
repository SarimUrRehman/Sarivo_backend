// controllers/authController.mjs
import User from '../../model/Users/users.mjs';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import crypto from "crypto";
import nodemailer from "nodemailer"; 

import dotenv from "dotenv";
dotenv.config();



const JWT_SECRET = process.env.JWT_SECRET;

const client = new OAuth2Client("781828453952-qh4k9obfoe8ban3b7vtjk7uk9f59bcln.apps.googleusercontent.com");


export const SignUp = async (req, res) => {
  try {
    const { username, email, password, confirmedPassword ,  role  } = req.body;
    
    if (!email || !password || !confirmedPassword) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    if (password !== confirmedPassword) {
  return res.status(400).json({ message: "Passwords do not match" });
}

    // Check if user already exists
    const existUser = await User.findOne({ email });
    if (existUser) {
      return res.status(409).json({ error: "User already exists" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(password, salt);

    // Create user with Mongoose
    const newUser = new User({
      username,
      email,
      password: hashPassword,
      role
    });

    const savedUser = await newUser.save();

    // Generate token
    const token = jwt.sign(
      { id: savedUser._id, role: savedUser.role }, 
      JWT_SECRET, 
      { expiresIn: "1h" }
    );

    res.status(201).json({
      message: "User signed up successfully",
      token,
      user: { 
        id: savedUser._id, 
        username: savedUser.username, 
        email: savedUser.email, 
        role: savedUser.role 
      }
    });

  } catch (error) {
    console.error("SignUp Error:", error);
    
    // Mongoose validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(422).json({ errors });
    }
    
    // Duplicate email error
    if (error.code === 11000) {
      return res.status(409).json({ error: "Email already exists" });
    }
    
    res.status(500).json({ error: "Internal server error" });
  }
};


export const SignIn = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check role if provided
    if (role && user.role !== role) {
      return res.status(403).json({ error: "Access denied for this role" });
    }

    // Check password
   const isMatched = await bcrypt.compare(password, user.password);
if (!isMatched) {
  return res.status(401).json({ error: "Invalid password" });
}


    // Generate token
    const token = jwt.sign(
      { id: user._id, role: user.role }, 
      JWT_SECRET, 
      { expiresIn: "1h" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: { 
        id: user._id, 
        username: user.username, 
        email: user.email, 
        role: user.role 
      }
    });

  } catch (error) {
    console.error("SignIn Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};


export const GoogleLogin = async (req, res) => {
  try {
    const { token } = req.body;
    console.log(token);

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: "781828453952-qh4k9obfoe8ban3b7vtjk7uk9f59bcln.apps.googleusercontent.com",
    });

    const payload = ticket.getPayload();
    const { email, name, sub: googleId } = payload;

    // Find or create user
    let user = await User.findOne({ email });

    if (!user) {
      user = new User({
        username: name,
        email,
        googleId,
        role: "buyer",
        // No password for Google users
      });
      await user.save();
    } else if (!user.googleId) {
      // Link Google account to existing user
      user.googleId = googleId;
      await user.save();
    }

    // Generate token
    const myToken = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET, 
      { expiresIn: "1h" }
    );

    res.status(200).json({
      message: "Google login successful",
      token: myToken,
      user: { 
        id: user._id, 
        username: user.username, 
        email: user.email, 
        role: user.role 
      }
    });

    console.log(res)

  } catch (error) {
    console.error("Google Login Error:", error);
    res.status(401).json({ message: "Invalid Google token" });
  }
};


export const ForgotPassword =  async (req ,res)=>{
  try {
    const {email} = req.body;
    console.log("REQ BODY EMAIL:", req.body.email);


    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "User not found with this email" });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashToken = crypto.createHash("sha256").update(resetToken).digest('hex');

    user.resetPasswordToken = hashToken;
   user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
   await user.save({validateBeforeSave: false});

   // Create reset link (frontend URL where user will reset password)
    const resetUrl = `http://localhost:5173/auth/reset-password/${resetToken}`;

    const transporter = nodemailer.createTransport({
      service:"gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },

    })

    const info = await transporter.sendMail({
       from: '"Support" <support@yourapp.com>',
      to: user.email,
      subject: "Password Reset Request",
      html: `<p>You requested a password reset.</p>
             <p>Click here to reset: <a href="${resetUrl}">${resetUrl}</a></p>
             <p>This link will expire in 15 minutes.</p>`,
    })
     console.log("EMAIL SEND RESULT:", info);
    res.status(200).json({message:"Password reset email sent successfully"});
  } catch (error) {
    console.error(error);
    res.status(500).json({error:"Internal server error"});
  }
}


export const ResetPassaword = async (req , res)=>{
  try {
    const {token} = req.params;
    const {newPassword} = req.body;

    if(!newPassword){
      return res.status(400).json({ error: "Missing required field" });
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d|.*\W).{8,}$/;
if (!passwordRegex.test(newPassword)) {
  return res.status(400).json({ error: "Password must be at least 8 characters long, include uppercase, lowercase, and a number or special character" });
}

    const hashToken = crypto.createHash("sha256").update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken : hashToken,
      resetPasswordExpires :  { $gt: Date.now() },

    })

    if(!user){
      return res.status(404).json({error:"User not found"})
    }
     const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
     user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.status(200).json({ message: "Password reset successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({error:"Internal server error"});
  }
}

