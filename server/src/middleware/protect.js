import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

/**
 * Protect middleware — guards any route that requires authentication.
 *
 * Reads the JWT from the httpOnly cookie (set at login/register),
 * verifies it, fetches the user from DB, and attaches them to req.user.
 * Any controller after this middleware can safely use req.user.
 */
const protect = async (req, res, next) => {
    try {
        const token = req.cookies?.jwt;

        if (!token) {
            throw new ApiError(401, "Not authenticated. Please log in.");
        }

        // Verify the token — throws if expired or tampered
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch the user (minus password) and attach to the request
        const user = await User.findById(decoded.userId).select("-password");

        if (!user) {
            throw new ApiError(401, "User belonging to this token no longer exists.");
        }

        req.user = user;
        next();
    } catch (error) {
        // JsonWebTokenError or TokenExpiredError from jwt.verify
        if (error.name === "JsonWebTokenError") {
            return next(new ApiError(401, "Invalid token. Please log in again."));
        }
        if (error.name === "TokenExpiredError") {
            return next(new ApiError(401, "Session expired. Please log in again."));
        }
        next(error);
    }
};

export default protect;
