import express from "express";
import { authenticateToken } from "../middlewares/auth.js";
import { 
  createDeadline, 
  getCourseDeadlines, 
  updateDeadline, 
  deleteDeadline,
  getUpcomingDeadlines 
} from "../controllers/deadlines.js";

const router = express.Router();


router.use(authenticateToken);


router.post("/", createDeadline);


router.get("/upcoming", getUpcomingDeadlines);


router.get("/course/:courseId", getCourseDeadlines);


router.put("/:deadlineId", updateDeadline);


router.delete("/:deadlineId", deleteDeadline);

export default router;
