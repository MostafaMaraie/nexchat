import mongoose from "mongoose";

/**
 * Connects to MongoDB using the URI in the environment variable.
 * Called once at server startup — if it fails the process exits
 * so the app is never left in a broken half-connected state.
 *
 * Connection events are logged so developers can see connection
 * lifecycle in the console without adding extra debuggers.
 */
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`✅ MongoDB connected: ${conn.connection.host}`);

        // Log meaningful lifecycle events for observability
        mongoose.connection.on("disconnected", () => {
            console.warn("⚠️  MongoDB disconnected");
        });

        mongoose.connection.on("reconnected", () => {
            console.log("♻️  MongoDB reconnected");
        });
    } catch (error) {
        console.error(`❌ MongoDB connection error: ${error.message}`);
        process.exit(1);
    }
};

export default connectDB;
