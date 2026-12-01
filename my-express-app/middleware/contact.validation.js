const ApiError = require('../utils/api-error');
const { CATEGORIES, STATUSES } = require('../config/contact.constants');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RULES = {
    name:     { type: 'text',  min: 2, max: 100 },
    email:    { type: 'email', max: 254 },
    subject:  { type: 'text',  min: 3, max: 150 },
    message:  { type: 'text',  min: 10, max: 2000 },
    category: { type: 'enum',  values: CATEGORIES },
    status:   { type: 'enum',  values: STATUSES }
};

// Returns an error string, or null when the value is fine.
const checkField = (field, value) => {
    const rule = RULES[field];

    if (typeof value !== 'string') return `${field} must be a string`;

    const v = value.trim();

    if (rule.type === 'enum') {
        return rule.values.includes(v) ? null : `${field} must be one of: ${rule.values.join(', ')}`;
    }

    if (!v) return `${field} is required`;
    if (rule.min && v.length < rule.min) return `${field} must be at least ${rule.min} characters`;
    if (v.length > rule.max) return `${field} must be at most ${rule.max} characters`;
    if (rule.type === 'email' && !EMAIL_RE.test(v)) return 'email must be a valid email address';

    return null;
};

/**
 * Builds a middleware that:
 *  - keeps ONLY whitelisted fields (no mass-assignment, e.g. nobody can set `status` on create)
 *  - validates them
 *  - replaces req.body with the cleaned data
 */
const buildValidator = ({ required, optional }) => (req, res, next) => {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    const data = {};
    const errors = [];

    for (const field of [...required, ...optional]) {
        const value = body[field];
        const missing = value === undefined || value === null || value === '';

        if (missing) {
            if (required.includes(field)) errors.push({ field, message: `${field} is required` });
            continue;
        }

        const problem = checkField(field, value);

        if (problem) errors.push({ field, message: problem });
        else data[field] = value.trim();
    }

    if (!required.length && !errors.length && Object.keys(data).length === 0) {
        errors.push({ field: null, message: 'Provide at least one field to update' });
    }

    if (errors.length) {
        return next(new ApiError(422, 'Validation failed', errors));
    }

    req.body = data;
    next();
};

// POST /api/contacts
const validateCreateContact = buildValidator({
    required: ['name', 'email', 'subject', 'message'],
    optional: ['category']
});

// PATCH /api/contacts/:id
const validateUpdateContact = buildValidator({
    required: [],
    optional: ['name', 'email', 'subject', 'message', 'category', 'status']
});

module.exports = { validateCreateContact, validateUpdateContact };
