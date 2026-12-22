"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const paymentRouter = express_1.default.Router();
const auth_1 = require("../middlewares/auth");
const razorpay_1 = require("../utils/razorpay");
const constants_1 = require("../utils/constants");
const payment_1 = __importDefault(require("../models/payment"));
const user_1 = __importDefault(require("../models/user"));
const razorpay_utils_1 = require("razorpay/dist/utils/razorpay-utils");
const errors_1 = require("../utils/errors");
paymentRouter.post("/payment/create", auth_1.userAuth, async (req, res) => {
    try {
        const membershipType = req.body.membershipType;
        if (membershipType !== "silver" && membershipType !== "gold") {
            throw new Error("Invalid membership type");
        }
        const user = req.user;
        if (!user) {
            throw new Error("Please login");
        }
        const { firstName, lastName, emailId } = user;
        const order = await razorpay_1.instance.orders.create({
            amount: constants_1.membershipAmount[membershipType] * 100,
            currency: "INR",
            receipt: "receipt#1",
            notes: {
                firstName,
                lastName: lastName ?? "",
                emailId,
                membershipType: membershipType,
            },
        });
        console.log(order);
        const payment = new payment_1.default({
            userId: user._id,
            orderId: order.id,
            status: order.status,
            amount: order.amount,
            currency: order.currency,
            notes: order.notes,
            receipt: order.receipt,
        });
        const savedPayment = await payment.save();
        res.json({
            message: "Order created successfully",
            data: savedPayment,
            keyId: process.env.RAZORPAY_KEY_ID,
        });
    }
    catch (error) {
        res.status(500).json({ message: (0, errors_1.getErrorMessage)(error) });
    }
});
paymentRouter.post("/payment/webhook", async (req, res) => {
    try {
        const webhookSignature = req.get("X-Razorpay-Signature");
        if (!webhookSignature) {
            throw new Error("Signatire not valid");
        }
        const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
        if (!secret) {
            throw new Error("Webhook secret is missing in .env");
        }
        const isWebhookValid = (0, razorpay_utils_1.validateWebhookSignature)(JSON.stringify(req.body), webhookSignature, secret);
        if (!isWebhookValid) {
            return res
                .status(400)
                .json({ message: "Webhook signature not valid!" });
        }
        // Update payment status
        // Update User to premium
        const paymentDetails = req.body.payload.payment.entity;
        console.log(paymentDetails, "paymentDetails");
        const payment = await payment_1.default.findOne({
            orderId: paymentDetails.order_id,
        });
        if (!payment) {
            throw new Error("Error in finding payment");
        }
        payment.status = paymentDetails.status;
        await payment.save();
        const user = await user_1.default.findById({ _id: payment.userId });
        if (!user) {
            throw new Error("Error in finding user");
        }
        user.isPremium = true;
        user.membershipType = payment.notes?.membershipType;
        await user.save();
        return res
            .status(200)
            .json({ message: "Webhook received successfully" });
    }
    catch (error) {
        res.status(500).json({ message: (0, errors_1.getErrorMessage)(error) });
    }
});
paymentRouter.get("/premium/verify", auth_1.userAuth, async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            throw new Error("Error in finding user");
        }
        res.json({ isPremium: user.isPremium });
    }
    catch (error) {
        res.status(500).json({ message: (0, errors_1.getErrorMessage)(error) });
    }
});
exports.default = paymentRouter;
//# sourceMappingURL=payment.js.map