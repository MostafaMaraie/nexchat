import ApiError from "../utils/ApiError.js";

/**
 * Global Express error handler.
 * Must be registered LAST among all app.use() calls (4 parameters = error handler).
 *
 * Catches both our custom ApiError throws and unexpected runtime errors,
 * and always returns a consistent JSON error shape to the client.
 */
const errorHandler = (err, req, res, next) => {
    let error = err;

    // If it's not already an ApiError, wrap it
    if (!(error instanceof ApiError)) {
        const statusCode = error.statusCode || 500;
        const message = error.message || "Internal Server Error";
        error = new ApiError(statusCode, message, error?.errors || [], err.stack);
    }

    const response = {
        statusCode: error.statusCode,
        message: error.message,
        success: false,
        errors: error.errors,
        ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
    };

    return res.status(error.statusCode).json(response);
};

export default errorHandler;
