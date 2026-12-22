"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMail = void 0;
const resend_1 = require("resend");
const resend = new resend_1.Resend(process.env.RESEND_API_KEY);
const FROM_ADDRESS = "DevTinder <noreply@sakthivelmunusami.in>";
const sendMail = async ({ to, subject, html, text }) => {
    const { data, error } = await resend.emails.send({
        from: FROM_ADDRESS,
        to,
        subject,
        html,
        text: text || subject,
    });
    if (error)
        throw new Error(error.message);
    return data;
};
exports.sendMail = sendMail;
//# sourceMappingURL=sendEmail.js.map