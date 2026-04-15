import Message from "../models/Message.js";
import User from "../models/User.js";
import { onlineUsers } from "../socket/socketHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

/**
 * GET /api/messages/:userId
 * Fetch conversation history between the logged-in user and :userId.
 */
export const getMessages = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const myId = req.user._id;

        const otherUser = await User.findById(userId);
        if (!otherUser) {
            throw new ApiError(404, "User not found");
        }

        const messages = await Message.find({
            $or: [
                { senderId: myId, receiverId: userId },
                { senderId: userId, receiverId: myId },
            ],
        }).sort({ createdAt: 1 });

        res.json(new ApiResponse(200, messages, "Messages fetched successfully"));
    } catch (err) {
        next(err);
    }
};

/**
 * POST /api/messages/:userId
 * Send a message to :userId. Emits Socket.IO event if recipient is online.
 */
export const sendMessage = async (req, res, next) => {
    try {
        const { userId: receiverId } = req.params;
        const senderId = req.user._id;
        const { text, image } = req.body;

        if (!text && !image) {
            throw new ApiError(400, "Message must include text or an image");
        }

        const receiver = await User.findById(receiverId);
        if (!receiver) {
            throw new ApiError(404, "Recipient not found");
        }

        const message = await Message.create({ senderId, receiverId, text, image });

        // Emit real-time event if the recipient is online
        const receiverSocketId = onlineUsers.get(receiverId.toString());
        if (receiverSocketId) {
            req.io.to(receiverSocketId).emit("newMessage", message);
        }

        res.status(201).json(new ApiResponse(201, message, "Message sent"));
    } catch (err) {
        next(err);
    }
};
