import api from "./api.js";

/**
 * POST /api/invite — generate a new invite link for the logged-in user.
 * Returns { data: { link: "http://..." } }
 */
export const createInviteLink = () => api.post("/invite");

/**
 * GET /api/invite/:token — validate a token and get the inviter's info.
 * Public — no auth cookie required.
 */
export const fetchInvite = (token) => api.get(`/invite/${token}`);
