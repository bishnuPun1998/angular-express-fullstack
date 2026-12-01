const contactRepository = require('../repositories/contact.repository');
const ApiError = require('../utils/api-error');
const { buildListQuery, buildMeta } = require('../utils/query-builder');
const { CATEGORIES, STATUSES } = require('../config/contact.constants');

// What clients are allowed to do with the list endpoint.
const LIST_CONFIG = {
    defaultLimit: 10,
    maxLimit: 100,

    searchable: ['name', 'email', 'subject', 'message'],

    sortable: ['createdAt', 'updatedAt', 'name', 'email', 'subject', 'category', 'status'],
    defaultSort: [{ field: 'createdAt', order: 'desc' }],

    filters: {
        status: { type: 'enum', values: STATUSES },
        category: { type: 'enum', values: CATEGORIES },
        email: { type: 'string', lowercase: true },
        createdAt: { type: 'dateRange' }
    }
};

const createContact = async (data) => {
    return await contactRepository.create(data);
};

// `input` is either req.body (POST /search) or req.query (GET /)
const getContacts = async (input) => {
    const query = buildListQuery(input, LIST_CONFIG);

    const { items, total } = await contactRepository.findPaginated(query);

    return {
        items,
        meta: buildMeta({
            page: query.page,
            limit: query.limit,
            total,
            applied: query.applied
        })
    };
};

const getContactById = async (id) => {
    const contact = await contactRepository.findById(id);

    if (!contact) {
        throw new ApiError(404, 'Contact not found');
    }

    return contact;
};

const updateContact = async (id, data) => {
    const contact = await contactRepository.update(id, data);

    if (!contact) {
        throw new ApiError(404, 'Contact not found');
    }

    return contact;
};

const deleteContact = async (id) => {
    const contact = await contactRepository.remove(id);

    if (!contact) {
        throw new ApiError(404, 'Contact not found');
    }

    return contact;
};

module.exports = {
    createContact,
    getContacts,
    getContactById,
    updateContact,
    deleteContact
};