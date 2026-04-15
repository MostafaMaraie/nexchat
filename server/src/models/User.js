import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: [true, "Username is required"],
            unique: true,
            trim: true,
            minlength: [3, "Username must be at least 3 characters"],
            maxlength: [20, "Username must be at most 20 characters"],
            // Only letters, numbers, underscores — no spaces or special chars
            match: [/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"],
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            trim: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [6, "Password must be at least 6 characters"],
            // Never send the password field in any query response by default
            select: false,
        },

        profilePic: {
            type: String,
            default: "", // Will hold a URL (Cloudinary or UI Avatar fallback)
        },

        // Populated by Socket.IO — not stored in DB, kept in memory via onlineUsers Map
        // This field is intentionally omitted from the schema.
        // Online status is derived from the Socket.IO onlineUsers Map at runtime.
    },
    {
        timestamps: true, // Adds createdAt and updatedAt automatically
    }
);

// ─── Pre-save hook: hash password before storing ──────────────────────────────
// Only runs when the password field has actually been modified.
// This prevents re-hashing an already-hashed password on profile updates.
//
// NOTE: In Mongoose 8+, async pre-hooks are promise-based. Mongoose awaits the
// returned promise and does NOT pass a `next` callback. Using `next` inside an
// async hook makes it `undefined`, causing "next is not a function" at runtime.
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    const salt = await bcrypt.genSalt(12); // 12 rounds — strong but not slow
    this.password = await bcrypt.hash(this.password, salt);
});

// ─── Instance method: compare a plain-text password against the stored hash ───
userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

// ─── Instance method: return a safe user object (no password, no __v) ─────────
// Called before sending user data to the client so the password hash
// is NEVER accidentally included even if select:false is bypassed.
userSchema.methods.toSafeObject = function () {
    const obj = this.toObject({ virtuals: true });
    delete obj.password;
    delete obj.__v;
    return obj;
};

// ─── Virtual: generate a fallback avatar URL if no profilePic is set ──────────
// Uses UI Avatars — a free service that generates initials-based avatars.
// This means every user always has a profile picture, improving UI quality.
userSchema.virtual("avatarUrl").get(function () {
    if (this.profilePic) return this.profilePic;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(this.username)}&background=3b82f6&color=fff&size=128`;
});

const User = mongoose.model("User", userSchema);

export default User;
