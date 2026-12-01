const ApiError = require('../utils/api-error');

// Unknown /api/... route -> JSON 404
const apiNotFound = (req, res, next) => {
    next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Every error under /api becomes a consistent JSON body:
//   { success: false, message: '...', errors?: [{ field, message }] }
const apiErrorHandler = (err, req, res, next) => {
    let status = err.statusCode || err.status || 500;
    let message = err.message;
    let errors = err instanceof ApiError ? err.errors : null;

    if (err.name === 'ValidationError' && err.errors && !(err instanceof ApiError)) {
        // Mongoose schema validation
        status = 422;
        message = 'Validation failed';
        errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    } else if (err.name === 'CastError') {
        status = 400;
        message = `Invalid value for "${err.path}"`;
    } else if (err.code === 11000) {
        status = 409;
        message = 'Duplicate value';
    } else if (err.type === 'entity.parse.failed') {
        status = 400;
        message = 'Malformed JSON in request body';
    }

    if (status >= 500) {
        console.error(err);
        if (process.env.NODE_ENV === 'production') message = 'Internal server error';
    }

    res.status(status).json({
        success: false,
        message,
        ...(errors ? { errors } : {})
    });
};

module.exports = { apiNotFound, apiErrorHandler };
