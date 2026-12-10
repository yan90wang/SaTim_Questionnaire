import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
    },
});

interface Under14EmailInput {
    teacherEmail: string;
    teacherFirstName: string;
    teacherLastName: string;
    className: string;
    birthday: string;
}

export const sendUnder14RegistrationEmail = async ({
                                                       teacherEmail,
                                                       teacherFirstName,
                                                       teacherLastName,
                                                       className, birthday
                                                   }: Under14EmailInput) => {
    const formattedBirthday = birthday ? birthday.split("-").reverse().join(".") : "Nicht angegeben";
    await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: ["peter.steiner@phsg.ch", teacherEmail],
        subject: "Registrierung eines Schülers unter 14 Jahren",
        text: `
Guten Tag ${teacherFirstName} ${teacherLastName},

ein Schüler aus deiner Klasse "${className}" hat versucht,
sich über den Klassen-Registrierungslink zu registrieren.

Da der Schüler unter 14 Jahre alt ist (Geburtstag: ${formattedBirthday}), kann die Registrierung
nicht selbstständig abgeschlossen werden.

Bitte erstelle das Schülerkonto über das Lehrer-Portal und
stelle dem Schüler anschließend die Zugangsdaten zur Verfügung.

Der Schüler wurde darüber informiert, dass er dich kontaktieren soll.

Freundliche Grüsse
PHSG - SaTiM
        `,
    });
};

interface TeacherPasswordResetEmailInput {
    teacherEmail: string;
    teacherFirstName: string;
    teacherLastName: string;
    resetUrl: string;
}

export const sendTeacherPasswordResetEmail = async ({
                                                        teacherEmail,
                                                        teacherFirstName,
                                                        teacherLastName,
                                                        resetUrl,
                                                    }: TeacherPasswordResetEmailInput) => {
    await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: teacherEmail,
        subject: "SaTiM – Passwort zurücksetzen",
        text: `
Guten Tag ${teacherFirstName} ${teacherLastName},

Sie haben das Zurücksetzen Ihres Passworts für das
SaTiM-Lehrpersonenportal angefordert.

Über den folgenden Link können Sie ein neues Passwort festlegen:

${resetUrl}

Dieser Link ist 30 Minuten gültig und kann nur einmal verwendet werden.

Falls Sie das Zurücksetzen Ihres Passworts nicht angefordert haben,
können Sie diese E-Mail ignorieren. Ihr bisheriges Passwort bleibt gültig.

Freundliche Grüsse
PHSG - SaTiM
        `.trim(),

        html: `
            <p>Guten Tag,</p>

            <p>
                Sie haben das Zurücksetzen Ihres Passworts für das
                SaTiM-Lehrpersonenportal angefordert.
            </p>

            <p>
                Über den folgenden Link können Sie ein neues Passwort festlegen:
            </p>

            <p>
                <a href="${resetUrl.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"
                   style="display: inline-block;
                          background-color: #1976d2;
                          color: #ffffff;
                          padding: 12px 24px;
                          border-radius: 6px;
                          text-decoration: none;
                          font-weight: bold;">
                    Passwort zurücksetzen
                </a>
            </p>

            <p>
                Dieser Link ist <strong>30 Minuten gültig</strong>
                und kann nur einmal verwendet werden.
            </p>

            <p>
                Falls Sie das Zurücksetzen Ihres Passworts nicht angefordert
                haben, können Sie diese E-Mail ignorieren.
                Ihr bisheriges Passwort bleibt gültig.
            </p>

            <p>
                Freundliche Grüsse<br>
                PHSG - SaTiM
            </p>
        `.trim(),
    });
};