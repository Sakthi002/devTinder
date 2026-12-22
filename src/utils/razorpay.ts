import Razorpay from "razorpay";

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_SECRET_ID;

if (!keyId || !keySecret) {
    throw new Error("RAZORPAY_KEY_ID or RAZORPAY_SECRET_ID is missing in .env");
}
export const instance = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
});
