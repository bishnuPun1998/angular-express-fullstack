const express = require('express');
const mongoose = require('mongoose');

const ApiError = require('../utils/api-error');

const {
    createContact,
    listContacts,
    searchContacts,
    getContact,
    updateContact,
    deleteContact
} = require('../controllers/contact.controller');

const {
    validateCreateContact,
    validateUpdateContact
} = require('../middleware/contact.validation');

const router = express.Router();

// Reject malformed ids before they reach the database
router.param('id', (req, res, next, id) => {
    if (!mongoose.isObjectIdOrHexString(id)) {
        return next(new ApiError(400, 'Invalid contact id'));
    }
    next();
});

// LIST with JSON payload  (declared before "/:id" so "search" isn't treated as an id)
router.post('/search', searchContacts);

// LIST with query string  +  CREATE
router.route('/')
    .get(listContacts)
    .post(validateCreateContact, createContact);

// READ / UPDATE / DELETE one
router.route('/:id')
    .get(getContact)
    .patch(validateUpdateContact, updateContact)
    .delete(deleteContact);

module.exports = router;
