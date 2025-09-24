import express from "express";
import { 
  createCourse, 
  joinCourse, 
  getUserCourses, 
  getCourseDetails,
  updateCourse,
  leaveCourse,
  deleteCourse
} from "../controllers/courses.js";
import { authenticateToken } from "../middlewares/auth.js";
import { 
  validateCourse, 
  validateJoinCourse 
} from "../middlewares/validation.js";

const router = express.Router();


router.use(authenticateToken);


router.post("/", validateCourse, createCourse);
router.post("/join", validateJoinCourse, joinCourse);
router.get("/", getUserCourses);
router.get("/:courseId", getCourseDetails);
router.put("/:courseId", validateCourse, updateCourse);
router.delete("/:courseId", deleteCourse);
router.delete("/:courseId/leave", leaveCourse);

export default router;
