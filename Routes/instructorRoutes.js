import {Router} from "express";
import multer from "multer";
import {getInstructorDash,addContent,postContent} from "../controllers/instructorcontroller.js";

export const instructorRouter = Router();
const upload = multer({ dest: "public/uploads/" });
instructorRouter.get("/instructor-dashboard",getInstructorDash);
instructorRouter.get("/courses/new",addContent); 
instructorRouter.post("/courses",upload.single("thumbnail"),postContent);   