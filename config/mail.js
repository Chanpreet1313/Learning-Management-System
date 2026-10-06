import dotenv from "dotenv";
import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

export async function sendApprovalMail(email, name) {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Instructor Account Approved",
        html: `
            <h2>Congratulations ${name}!</h2>
            <p>Your instructor account has been approved by the admin.</p>
            <p>You can now log in and start creating courses on the LMS platform.</p>
        `
    });
};

export async function sendRejectionMail(email, name) {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Instructor Account Rejected",
        html: `
            <h2>Hello ${name}</h2>

            <p>We appreciate your interest in becoming an instructor.</p>

            <p>After reviewing your application, we are unable to approve it at this time.</p>

            <p>You may update your profile and apply again later.</p>

            <p>Thank you.</p>
        `
    });
};