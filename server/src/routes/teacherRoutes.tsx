import express from 'express';
import {
    changeTeacherPassword,
    getTeacherById,
    getTeachers,
    loginTeacher,
    registerTeacher, requestTeacherPasswordReset,
    resetTeacherPassword,
    updateTeacher
} from "../controllers/teacherController.js";
import {teacherAuth} from "../auth/teacherAuthenticate.js";
import {authenticateToken} from "../auth/authenticate.js";
import rateLimit from "express-rate-limit";

const passwordResetRequestLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Zu viele Anfragen. Bitte versuchen Sie es später erneut.",
    },
});

const passwordResetConfirmLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Zu viele Versuche. Bitte versuchen Sie es später erneut.",
    },
});


const router = express.Router();
router.post('/register', registerTeacher);
router.post('/login', loginTeacher);
router.post("/reset-password", passwordResetRequestLimiter, requestTeacherPasswordReset);
router.post("/reset-password/confirm", passwordResetConfirmLimiter, resetTeacherPassword);
router.get('/get', authenticateToken, getTeachers)
router.get("/:id", getTeacherById);
router.put("/password", teacherAuth, changeTeacherPassword);
router.put("/:id", teacherAuth, updateTeacher);

//router.get('/search', searchTeacher);

export default router;
