// Error that carries an HTTP status code (and optional field-level details).
class ApiError extends Error {
    constructor(statusCode, message, errors = null) {
        super(message);
        this.name = 'ApiError';
        this.statusCode = statusCode;
        this.errors = errors;
    }
}

module.exports = ApiError;