import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
    {
        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        receiverId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        text: {
            type: String,
            trim: true,
            maxlength: [2000, "Message cannot exceed 2000 characters"],
        },
        image: {
            type: String, // URL (Cloudinary or base64 data URL)
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// At least one of text or image must be present
messageSchema.pre("validate", function (next) {
    if (!this.text && !this.image) {
        this.invalidate("text", "Message must have either text or an image");
    }
    next();
});

const Message = mongoose.model("Message", messageSchema);

export default Message;
