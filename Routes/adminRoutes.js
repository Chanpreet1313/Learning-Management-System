import {Router} from "express";
import {getAdminDash,getPendingInstructors,approveInstructor,rejectInstructor,getUserInfo,getAllCourses} from "../controllers/admincontroller.js";

export const adminRouter = Router();
adminRouter.get("/admin-dashboard",getAdminDash);
adminRouter.get("/pending",getPendingInstructors);
adminRouter.post("/instructors/:UserId/approve",approveInstructor);
adminRouter.post("/instructors/:UserId/reject",rejectInstructor);
adminRouter.get("/users",getUserInfo);
adminRouter.get("/all-courses",getAllCourses);