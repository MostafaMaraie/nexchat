/**
 * Custom error class for structured API errors.
 * Extends the native Error so it can be thrown like any JS error,
 * but also carries an HTTP status code and a flag for easy detection.
 */
class ApiError extends Error {
    constructor(statusCode, message, errors = [], stack = "") {
        super(message);
        this.statusCode = statusCode;
        this.message = message;
        this.success = false;
        this.errors = errors;

        if (stack) {
            this.stack = stack;
        } else {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

export default ApiError;
