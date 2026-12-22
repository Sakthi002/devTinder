"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_cron_1 = __importDefault(require("node-cron"));
const date_fns_1 = require("date-fns");
const connectionRequest_1 = require("../models/connectionRequest");
const sendEmail_1 = require("./sendEmail");
// 8:00 AM every day, India time. For testing, temporarily use "* * * * *".
node_cron_1.default.schedule("0 8 * * *", async () => {
    try {
        const yesterday = (0, date_fns_1.subDays)(new Date(), 1);
        const start = (0, date_fns_1.startOfDay)(yesterday);
        const end = (0, date_fns_1.endOfDay)(yesterday);
        const pendingRequests = await connectionRequest_1.ConnectionRequest.find({
            status: "interested",
            createdAt: { $gte: start, $lte: end },
        }).populate("toUserId", "firstName emailId");
        const emailIds = [
            ...new Set(pendingRequests
                .map((item) => item.toUserId?.emailId)
                .filter((email) => email !== undefined)),
        ];
        console.log(`[cron] ${emailIds.length} users with pending requests`);
        for (const email of emailIds) {
            // one at a time, waits for each
            try {
                await (0, sendEmail_1.sendMail)({
                    to: email,
                    subject: "You have pending connection requests on DevTinder",
                    html: `<p>You have new connection requests waiting on DevTinder.</p>
                   <p><a href="https://sakthivelmunusami.in/requests">Review them now</a></p>`,
                    text: "You have new connection requests waiting on DevTinder: https://sakthivelmunusami.in/requests",
                });
                console.log(`[cron] Email sent to ${email}`);
            }
            catch (err) {
                console.error(`[cron] Email failed for ${email}:`, err);
            }
        }
    }
    catch (err) {
        console.error("[cron] Job failed:", err);
    }
}, { timezone: "Asia/Kolkata" });
//# sourceMappingURL=cronJobs.js.map