import express from "express";
import multer from "multer";
import { authenticateToken } from "../middlewares/auth.js";
import { uploadNote, getNotes, updateNote, deleteNote, getNoteById } from "../controllers/notes.js";

const router = express.Router();


const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, 
    files: 1 
  }
});


router.use(authenticateToken);

router.post("/", upload.single("file"), uploadNote);
router.get("/course/:courseId", getNotes);
router.get("/:id", getNoteById);
router.put("/:id", updateNote);
router.delete("/:id", deleteNote);

export default router;
