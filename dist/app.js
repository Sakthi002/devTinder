"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const socket_1 = __importDefault(require("./utils/socket"));
const database_1 = __importDefault(require("./config/database"));
const auth_1 = __importDefault(require("./routes/auth"));
const profile_1 = __importDefault(require("./routes/profile"));
const request_1 = __importDefault(require("./routes/request"));
const user_1 = __importDefault(require("./routes/user"));
const payment_1 = __importDefault(require("./routes/payment"));
const chat_1 = __importDefault(require("./routes/chat"));
require("./utils/cronJobs");
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
app.use((0, cors_1.default)({
    origin: ["http://localhost:5173", "https://sakthivelmunusami.in"],
    credentials: true,
}));
app.use("/", auth_1.default);
app.use("/", profile_1.default);
app.use("/", request_1.default);
app.use("/", user_1.default);
app.use("/", payment_1.default);
app.use("/", chat_1.default);
const server = http_1.default.createServer(app);
(0, socket_1.default)(server);
(0, database_1.default)()
    .then(() => {
    console.log("Database connected successfully");
    const PORT = process.env.PORT || 3000;
    server.listen(PORT, () => {
        console.log(`Server running successfully at port ${PORT}!!!!!!!!!!!`);
    });
})
    .catch((e) => {
    console.error("Error::Not connected to Database", e);
});
//# sourceMappingURL=app.js.map