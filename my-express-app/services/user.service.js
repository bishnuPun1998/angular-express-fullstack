const userRepository = require('../repositories/user.repository');


// GET ALL USERS
const getUsers = async () => {

    const users = await userRepository.findAll();

    return users;
};


// GET USER BY ID
const getUserById = async (id) => {

    const user = await userRepository.findById(id);

    if (!user) {
        throw new Error('User not found');
    }

    return user;
};


// CREATE USER
const createUser = async (userData) => {

    // Check duplicate email
    const existingUser = await userRepository.findByEmail(
        userData.email
    );

    if (existingUser) {
        throw new Error('Email already exists');
    }

    // Create user
    const user = await userRepository.create(userData);

    return user;
};


// UPDATE USER
const updateUser = async (id, userData) => {

    const existingUser = await userRepository.findById(id);

    if (!existingUser) {
        throw new Error('User not found');
    }

    const updatedUser = await userRepository.update(
        id,
        userData
    );

    return updatedUser;
};


// DELETE USER
const deleteUser = async (id) => {

    const existingUser = await userRepository.findById(id);

    if (!existingUser) {
        throw new Error('User not found');
    }

    await userRepository.remove(id);

    return {
        message: 'User deleted successfully'
    };
};


module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};