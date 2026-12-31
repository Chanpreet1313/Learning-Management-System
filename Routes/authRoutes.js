import {Router} from "express";
import passport from "passport";
import {getSignup,postSignup,getLogin,postLogin,getOtp,postVerifyOtp,handleLogout,getCompleteProfile,postCompleteProfile,getForgotPassword,postForgotPasswordOtp,postVerifyForgotPasswordOtp,postResetForgotPassword,resendOtp} from "../controllers/authenticationcontroller.js";

export const authRouter = Router();
authRouter.get("/signup",getSignup);
authRouter.post("/signup",postSignup);
authRouter.get("/login",getLogin);
authRouter.post("/login",postLogin);
authRouter.get("/verify-otp",getOtp);
authRouter.post("/verify-otp",postVerifyOtp);
authRouter.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));
authRouter.get("/google/callback", passport.authenticate("google", { failureRedirect: "/auth/login" }), (req, res) => {
   // Successful authentication, redirect to dashboard or desired page
   res.redirect("/auth/complete-profile");
});
authRouter.get(
  "/complete-profile",
  (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.redirect("/auth/login");
    }
    next();
  },
  getCompleteProfile
);
authRouter.post(
  "/complete-profile",
  (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.redirect("/auth/login");
    }
    next();
  },
  postCompleteProfile
);
authRouter.get("/forgot-password",getForgotPassword);
authRouter.post("/forgot-password/send-otp", postForgotPasswordOtp);
authRouter.post("/forgot-password/verify-otp", postVerifyForgotPasswordOtp);
authRouter.post("/forgot-password/reset-password", postResetForgotPassword);
authRouter.post("/resend-otp", resendOtp);
authRouter.get("/logout",handleLogout);
authRouter.post("/logout",handleLogout);