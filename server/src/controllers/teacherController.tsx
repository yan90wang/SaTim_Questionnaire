import type {Request, Response} from "express";

import {
    changeTeacherPasswordService,
    getTeacherByIdService,
    getTeachersService,
    loginTeacherService,
    registerTeacherService,
    registerUnder14StudentService,
    requestTeacherPasswordResetService,
    resetTeacherPasswordService,
    updateTeacherService,
} from "../services/teacherService.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type {SwissCanton} from "@prisma/client";

interface RegisterTeacherBody {
    token?: string;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    schoolName: string;
    schoolAddress: string;
    userId: string;
    canton: SwissCanton;
    privacyAccepted: boolean;
}

interface TeacherLoginRequestBody {
    email: string;
    password: string;
}

interface UpdateTeacherBody {
    first_name: string;
    last_name: string;
    email: string;
    school_name: string;
    school_address: string;
    canton: SwissCanton;
    privacyAccepted: boolean;
}

export const getTeachers = async (_req: Request, res: Response) => {
    try {
        const rawUserId = (_req as any).user?.id;
        if (rawUserId === undefined || rawUserId === null) {
            return res.status(401).json({error: "Not authenticated",});
        }

        const userId = Number(rawUserId);
        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(401).json({error: "Invalid user ID",});
        }
        const teachers = await getTeachersService(userId);
        res.json(teachers);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

export const registerTeacher = async (req: Request<{}, {}, RegisterTeacherBody>, res: Response) => {
    try {
        const teacher = await registerTeacherService(req.body);
        const token = jwt.sign(
            {
                teacherId: teacher.id,
                email: teacher.email,
            },
            process.env.JWT_SECRET!,
            {
                expiresIn: "24h",
            }
        );

        res.status(201).json({
            token,
            teacherId: teacher.id,
        });
    } catch (err) {
        console.error(err);
        if (err instanceof Error) {
            if (err.message === "Email already exists") {
                return res.status(409).json({
                    message: "EMAIL_ALREADY_REGISTERED",
                });
            }

            if (err.message === "Privacy policy must be accepted") {
                return res.status(400).json({
                    message: "PRIVACY_POLICY_NOT_ACCEPTED",
                });
            }
        }
        return res.status(500).json({
            message: "Registration failed",
        });
    }
};

export const loginTeacher = async (
    req: Request<{}, {}, TeacherLoginRequestBody>,
    res: Response
) => {
    const { email, password } = req.body;
    try {
        const teacher = await loginTeacherService(email);

        if (!teacher) {
            return res.status(400).json({
                message: "Invalid email or password",
            });
        }

        const passwordValid = await bcrypt.compare(
            password,
            teacher.password
        );

        if (!passwordValid) {
            return res.status(400).json({
                message: "Invalid email or password",
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET not set");
        }

        const token = jwt.sign(
            {
                teacherId: teacher.id,
                email: teacher.email,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "24h",
            }
        );

        res.status(200).json({
            token,
            teacherId: teacher.id,
        });
    } catch (err) {
        console.error("Teacher login error:", err);

        res.status(500).json({
            message: "Server error",
        });
    }
};

export const getTeacherById = async (
    req: Request<{ id: string }>,
    res: Response
) => {
    try {
        const id = Number(req.params.id);

        if (isNaN(id)) {
            return res.status(400).json({
                message: "Invalid teacher id",
            });
        }

        const teacher = await getTeacherByIdService(id);

        if (!teacher) {
            return res.status(404).json({
                message: "Teacher not found",
            });
        }

        res.json(teacher);
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "Server error",
        });
    }
};

export const registerUnder14Student = async (
    req: Request<{classId: string}, {}, {birthday: string}>,
    res: Response
) => {
    try {
        const classId = Number(req.params.classId);
        const {birthday} = req.body;
        if (isNaN(classId)) {return res.status(400).json({message: "Invalid class id",});}
        if (!birthday) {return res.status(400).json({message: "Geburtsdatum ist erforderlich.",});}
        const teacherId = (req as any).teacherId;

        if (!teacherId) {return res.status(401).json({message: "Teacher not authenticated",});}
        const result = await registerUnder14StudentService(classId, Number(teacherId), birthday);
        return res.status(201).json(result);

    } catch (err) {
        console.error("Under-14 student registration error:", err);
        return res.status(500).json({message: "Schüler konnte nicht registriert werden.",});
    }};

export const updateTeacher = async (
    req: Request<{ id: string }, {}, UpdateTeacherBody>,
    res: Response
) => {
    try {
        const teacherId = Number(req.params.id);
        if (isNaN(teacherId)) {return res.status(400).json({message: "Invalid teacher id",});}
        const authenticatedTeacherId = (req as any).teacherId;
        if (!authenticatedTeacherId) {return res.status(401).json({message: "Teacher not authenticated",});}
        if (Number(authenticatedTeacherId) !== teacherId) {
            return res.status(403).json({
                message: "Access denied",
            });
        }
        const updatedTeacher = await updateTeacherService(teacherId, req.body);
        return res.status(200).json(updatedTeacher);

    } catch (err) {
        console.error("Teacher update error:", err);
        if (err instanceof Error && err.message === "Teacher not found") {
            return res.status(404).json({message: "Teacher not found",});
        }
        return res.status(500).json({message: "Teacher could not be updated",});
    }
};

interface ChangeTeacherPasswordBody {
    oldPassword: string;
    newPassword: string;
}

export const changeTeacherPassword = async (req: Request<{}, {}, ChangeTeacherPasswordBody>, res: Response) => {
    try {
        const teacherId = Number((req as any).teacherId);
        if (!Number.isSafeInteger(teacherId) || teacherId <= 0) {
            return res.status(401).json({
                message: "Teacher not authenticated",
            });
        }
        const { oldPassword, newPassword } = req.body ?? {};
        if (!oldPassword || !newPassword) {
            return res.status(400).json({message: "Bitte füllen Sie alle Felder aus.",});
        }
        await changeTeacherPasswordService(teacherId, oldPassword, newPassword);
        return res.status(200).json({message: "Passwort wurde erfolgreich geändert.",});
    } catch (err) {
        if (err instanceof Error) {
            switch (err.message) {
                case "TEACHER_NOT_FOUND":
                    return res.status(404).json({message: "Lehrperson wurde nicht gefunden.",});
                case "INVALID_OLD_PASSWORD":
                    return res.status(400).json({message: "Das alte Passwort ist nicht korrekt.",});
                case "PASSWORD_TOO_SHORT":
                    return res.status(400).json({message: "Das neue Passwort muss mindestens 8 Zeichen lang sein.",});
                case "PASSWORD_TOO_LONG":
                    return res.status(400).json({message: "Das neue Passwort ist zu lang.",});
                case "PASSWORD_UNCHANGED":
                    return res.status(400).json({message: "Das neue Passwort muss sich vom alten Passwort unterscheiden.",});
                case "PASSWORD_ALREADY_CHANGED":
                    return res.status(409).json({message: "Das Passwort wurde bereits geändert. Bitte versuchen Sie es erneut.",});
            }
        }
        console.error("Teacher password change error:", err);
        return res.status(500).json({message: "Passwort konnte nicht geändert werden.",});
    }
};

interface RequestTeacherPasswordResetBody {
    email: string;
}

export const requestTeacherPasswordReset = async (req: Request<{}, {}, RequestTeacherPasswordResetBody>, res: Response) => {
    try {
        const {email} = req.body ?? {};
        if (typeof email !== "string" || !email.trim() || email.length > 254) {
            return res.status(400).json({message: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",});
        }
        await requestTeacherPasswordResetService(email);
    } catch (err) {
        console.error("Teacher password reset request error:", err);
    }
    return res.status(200).json({
        message: "Falls ein Konto mit dieser E-Mail-Adresse existiert, wurde ein Link zum Zurücksetzen des Passworts angefordert.",
    });
};

interface ResetTeacherPasswordBody {
    token: string;
    newPassword: string;
}

export const resetTeacherPassword = async (req: Request<{}, {}, ResetTeacherPasswordBody>, res: Response) => {
    try {
        const {token, newPassword} = req.body ?? {};
        if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
            return res.status(400).json({
                message: "Der Link ist ungültig oder abgelaufen.",
            });
        }
        if (typeof newPassword !== "string" || !newPassword) {
            return res.status(400).json({
                message: "Bitte geben Sie ein neues Passwort ein.",
            });
        }
        await resetTeacherPasswordService(token, newPassword);
        return res.status(200).json({
            message: "Passwort wurde erfolgreich zurückgesetzt.",
        });
    } catch (err) {
        if (err instanceof Error) {
            switch (err.message) {
                case "INVALID_OR_EXPIRED_RESET_TOKEN":
                    return res.status(400).json({
                        message: "Der Link ist ungültig oder abgelaufen.",
                    });

                case "PASSWORD_TOO_SHORT":
                    return res.status(400).json({
                        message: "Das neue Passwort muss mindestens 8 Zeichen lang sein.",
                    });

                case "PASSWORD_TOO_LONG":
                    return res.status(400).json({
                        message: "Das neue Passwort ist zu lang.",
                    });

                case "PASSWORD_UNCHANGED":
                    return res.status(400).json({
                        message: "Das neue Passwort muss sich vom alten Passwort unterscheiden.",
                    });
            }
        }
        console.error("Teacher password reset error:", err);
        return res.status(500).json({message: "Passwort konnte nicht zurückgesetzt werden.",});
    }
};
