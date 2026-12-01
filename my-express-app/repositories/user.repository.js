const User = require('../models/user.model');


// GET ALL USERS
const findAll = async () => {
    return await User.find();
};


// GET USER BY ID
const findById = async (id) => {
    return await User.findById(id);
};


// GET USER BY EMAIL
const findByEmail = async (email) => {
    return await User.findOne({ email });
};


// CREATE USER
const create = async (userData) => {
    return await User.create(userData);
};


// UPDATE USER
const update = async (id, userData) => {
    return await User.findByIdAndUpdate(
        id,
        userData,
        {
            new: true,
            runValidators: true
        }
    );
};


// DELETE USER
const remove = async (id) => {
    return await User.findByIdAndDelete(id);
};


module.exports = {
    findAll,
    findById,
    findByEmail,
    create,
    update,
    remove
};