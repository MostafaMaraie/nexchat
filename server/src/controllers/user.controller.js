import User from "../models/User.js";
import { onlineUsers } from "../socket/socketHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

/**
 * GET /api/users
 * Returns all users except the authenticated user, with their online status.
 */
export const getUsers = async (req, res, next) => {
    try {
        const users = await User.find({ _id: { $ne: req.user._id } }).sort({ username: 1 });

        const usersWithStatus = users.map((user) => {
            const obj = user.toSafeObject();
            obj.isOnline = onlineUsers.has(user._id.toString());
            return obj;
        });

        res.json(new ApiResponse(200, usersWithStatus, "Users fetched successfully"));
    } catch (err) {
        next(err);
    }
};
