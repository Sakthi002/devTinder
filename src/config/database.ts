import mongoose from "mongoose";

const connectDB = async () => {
    const dbUrl = process.env.DB_CONNECT_SECRET;
    if (!dbUrl) {
        throw Error("DB_CONNECT_SECRET is missing in .env");
    }
    await mongoose.connect(dbUrl);
};

export default connectDB;
