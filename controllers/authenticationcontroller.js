import path from "path";
import bcrypt from "bcrypt";
import User from "../model/user.js";
import Student from "../model/student.js";
import Instructor from "../model/instructor.js";
import Admin from "../model/admin.js";
import { transporter } from "../config/mail.js";
import crypto from "crypto";

export async function getSignup(req, res) {
   try {
      res.render(path.join("authentication", "signup"));
   } catch (error) {
      console.log(error);
      res.status(500).send("Server Error");
   }
}

export async function postSignup(req, res) {
   try {
      const {
         fullName,
         email,
         password,
         confirmPassword,
         accountType,

         // Common
         phone,
         gender,
         nationality,

         // Student
         qualification,
         institution,
         fieldOfStudy,
         learningGoal,
         weeklyHours,

         // Instructor
         professionalTitle,
         companyName,
         experienceYears,
         instQualification,
         teachingDomain,
         teachLanguages,
         linkedinUrl,
         portfolioUrl,
         panNumber,
         bio,
         introVideoUrl
      } = req.body;

      // ===============================
      // Basic Validation
      // ===============================
      if (
         !fullName ||
         !email ||
         !password ||
         !confirmPassword ||
         !accountType
      ) {
         return res.status(400).send("All required fields are missing");
      }

      if (password !== confirmPassword) {
         return res.status(400).send("Passwords do not match");
      }

      const existingUser = await User.findOne({
         where: { email }
      });

      if (existingUser) {
         return res.status(400).send("User already exists");
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      let role;
      let status;

      if (accountType === "student") {
         role = "student";
         status = "approved";

         if (!qualification) {
            return res.status(400).send("Qualification is required");
         }
      }
      else if (accountType === "instructor") {
         role = "instructor";
         status = "pending";

         if (
            !professionalTitle ||
            !experienceYears ||
            !instQualification ||
            !linkedinUrl ||
            !panNumber ||
            !bio
         ) {
            return res
               .status(400)
               .send("Please fill all required instructor fields");
         }
      }
      else {
         return res.status(400).send("Invalid account type");
      }

      // ===============================
      // Create User
      // ===============================
      const user = await User.create({
         FullName: fullName,
         Email: email,
         PasswordHash: hashedPassword,

         Role: role,
         Status: status,

         Phone: phone,
         Gender: gender,
         Nationality: nationality
      });

      // ===============================
      // Redirect
      // ===============================
      if (role === "student") {
         await Student.create({
            UserID: user.UserID,
            Qualification: qualification,
            Institution: institution,
            FieldOfStudy: fieldOfStudy,
            LearningGoal: learningGoal,
            WeeklyHours: weeklyHours
         });
         return res.redirect("/auth/login");
      }
      if (role === "instructor") {

         await Instructor.create({
            UserID: user.UserID,

            ProfessionalTitle: professionalTitle,
            CompanyName: companyName,
            ExperienceYears: experienceYears,

            Qualification: instQualification,

            TeachingDomain: teachingDomain,
            TeachingLanguages: teachLanguages,

            LinkedInUrl: linkedinUrl,
            PortfolioUrl: portfolioUrl,

            PanNumber: panNumber,
            Bio: bio,
            IntroVideoUrl: introVideoUrl
         });

         return res.render("authentication/pendingApproval", {
            email
         });

      }
      return res.redirect("/auth/login");

   } catch (error) {
      console.error(error);
      return res.status(500).send("Server Error");
   }
}

export async function getLogin(req, res) {

   try {

      res.render(path.join("authentication", "login"), {

         error: req.flash("error"),

         success: req.flash("success"),

         errors: {},

         formData: {}

      });

   } catch (error) {

      console.log(error);

      res.status(500).send("Server Error");

   }

}

export async function postLogin(req, res) {
   try {
      const { email, password } = req.body;
      if (!email || !password) {
         return res.render("authentication/login", {
            errorMsg: "Please enter email and password",
            successMsg: "",
            formData: { email }
         });
      }

      const user = await User.findOne({
         where: {
            email
         }
      });

      if (!user) {
         return res.render("authentication/login", {
            errorMsg: "User not found",
            successMsg: "",
            formData: { email }
         });
      }
      console.log(user);
      const isMatch = await bcrypt.compare(password, user.PasswordHash);

      if (!isMatch) {
         return res.render("authentication/login", {
            errorMsg: "Invalid password",
            successMsg: "",
            formData: { email }
         });
      }
      const otp = Math.floor(100000 + Math.random() * 900000);
      const expiry = new Date();
      expiry.setMinutes(expiry.getMinutes() + 5);

      user.LoginOtp = otp;
      user.OtpExpire = expiry;
      await user.save();

      const html = `
      <div style="
          font-family: Arial, sans-serif;
          background: #f5f6ff;
          padding: 40px;
      ">

          <div style="
              max-width: 500px;
              margin: auto;
              background: white;
              border-radius: 14px;
              padding: 40px;
              box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          ">

              <h2 style="
                  color: #1a0a6b;
                  text-align: center;
                  margin-bottom: 20px;
              ">
                  EduLearn Login Verification
              </h2>

              <p style="
                  font-size: 16px;
                  color: #555;
                  text-align: center;
              ">
                  Your OTP for login is:
              </p>

              <h1 style="
                  color: #5b45ff;
                  letter-spacing: 8px;
                  font-size: 42px;
                  text-align: center;
                  margin: 25px 0;
              ">
                  ${otp}
              </h1>

              <p style="
                  color: #666;
                  text-align: center;
                  font-size: 14px;
              ">
                  This OTP is valid for 5 minutes.
              </p>

              <p style="
                  color: #999;
                  text-align: center;
                  margin-top: 25px;
                  font-size: 13px;
              ">
                  If you did not request this login, please ignore this email.
              </p>

          </div>

      </div>
    `;


      await transporter.sendMail({
         from: process.env.EMAIL_USER,
         to: user.Email,
         subject: "EduLearn Login OTP",
         html: html
      });


      req.session.tempUserId = user.UserID;

      req.session.save((err) => {
         if (err) {
            console.log("Session save error:", err);

            return res.render("authentication/login", {
               errorMsg: "Unable to start login session. Please try again.",
               successMsg: "",
               formData: { email }
            });
         }

         return res.redirect("/auth/verify-otp");
      });

   } catch (error) {

      console.log(error);

      return res.render("authentication/login", {
         errorMsg: "Something went wrong",
         successMsg: "",
         formData: {}
      });
   }
}

export async function getOtp(req, res) {

   try {

      if (!req.session.tempUserId) {
         return res.redirect("/auth/login");
      }

      const user = await User.findByPk(req.session.tempUserId);

      if (!user) {
         return res.redirect("/auth/login");
      }

      return res.render("authentication/verify-otp", {

         errorMsg: "",
         successMsg: "",
         email: user.email,
         timer: "05:00"

      });

   } catch (error) {

      console.log(error);

      return res.redirect("/auth/login");

   }
}


export async function postVerifyOtp(req, res) {

   console.log("POST VERIFY OTP HIT");

   try {

      // Get OTP safely
      const otp = Array.isArray(req.body.otp)
         ? req.body.otp.join("")
         : String(req.body.otp || "");

      // Check session
      if (!req.session?.tempUserId) {
         return res.redirect("/auth/login");
      }

      // Find user
      const user = await User.findByPk(req.session.tempUserId);

      if (!user) {
         return res.render("authentication/verify-otp", {
            errorMsg: "User not found",
            successMsg: "",
            email: "",
            timer: "05:00"
         });
      }

      // OTP Validation
      if (!user.LoginOtp || String(user.LoginOtp) !== otp) {

         return res.render("authentication/verify-otp", {
            errorMsg: "Invalid OTP",
            successMsg: "",
            email: user.Email,
            timer: "05:00"
         });

      }

      // Expiry Validation
      if (
         !user.OtpExpire ||
         new Date(user.OtpExpire).getTime() < Date.now()
      ) {

         return res.render("authentication/verify-otp", {
            errorMsg: "OTP Expired",
            successMsg: "",
            email: user.Email,
            timer: "00:00"
         });

      }

      // Update Admin Login Details Before Sending Response
      if (user.Role === "admin") {

         const adminRecord = await Admin.findOne({
            where: {
               UserID: user.UserID
            }
         });

         if (adminRecord) {

            adminRecord.LastLogin = new Date();
            await adminRecord.save();

         } else {

            await Admin.create({
               UserID: user.UserID,
               AdminType: "Super Admin",
               LastLogin: new Date()
            });

         }

      }

      // Clear OTP
      user.LoginOtp = null;
      user.OtpExpire = null;

      await user.save();

      // Create Login Session
      req.session.user = {
         id: user.UserID,
         fullName: user.FullName,
         email: user.Email,
         role: user.Role
      };

      // Remove Temporary Session
      delete req.session.tempUserId;

      // Determine Dashboard
      let dashboard = "/";

      if (user.Role === "student") {
         dashboard = "/student/student-dashboard";
      } else if (user.Role === "instructor") {
         dashboard = "/instructor/instructor-dashboard";
      } else if (user.Role === "admin") {
         dashboard = "/admin/admin-dashboard";
      }

      // Save Session Before Redirect
      req.session.save((err) => {

         if (err) {
            console.error("Session Save Error:", err);

            if (!res.headersSent) {
               return res.status(500).send(
                  "Unable to save login session. Please try again."
               );
            }

            return;
         }

         // Only ONE redirect
         return res.redirect(dashboard);

      });

   } catch (error) {

      console.error("OTP Verification Error:", error);

      if (res.headersSent) {
         return;
      }

      return res.render("authentication/verify-otp", {
         errorMsg: "Something went wrong. Please try again.",
         successMsg: "",
         email: "",
         timer: "05:00"
      });

   }

}


export function handleLogout(req, res) {
   req.session.destroy((err) => {
      if (err) {
         console.log("Logout error:", err);
         return res.redirect("/student/student-dashboard");
      }

      res.clearCookie("connect.sid");
      res.redirect("/auth/login");
   });
}

export async function getCompleteProfile(req, res) {
   try {
      if (!req.user) {
         return res.redirect("/auth/login");
      }
      res.render("authentication/completeProfile", {
         user: {
            name: req.user.FullName,
            email: req.user.Email,
            role: req.user.Role
         },
         csrfToken: req.csrfToken(),
         error: null,
         success: null
      });
   }
   catch (error) {
      console.log(error);
      res.status(500).send("Server Error");
   }
}

export async function postCompleteProfile(req, res) {
   try {
      console.log("POST COMPLETE PROFILE HIT");
      console.log(req.body);
      console.log(req.user);

      if (!req.user) {
         return res.redirect("/auth/login");
      }

      const userId = req.user.UserID;
      const role = req.body.role;

      if (role === "student") {

         const {
            qualification,
            institution,
            field_of_study,
            learning_goal,
            hours_per_week
         } = req.body;

         await User.update(
            {
               Role: "student",
               Status: "approved"
            },
            {
               where: { UserID: userId }
            }
         );

         const existingStudent = await Student.findOne({
            where: { UserID: userId }
         });

         if (!existingStudent) {
            await Student.create({
               UserID: userId,
               Qualification: qualification,
               Institution: institution,
               FieldOfStudy: field_of_study,
               LearningGoal: learning_goal,
               WeeklyHours: hours_per_week
            });
         }

         return res.redirect("/student/student-dashboard");
      }

      if (role === "instructor") {

         const {
            expertise,
            experience_years,
            organization,
            teach_goal
         } = req.body;

         await User.update(
            {
               Role: "instructor",
               Status: "pending"
            },
            {
               where: { UserID: userId }
            }
         );

         const existingInstructor = await Instructor.findOne({
            where: { UserID: userId }
         });

         if (!existingInstructor) {
            await Instructor.create({
               UserID: userId,
               TeachingDomain: expertise,
               ExperienceYears: experience_years,
               CompanyName: organization,
               TeachingGoal: teach_goal
            });
         }

         return res.render("authentication/pendingApproval", {
            email: req.user.Email
         });
      }

      return res.redirect("/auth/complete-profile");

   } catch (error) {
      console.error(error);
      return res.status(500).send("Server Error");
   }
}

export async function getForgotPassword(req, res) {
   try {

      res.render("authentication/forgotpassword", {

         brand: {
            prefix: "Edu",
            suffix: "Learn"
         },

         signInUrl: "/auth/login",

         endpoints: {
            sendOtp: "/auth/forgot-password/send-otp",
            verifyOtp: "/auth/forgot-password/verify-otp",
            resetPassword: "/auth/forgot-password/reset-password"
         },

         otpLength: 6,
         resendSeconds: 30,
         minPasswordLength: 8,

         csrfToken: req.csrfToken ? req.csrfToken() : null

      });

   } catch (error) {

      console.error("Forgot Password Page Error:", error);
      return res.status(500).send("Server Error");

   }
}

export async function postForgotPasswordOtp(req, res) {

   try {
      console.log("========== FORGOT PASSWORD OTP ==========");
      console.log("Controller reached successfully");
      console.log("Request Body:", req.body);
      console.log("Session ID:", req.sessionID);
      const { email } = req.body;

      if (!email) {
         return res.status(400).json({
            success: false,
            message: "Please enter your email address."
         });
      }

      const normalizedEmail = email.trim().toLowerCase();

      // Find user
      const user = await User.findOne({
         where: {
            Email: normalizedEmail
         }
      });

      if (!user) {
         return res.status(404).json({
            success: false,
            message: "No account found with this email address."
         });
      }

      // Generate secure 6-digit OTP
      const otp = crypto.randomInt(100000, 1000000).toString();

      // OTP expires after 5 minutes
      const expiry = new Date(Date.now() + 5 * 60 * 1000);

      // Save OTP in database
      user.LoginOtp = otp;
      user.OtpExpire = expiry;

      await user.save();

      // Send OTP email
      const html = `
         <div style="
            font-family: Arial, sans-serif;
            background: #f5f6ff;
            padding: 40px;
         ">

            <div style="
               max-width: 500px;
               margin: auto;
               background: white;
               border-radius: 14px;
               padding: 40px;
               box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            ">

               <h2 style="
                  color: #1a0a6b;
                  text-align: center;
               ">
                  EduLearn Password Reset
               </h2>

               <p style="
                  font-size: 16px;
                  color: #555;
                  text-align: center;
               ">
                  Hello ${String(user.FullName || "Learner").replace(/[&<>"']/g, "")},
               </p>

               <p style="
                  color: #555;
                  text-align: center;
               ">
                  Use the following OTP to reset your password.
               </p>

               <h1 style="
                  color: #5b45ff;
                  letter-spacing: 8px;
                  font-size: 42px;
                  text-align: center;
               ">
                  ${otp}
               </h1>

               <p style="
                  color: #666;
                  text-align: center;
                  font-size: 14px;
               ">
                  This OTP is valid for 5 minutes.
               </p>

               <p style="
                  color: #999;
                  text-align: center;
                  font-size: 13px;
               ">
                  If you did not request a password reset,
                  please ignore this email.
               </p>

            </div>
         </div>
      `;

      try {

         await transporter.sendMail({

            from: process.env.EMAIL_USER,

            to: user.Email,

            subject: "EduLearn - Password Reset OTP",

            html: html

         });

      } catch (mailError) {

         console.error("Forgot Password Email Error:", mailError);

         // Clear OTP if email sending fails
         user.LoginOtp = null;
         user.OtpExpire = null;

         await user.save();

         return res.status(500).json({
            success: false,
            message: "Unable to send OTP. Please try again."
         });

      }

      return res.status(200).json({

         success: true,

         message: "OTP sent successfully to your email."

      });

   } catch (error) {

      console.error("Forgot Password OTP Error:", error);

      return res.status(500).json({

         success: false,

         message: "Something went wrong while sending OTP."

      });

   }
}

export async function postVerifyForgotPasswordOtp(req, res) {

   try {

      const { email, otp } = req.body;

      if (!email || !otp) {

         return res.status(400).json({

            success: false,

            message: "Email and OTP are required."

         });

      }

      const normalizedEmail = email.trim().toLowerCase();

      // Find user
      const user = await User.findOne({

         where: {
            Email: normalizedEmail
         }

      });

      if (!user) {

         return res.status(404).json({

            success: false,

            message: "Invalid password reset request."

         });

      }

      // Validate OTP
      if (
         !user.LoginOtp ||
         String(user.LoginOtp) !== String(otp)
      ) {

         return res.status(400).json({

            success: false,

            message: "Invalid OTP. Please enter the correct OTP."

         });

      }

      // Validate expiry
      if (
         !user.OtpExpire ||
         new Date(user.OtpExpire).getTime() < Date.now()
      ) {

         return res.status(400).json({

            success: false,

            message: "OTP has expired. Please request a new OTP."

         });

      }

      // Clear OTP after successful verification
      user.LoginOtp = null;
      user.OtpExpire = null;

      await user.save();

      // Create password reset session
      req.session.passwordReset = {

         userId: user.UserID,

         verified: true,

         expiresAt: Date.now() + (10 * 60 * 1000)

      };

      return res.status(200).json({

         success: true,

         message: "OTP verified successfully."

      });

   } catch (error) {

      console.error("Verify Forgot Password OTP Error:", error);

      return res.status(500).json({

         success: false,

         message: "Something went wrong while verifying OTP."

      });

   }

}


export async function postResetForgotPassword(req, res) {

   try {

      const { newPassword, confirmPassword } = req.body;

      // Check verified session
      const resetSession = req.session.passwordReset;

      if (
         !resetSession ||
         !resetSession.verified ||
         resetSession.expiresAt < Date.now()
      ) {

         return res.status(401).json({

            success: false,

            message: "Your verification session has expired. Please verify your email again."

         });

      }

      // Validate passwords
      if (!newPassword || !confirmPassword) {

         return res.status(400).json({

            success: false,

            message: "Please enter both password fields."

         });

      }

      if (newPassword.length < 8) {

         return res.status(400).json({

            success: false,

            message: "Password must contain at least 8 characters."

         });

      }

      if (newPassword !== confirmPassword) {

         return res.status(400).json({

            success: false,

            message: "Passwords do not match."

         });

      }

      // Find verified user using session UserID
      const user = await User.findByPk(resetSession.userId);

      if (!user) {

         return res.status(404).json({

            success: false,

            message: "User account not found."

         });

      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 12);

      // Update password
      user.PasswordHash = hashedPassword;

      await user.save();

      // Remove reset session
      delete req.session.passwordReset;

      return res.status(200).json({

         success: true,

         message: "Password reset successfully.",

         redirect: "/auth/login"

      });

   } catch (error) {

      console.error("Reset Password Error:", error);

      return res.status(500).json({

         success: false,

         message: "Something went wrong while resetting your password."

      });

   }

}

// Configure your email transporter using environment variables
// const transporter = nodemailer.createTransport({
//     service: "gmail",
//     auth: {
//         user: process.env.EMAIL_USER,
//         pass: process.env.EMAIL_PASS
//     }
// });

// Resend OTP
export const resendOtp = async (req, res) => {
   try {
      const userId = req.session.tempUserId;

      if (!userId) {
         return res.status(401).json({
            success: false,
            message: "Your verification session has expired. Please log in again."
         });
      }

      const user = await User.findByPk(userId);

      if (!user) {
         return res.status(404).json({
            success: false,
            message: "User not found. Please log in again."
         });
      }

      // Optional cooldown: one resend every 30 seconds
      const now = Date.now();
      const lastResend = req.session.lastOtpResendAt || 0;
      const cooldownMs = 30 * 1000;
      const remainingMs = cooldownMs - (now - lastResend);

      if (remainingMs > 0) {
         return res.status(429).json({
            success: false,
            message: `Please wait ${Math.ceil(remainingMs / 1000)} seconds before requesting another OTP.`
         });
      }

      // Generate a cryptographically secure 6-digit OTP
      const otp = crypto.randomInt(100000, 1000000).toString();

      // OTP expires after 5 minutes
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

      // Save OTP and expiry in the database
      user.LoginOtp = otp;
      user.OtpExpire = expiresAt;
      await user.save();

      try {
         await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: user.Email,
            subject: "Your LMS verification code",
            text: `Your LMS verification code is ${otp}. It expires in 5 minutes. If you did not request this code, you can ignore this email.`
         });
      } catch (emailError) {
         // Invalidate the OTP if sending failed
         user.LoginOtp = null;
         user.OtpExpire = null;
         await user.save();

         console.error("Resend OTP email failed:", emailError);

         return res.status(500).json({
            success: false,
            message: "Unable to send the verification email. Please try again later."
         });
      }

      req.session.lastOtpResendAt = Date.now();

      return res.status(200).json({
         success: true,
         message: "A new verification code has been sent to your email."
      });

   } catch (error) {
      console.error("Resend OTP error:", error);

      return res.status(500).json({
         success: false,
         message: "Something went wrong while resending the OTP."
      });
   }
};