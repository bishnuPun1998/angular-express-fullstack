const contactService = require('../services/contact.service');

// CREATE   POST /api/contacts
const createContact = async (req, res, next) => {
    try {
        const contact = await contactService.createContact(req.body);

        res.status(201).json({
            success: true,
            message: 'Thanks! Your message has been submitted.',
            data: contact
        });
    } catch (error) {
        next(error);
    }
};

// LIST (query string)   GET /api/contacts?page=1&limit=10&sort=createdAt:desc&status=new
const listContacts = async (req, res, next) => {
    try {
        const { items, meta } = await contactService.getContacts(req.query);

        res.json({ success: true, data: items, meta });
    } catch (error) {
        next(error);
    }
};

// LIST (JSON payload)   POST /api/contacts/search
const searchContacts = async (req, res, next) => {
    try {
        const { items, meta } = await contactService.getContacts(req.body);

        res.json({ success: true, data: items, meta });
    } catch (error) {
        next(error);
    }
};

// READ ONE   GET /api/contacts/:id
const getContact = async (req, res, next) => {
    try {
        const contact = await contactService.getContactById(req.params.id);

        res.json({ success: true, data: contact });
    } catch (error) {
        next(error);
    }
};

// UPDATE   PATCH /api/contacts/:id
const updateContact = async (req, res, next) => {
    try {
        const contact = await contactService.updateContact(req.params.id, req.body);

        res.json({ success: true, message: 'Contact updated', data: contact });
    } catch (error) {
        next(error);
    }
};

// DELETE   DELETE /api/contacts/:id
const deleteContact = async (req, res, next) => {
    try {
        const contact = await contactService.deleteContact(req.params.id);

        res.json({ success: true, message: 'Contact deleted', data: contact });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createContact,
    listContacts,
    searchContacts,
    getContact,
    updateContact,
    deleteContact
};
