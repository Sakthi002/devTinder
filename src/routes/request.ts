import express, { type Response, Request } from "express";
const requestRouter = express.Router();

import { userAuth } from "../middlewares/auth";
import { ConnectionRequest } from "../models/connectionRequest";
import User from "../models/user";

import { sendMail } from "../utils/sendEmail";
import { getErrorMessage } from "../utils/errors";

requestRouter.post(
    "/request/send/:status/:toUserId",
    userAuth,
    async (req: Request, res: Response) => {
        try {
            const user = req.user;
            if (!user) {
                throw new Error("User not found");
            }
            const fromUserId = user._id;
            const toUserId = req.params.toUserId;
            const status = req.params.status;

            // Edge Cases
            // 1. Should work only for interested and ignored
            if (status !== "interested" && status !== "ignored") {
                return res.status(400).json({ message: "Invalid status type" });
            }

            // 2. toUserId should be present in the DB
            const toUser = await User.findById(toUserId);

            if (!toUser) {
                return res.status(400).json({ message: "Invalid user" });
            }
            // 3. Already connection should not exist between from adn to user
            const connectionExists = await ConnectionRequest.findOne({
                $or: [
                    { fromUserId, toUserId },
                    { fromUserId: toUserId, toUserId: fromUserId },
                ],
            });

            if (connectionExists) {
                return res
                    .status(400)
                    .json({ message: "Connection already exists" });
            }

            // 4. Request should not to be made to same from user
            // Logic written in Schema

            const connectionRequest = new ConnectionRequest({
                fromUserId,
                toUserId,
                status,
            });

            await connectionRequest.save();

            if (status === "interested") {
                try {
                    const emailRes = await sendMail({
                        to: toUser.emailId,
                        subject: "New connection request on DevTinder",
                        html: `<p><b>${user.firstName}</b> is interested in connecting with you on DevTinder.</p>`,
                        text: `${user.firstName} is interested in connecting with you on DevTinder.`,
                    });
                    console.log("Email sent:", emailRes); // { id: '...' }
                } catch (err) {
                    console.error("Email failed:", err);
                }
            }

            res.json({
                message: "Connection request sent",
                data: connectionRequest,
            });
        } catch (err) {
            res.status(500).json({
                message: `ERROR : ${getErrorMessage(err)}`,
            });
        }
    },
);

requestRouter.post(
    "/request/review/:status/:requestId",
    userAuth,
    async (req, res) => {
        try {
            // 1. request status must be intrested
            // 2. toUserId of request should loogedIn user Id
            // 3. Only acccepted and rejected status allowed
            // 4. requestId should be valid

            const loggedInUser = req.user;
            if (!loggedInUser) {
                throw new Error("User not found");
            }
            const { status, requestId } = req.params;

            if (status !== "accepted" && status !== "rejected") {
                return res.status(400).json({ message: "Status not allowed" });
            }

            const connectionRequest = await ConnectionRequest.findOne({
                _id: requestId,
                toUserId: loggedInUser._id,
                status: "interested",
            });

            if (!connectionRequest) {
                return res
                    .status(404)
                    .json({ message: `Connection request not found` });
            }

            connectionRequest.status = status;

            const data = await connectionRequest.save();

            res.json({ message: `Connection request ${status}`, data });
        } catch (err) {
            res.status(500).json({
                message: `ERROR : ${getErrorMessage(err)}`,
            });
        }
    },
);

export default requestRouter;
