import express, { type Request, Response } from "express";

const paymentRouter = express.Router();

import { userAuth } from "../middlewares/auth";

import { instance as razorpayInstance } from "../utils/razorpay";
import { membershipAmount } from "../utils/constants";
import Payment from "../models/payment";
import User from "../models/user";
import { validateWebhookSignature } from "razorpay/dist/utils/razorpay-utils";
import { getErrorMessage } from "../utils/errors";

paymentRouter.post(
    "/payment/create",
    userAuth,
    async (req: Request, res: Response) => {
        try {
            const membershipType: unknown = req.body.membershipType;
            if (membershipType !== "silver" && membershipType !== "gold") {
                throw new Error("Invalid membership type");
            }
            const user = req.user;

            if (!user) {
                throw new Error("Please login");
            }
            const { firstName, lastName, emailId } = user;
            const order = await razorpayInstance.orders.create({
                amount: membershipAmount[membershipType] * 100,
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

            const payment = new Payment({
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
        } catch (error) {
            res.status(500).json({ message: getErrorMessage(error) });
        }
    },
);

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
        const isWebhookValid = validateWebhookSignature(
            JSON.stringify(req.body),
            webhookSignature,
            secret,
        );

        if (!isWebhookValid) {
            return res
                .status(400)
                .json({ message: "Webhook signature not valid!" });
        }

        // Update payment status
        // Update User to premium

        const paymentDetails = req.body.payload.payment.entity;
        console.log(paymentDetails, "paymentDetails");

        const payment = await Payment.findOne({
            orderId: paymentDetails.order_id,
        });

        if (!payment) {
            throw new Error("Error in finding payment");
        }
        payment.status = paymentDetails.status;

        await payment.save();

        const user = await User.findById({ _id: payment.userId });
        if (!user) {
            throw new Error("Error in finding user");
        }
        user.isPremium = true;
        user.membershipType = payment.notes?.membershipType;

        await user.save();

        return res
            .status(200)
            .json({ message: "Webhook received successfully" });
    } catch (error) {
        res.status(500).json({ message: getErrorMessage(error) });
    }
});

paymentRouter.get("/premium/verify", userAuth, async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            throw new Error("Error in finding user");
        }
        res.json({ isPremium: user.isPremium });
    } catch (error) {
        res.status(500).json({ message: getErrorMessage(error) });
    }
});

export default paymentRouter;
