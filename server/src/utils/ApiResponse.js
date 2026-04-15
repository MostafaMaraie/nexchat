/**
 * Standard API response wrapper.
 * Every successful response from the server will follow this shape:
 * { statusCode, data, message, success }
 *
 * This keeps the API contract predictable for the frontend.
 */
class ApiResponse {
    constructor(statusCode, data, message = "Success") {
        this.statusCode = statusCode;
        this.data = data;
        this.message = message;
        this.success = statusCode < 400;
    }
}

export default ApiResponse;
