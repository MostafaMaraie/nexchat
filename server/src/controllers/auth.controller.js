import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import generateToken from "../utils/generateToken.js";

// ─── Register ─────────────────────────────────────────────────────────────────
/**
 * POST /api/auth/register
 * Creates a new user account, issues a JWT cookie, returns safe user object.
 */
export const register = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;

        // Basic presence check — Mongoose validators handle format/length
        if (!username || !email || !password) {
            throw new ApiError(400, "Username, email, and password are required.");
        }

        // Check for existing users — give specific messages for better UX
        const existingEmail = await User.findOne({ email });
        if (existingEmail) throw new ApiError(409, "An account with this email already exists.");

        const existingUsername = await User.findOne({ username });
        if (existingUsername) throw new ApiError(409, "This username is already taken.");

        // Create the user — password hashing happens in the pre-save hook
        const user = await User.create({ username, email, password });

        // Issue JWT cookie
        generateToken(res, user._id);

        return res
            .status(201)
            .json(new ApiResponse(201, user.toSafeObject(), "Account created successfully."));
    } catch (error) {
        // Mongoose validation errors have a specific shape
        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors).map((e) => e.message);
            return next(new ApiError(400, messages[0]));
        }
        next(error);
    }
};

// ─── Login ────────────────────────────────────────────────────────────────────
/**
 * POST /api/auth/login
 * Authenticates an existing user and issues a JWT cookie.
 */
export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            throw new ApiError(400, "Email and password are required.");
        }

        // Must explicitly select password since it has select:false on the schema
        const user = await User.findOne({ email }).select("+password");

        if (!user || !(await user.comparePassword(password))) {
            // Use the same generic message for both cases — prevents user enumeration attacks
            throw new ApiError(401, "Invalid email or password.");
        }

        generateToken(res, user._id);

        return res
            .status(200)
            .json(new ApiResponse(200, user.toSafeObject(), "Logged in successfully."));
    } catch (error) {
        next(error);
    }
};

// ─── Logout ───────────────────────────────────────────────────────────────────
/**
 * POST /api/auth/logout
 * Clears the JWT cookie — effectively logging the user out.
 */
export const logout = (req, res) => {
    res.cookie("jwt", "", {
        httpOnly: true,
        expires: new Date(0), // Expire the cookie immediately
    });

    return res.status(200).json(new ApiResponse(200, null, "Logged out successfully."));
};

// ─── Get current user ─────────────────────────────────────────────────────────
/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 * Protected by the `protect` middleware — req.user is guaranteed to exist.
 */
export const getMe = async (req, res, next) => {
    try {
        // req.user is set by the protect middleware, no extra DB call needed
        return res
            .status(200)
            .json(new ApiResponse(200, req.user.toSafeObject(), "User profile fetched."));
    } catch (error) {
        next(error);
    }
};
