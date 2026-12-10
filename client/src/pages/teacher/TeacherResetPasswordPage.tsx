import React, {useState} from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CardHeader,
    CircularProgress,
    TextField,
    Typography,
} from "@mui/material";
import {useNavigate, useSearchParams} from "react-router-dom";
import {confirmTeacherPasswordReset} from "../../services/TeacherService.tsx";
import GeneralLayout from "../../layouts/GeneralLayout.tsx";

const TeacherResetPasswordPage = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const navigate = useNavigate();

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const isValidToken = !!token && /^[a-f0-9]{64}$/.test(token);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (isLoading || success) return;

        setError(null);

        if (!token || !isValidToken) {
            setError("Der Link ist ungültig oder abgelaufen.");
            return;
        }

        if (!newPassword || !confirmPassword) {
            setError("Bitte füllen Sie alle Felder aus.");
            return;
        }

        if (newPassword.length < 8) {
            setError(
                "Das neue Passwort muss mindestens 8 Zeichen lang sein."
            );
            return;
        }

        if (new TextEncoder().encode(newPassword).length > 72) {
            setError("Das neue Passwort ist zu lang.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Die Passwörter stimmen nicht überein.");
            return;
        }

        try {
            setIsLoading(true);

            await confirmTeacherPasswordReset(token, newPassword);

            setSuccess(true);
            setNewPassword("");
            setConfirmPassword("");

        } catch (err: any) {
            setError(
                err?.message ??
                "Passwort konnte nicht zurückgesetzt werden."
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <GeneralLayout>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    minHeight: "70vh",
                    px: 2,
                }}
            >
                <Card sx={{width: "100%", maxWidth: 450}}>
                    <CardHeader
                        title={
                            <Typography
                                variant="h5"
                                align="center"
                                fontWeight="bold"
                            >
                                Passwort zurücksetzen
                            </Typography>
                        }
                        subheader={
                            <Typography
                                variant="body2"
                                align="center"
                                color="text.secondary">
                                Lege ein neues Passwort für dein Lehrer Konto fest.
                            </Typography>
                        }
                    />

                    <CardContent>
                        {success ? (
                            <Box sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 2,
                            }}>
                                <Alert severity="success">
                                    Dein Passwort wurde erfolgreich
                                    zurückgesetzt. Du kannst dich jetzt
                                    mit deinem neuen Passwort anmelden.
                                </Alert>

                                <Button
                                    variant="contained"
                                    fullWidth
                                    onClick={() => navigate("/teacher/login", {
                                        replace: true,
                                    })}
                                >
                                    Zur Anmeldung
                                </Button>
                            </Box>
                        ) : !isValidToken ? (
                            <Box sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 2,
                            }}>
                                <Alert severity="error">
                                    Der Link zum Zurücksetzen des
                                    Passworts ist ungültig.
                                    Bitte fordere einen neuen Link an.
                                </Alert>

                                <Button
                                    variant="outlined"
                                    onClick={() => navigate("/teacher/login", {
                                        replace: true,
                                    })}
                                >
                                    Zurück zur Anmeldung
                                </Button>
                            </Box>
                        ) : (
                            <Box
                                component="form"
                                onSubmit={handleSubmit}
                                sx={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 2,
                                }}
                            >
                                {error && (
                                    <Alert severity="error">
                                        {error}
                                    </Alert>
                                )}

                                <TextField
                                    label="Neues Passwort"
                                    type="password"
                                    autoComplete="new-password"
                                    value={newPassword}
                                    onChange={(e) =>
                                        setNewPassword(e.target.value)
                                    }
                                    helperText="Mindestens 8 Zeichen"
                                    required
                                    fullWidth
                                    disabled={isLoading}
                                />

                                <TextField
                                    label="Passwort wiederholen"
                                    type="password"
                                    autoComplete="new-password"
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(e.target.value)
                                    }
                                    required
                                    fullWidth
                                    disabled={isLoading}
                                    error={
                                        !!confirmPassword &&
                                        newPassword !== confirmPassword
                                    }
                                    helperText={
                                        confirmPassword &&
                                        newPassword !== confirmPassword
                                            ? "Die Passwörter stimmen nicht überein."
                                            : ""
                                    }
                                />

                                <Button
                                    type="submit"
                                    variant="contained"
                                    fullWidth
                                    disabled={isLoading}
                                    startIcon={
                                        isLoading
                                            ? <CircularProgress
                                                size={18}
                                                color="inherit"
                                            />
                                            : undefined
                                    }
                                >
                                    {isLoading
                                        ? "Wird gespeichert..."
                                        : "Passwort zurücksetzen"}
                                </Button>

                                <Button
                                    type="button"
                                    variant="text"
                                    disabled={isLoading}
                                    onClick={() => navigate("/teacher/login", {
                                        replace: true,
                                    })}
                                    sx={{textTransform: "none"}}
                                >
                                    Zurück zur Anmeldung
                                </Button>
                            </Box>
                        )}
                    </CardContent>
                </Card>
            </Box>
        </GeneralLayout>
    );
};

export default TeacherResetPasswordPage;