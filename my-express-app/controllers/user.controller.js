const userService = require('../services/user.service');


// GET USERS PAGE
const getUsers = async (req, res, next) => {

    try {

        const users = await userService.getUsers();

        console.log('Users from database:');
        console.log(users);

        res.render('users', {
            title: 'Users',
            users: users,
            user: null,
            editMode: false
        });

    } catch (error) {

        next(error);

    }
};


// VIEW USER
const getUserById = async (req, res, next) => {

    try {

        const user = await userService.getUserById(
            req.params.id
        );

        res.render('user-detail', {
            title: 'User Details',
            user: user
        });

    } catch (error) {

        next(error);

    }
};


// CREATE USER
const createUser = async (req, res, next) => {

    try {

        console.log('Creating user:');
        console.log(req.body);

        await userService.createUser(req.body);

        res.redirect('/users');

    } catch (error) {

        next(error);

    }
};


// UPDATE USER
const updateUser = async (req, res, next) => {

    try {

        console.log('Updating user:', req.params.id);
        console.log(req.body);

        await userService.updateUser(
            req.params.id,
            req.body
        );

        res.redirect('/users');

    } catch (error) {

        next(error);

    }
};


// DELETE USER
const deleteUser = async (req, res, next) => {

    try {

        console.log('Deleting user:', req.params.id);

        await userService.deleteUser(
            req.params.id
        );

        res.redirect('/users');

    } catch (error) {

        next(error);

    }
};


module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};