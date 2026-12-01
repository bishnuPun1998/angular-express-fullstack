const Contact = require('../models/contact.model');

// Case-insensitive ordering for text fields (so "adam" doesn't sort after "Zoe")
const COLLATION = { locale: 'en', strength: 2 };

const create = async (data) => {
    return await Contact.create(data);
};

const findPaginated = async ({ filter, sort, skip, limit }) => {
    const [items, total] = await Promise.all([
        Contact.find(filter).sort(sort).collation(COLLATION).skip(skip).limit(limit),
        Contact.countDocuments(filter)
    ]);

    return { items, total };
};

const findById = async (id) => {
    return await Contact.findById(id);
};

const update = async (id, data) => {
    return await Contact.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true
    });
};

const remove = async (id) => {
    return await Contact.findByIdAndDelete(id);
};

module.exports = {
    create,
    findPaginated,
    findById,
    update,
    remove
};
