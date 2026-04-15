import crypto from "crypto";
import InviteToken from "../models/InviteToken.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

/**
 * POST /api/invite
 * Generate a new invite link for the currently authenticated user.
 * Each call creates a fresh token — old ones stay valid until they expire.
 */
export const createInvite = async (req, res, next) => {
    try {
        const token = crypto.randomBytes(16).toString("hex");
        await InviteToken.create({ token, createdBy: req.user._id });

        // Use the Origin header sent by the browser so the link contains the actual
        // address the user opened the app from (e.g. http://192.168.x.x:5173 on LAN).
        // Fall back to CLIENT_URL for server-side / curl requests.
        const clientBase = req.headers.origin || process.env.CLIENT_URL;
        const link = `${clientBase}/join/${token}`;
        res.status(201).json(new ApiResponse(201, { link }, "Invite link created"));
    } catch (err) {
        next(err);
    }
};

/**
 * GET /api/invite/:token
 * Public — validate a token and return the inviter's display info.
 * Called by the InvitePage before showing the landing screen.
 */
export const getInvite = async (req, res, next) => {
    try {
        const { token } = req.params;

        const invite = await InviteToken.findOne({
            token,
            expiresAt: { $gt: new Date() },
        }).populate("createdBy", "username profilePic _id");

        if (!invite) {
            throw new ApiError(404, "This invite link is invalid or has expired.");
        }

        const { createdBy } = invite;

        // Mirror the same avatarUrl fallback logic as User.js virtual
        const avatarUrl =
            createdBy.profilePic ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(createdBy.username)}&background=3b82f6&color=fff&size=128`;

        res.json(
            new ApiResponse(
                200,
                {
                    inviterId: createdBy._id,
                    inviterUsername: createdBy.username,
                    inviterAvatarUrl: avatarUrl,
                },
                "Valid invite"
            )
        );
    } catch (err) {
        next(err);
    }
};
