import {teacherAuthFetch} from "./TeacherAuthFetchHelper.tsx";
import {authFetch} from "./AuthFetchHelper.tsx";
// @ts-ignore
const API_URL = import.meta.env.VITE_API_URL;
export interface Teacher {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    school_name: string;
    school_address: string;
    canton: string;
    activeSurveys?: {
        surveyId: number;
        title: string;
        classId: number;
        className: string;
        finishedStudents: number;
        totalStudents: number;
    }[];
    inactiveSurveys?: {
        surveyId: number;
        title: string;
        classId: number;
        className: string;
        finishedStudents: number;
        totalStudents: number;
    }[];
}

export interface RegisterTeacherRequest {
    token?: string;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    schoolName: string;
    schoolAddress: string;
    userId: string;
    privacyAccepted: boolean;
}

export interface UpdateTeacherRequest {
    first_name: string;
    last_name: string;
    email: string;
    school_name: string;
    school_address: string;
    canton: string;
}

export interface TeacherLoginRequest {
    email: string;
    password: string;
}

export interface TeacherLoginResponse {
    token: string;
    teacherId: number;
}

export const getTeachers = async (): Promise<Teacher[]> => {
    const token = localStorage.getItem("token");
    const response = await authFetch(`${API_URL}/api/teacher/get`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to fetch teachers");
    }

    return await response.json();
};


export const registerTeacher = async (data: RegisterTeacherRequest) => {
    const response = await fetch(
        `${API_URL}/api/teacher/register`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        }
    );
    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.message || "Registration failed");
    }
    saveTeacherSession(result);
    return result;
};

export const loginTeacher = async (
    data: TeacherLoginRequest
): Promise<TeacherLoginResponse> => {
    const response = await fetch(`${API_URL}/api/teacher/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Login failed");
    }

    const result = await response.json();
    saveTeacherSession(result);
    return result;
};

const saveTeacherSession = (result: TeacherLoginResponse) => {
    localStorage.setItem("teacherToken", result.token);
    localStorage.setItem("teacherId", result.teacherId.toString());
};

export const getTeacherById = async (id: number): Promise<Teacher> => {
    const response = await teacherAuthFetch(
        `${API_URL}/api/teacher/${id}`,
        {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            },
        }
    );

    if (!response.ok) {
        throw new Error("Failed to fetch teacher");
    }

    return await response.json();
};

export const updateTeacher = async (
    id: number,
    data: UpdateTeacherRequest
): Promise<Teacher> => {
    const response = await teacherAuthFetch(
        `${API_URL}/api/teacher/${id}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        }
    );

    if (!response.ok) {
        const error = await response.json().catch(() => null);

        throw new Error(
            error?.message || "Failed to update teacher"
        );
    }

    return await response.json();
};

export const changeTeacherPassword = async (oldPassword: string, newPassword: string): Promise<void> => {
    const response = await teacherAuthFetch(
        `${API_URL}/api/teacher/password`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                oldPassword,
                newPassword,
            }),
        }
    );

    if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message ?? "Passwort konnte nicht geändert werden.");
    }
};

export const resetTeacherPassword = async (email: string) => {
    const response = await fetch(
        `${API_URL}/api/teacher/reset-password`,
        {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({email}),
        }
    );
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(result.message || "Anfrage fehlgeschlagen.");
    }
    return result;
};

export const confirmTeacherPasswordReset = async (token: string, newPassword: string) => {
    const response = await fetch(
        `${API_URL}/api/teacher/reset-password/confirm`,
        {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({token, newPassword}),
        }
    );
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(result.message || "Passwort konnte nicht zurückgesetzt werden.");
    }
    return result;
};