import {Router} from "express";
import {getStudentDash} from "../controllers/studentcontroller.js";

export const studentRouter = Router();
studentRouter.get("/student-dashboard",getStudentDash);
