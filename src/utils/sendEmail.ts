import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_ADDRESS = "DevTinder <noreply@sakthivelmunusami.in>";

type mailObj = {
    to: string;
    subject: string;
    html: string;
    text: string;
};

export const sendMail = async ({ to, subject, html, text }: mailObj) => {
    const { data, error } = await resend.emails.send({
        from: FROM_ADDRESS,
        to,
        subject,
        html,
        text: text || subject,
    });

    if (error) throw new Error(error.message);
    return data;
};
