import jwt from "jsonwebtoken";

/**
 * Signs a JWT and attaches it to the response as an httpOnly cookie.
 *
 * httpOnly  → JS cannot read it (XSS protection)
 * secure    → Only sent over HTTPS in production
 * sameSite  → "strict" prevents it being sent on cross-site requests (CSRF protection)
 *
 * @param {object} res   - Express response object
 * @param {string} userId - MongoDB _id of the authenticated user
 * @returns {string} The signed JWT (also returned so callers can inspect it in tests)
 */
const generateToken = (res, userId) => {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: "7d",
    });

    res.cookie("jwt", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
    });

    return token;
};

export default generateToken;
