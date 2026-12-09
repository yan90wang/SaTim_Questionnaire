import React, {useState} from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CardHeader,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Snackbar,
    TextField,
    Typography,
} from "@mui/material";
import {loginTeacher, resetTeacherPassword,} from "../services/TeacherService.tsx";
import {useNavigate} from "react-router-dom";

interface TeacherLoginFormProps {
    onSuccess?: () => void;
}

export const TeacherLoginForm = ({
                                     onSuccess,
                                 }: TeacherLoginFormProps) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success" as "success" | "error",
    });
    const navigate = useNavigate();
    const [resetDialogOpen, setResetDialogOpen] = useState(false);
    const [resetEmail, setResetEmail] = useState("");
    const [resetLoading, setResetLoading] = useState(false);
    const [resetError, setResetError] = useState<string | null>(null);
    const [resetSuccess, setResetSuccess] = useState<string | null>(null);
    const handleOpenResetDialog = () => {
        setResetEmail(email);
        setResetError(null);
        setResetSuccess(null);
        setResetDialogOpen(true);
    };

    const handleCloseResetDialog = () => {
        if (resetLoading) return;
        setResetDialogOpen(false);
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (resetLoading || resetSuccess) return;
        setResetError(null);
        if (!resetEmail.trim()) {
            setResetError("Bitte gib deine E-Mail-Adresse ein.");
            return;
        }
        try {
            setResetLoading(true);
            await resetTeacherPassword(resetEmail.trim());
            setResetSuccess("Falls ein Konto mit dieser E-Mail-Adresse existiert, " + "erhältst du einen Link zum Zurücksetzen deines Passworts.");
        } catch (err: any) {
            setResetError(
                err?.message ?? "Die Anfrage konnte nicht verarbeitet werden."
            );
        } finally {
            setResetLoading(false);
        }
    };
    const handleSubmit = async (
        e: React.FormEvent
    ) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await loginTeacher({email, password,});
            setSnackbar({open: true, message: "Erfolgreich eingeloggt.", severity: "success",});
            onSuccess?.();
            navigate("/teacher/classes");
        } catch (err: any) {
            setSnackbar({
                open: true,
                message: "Login fehlgeschlagen. Überprüfen Sie ihre Informationen.", severity: "error",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <Card sx={{ width: "100%", maxWidth: 400, mx: "auto" }}>
                <CardHeader
                    title={
                        <Typography variant="h5" align="center" fontWeight="bold">
                            Lehrer Login
                        </Typography>
                    }
                    subheader={
                        <Typography variant="body2" align="center" color="text.secondary">
                            Melde dich hier mit deinen Daten an.
                        </Typography>
                    }
                />

                <CardContent>
                    <Box
                        component="form"
                        onSubmit={handleSubmit}
                        sx={{display: "flex", flexDirection: "column", gap: 2,}}>
                        <TextField
                            label="Email"
                            type="email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            required
                            fullWidth
                        />

                        <TextField
                            label="Passwort"
                            type="password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            required
                            fullWidth
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={isLoading}
                        >
                            {isLoading
                                ? "Laden..."
                                : "Anmelden"}
                        </Button>
                    </Box>
                </CardContent>
            </Card>
            <Box sx={{display: "flex", justifyContent: "center", mt: 2}}>
                <Button
                    type="button"
                    variant="text"
                    onClick={handleOpenResetDialog}
                    disabled={isLoading}
                    sx={{
                        textTransform: "none",
                        fontSize: "0.875rem",
                    }}
                >
                    Passwort vergessen?
                </Button>
            </Box>
            <Dialog open={resetDialogOpen} onClose={handleCloseResetDialog} fullWidth maxWidth="xs">
                <Box component="form" onSubmit={handleResetPassword}>
                    <DialogTitle>
                        Passwort zurücksetzen
                    </DialogTitle>
                    <DialogContent>
                        <Box sx={{display: "flex", flexDirection: "column", gap: 2, mt: 1,}}>
                            {resetError && (
                                <Alert severity="error">
                                    {resetError}
                                </Alert>
                            )}

                            {resetSuccess ? (
                                <Alert severity="success">
                                    {resetSuccess}
                                </Alert>) : (
                                <>
                                    <Typography variant="body2" color="text.secondary">
                                        Gib deine E-Mail-Adresse ein.
                                        Wir senden dir einen Link, mit dem du
                                        ein neues Passwort festlegen kannst.
                                    </Typography>
                                    <TextField
                                        label="E-Mail"
                                        type="email"
                                        value={resetEmail}
                                        onChange={(e) => setResetEmail(e.target.value)}
                                        required
                                        fullWidth
                                        autoFocus
                                        disabled={resetLoading}
                                    />
                                </>
                            )}
                        </Box>
                    </DialogContent>
                    <DialogActions>
                        <Button type="button" onClick={handleCloseResetDialog} disabled={resetLoading}>
                            {resetSuccess ? "Schliessen" : "Abbrechen"}
                        </Button>

                        {!resetSuccess && (
                            <Button
                                type="submit"
                                variant="contained"
                                disabled={resetLoading}
                                startIcon={
                                    resetLoading
                                        ? <CircularProgress size={18} color="inherit"/>
                                        : undefined
                                }>
                                {resetLoading ? "Wird gesendet..." : "Link senden"}
                            </Button>
                        )}
                    </DialogActions>
                </Box>
            </Dialog>
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() =>
                    setSnackbar((s) => ({
                        ...s,
                        open: false,
                    }))
                }
            >
                <Alert severity={snackbar.severity}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </>
    );
};