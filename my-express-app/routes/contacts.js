const express = require('express');

const { CATEGORIES, STATUSES } = require('../config/contact.constants');

const router = express.Router();

// PAGE  GET /contacts  — only renders the shell; all data goes through /api/contacts
router.get('/', (req, res) => {
    res.render('contacts', {
        title: 'Contacts',
        categories: CATEGORIES,
        statuses: STATUSES
    });
});

module.exports = router;
