const express = require('express');

const {
    getUserById,
    createUser,
    updateUser,
    deleteUser
} = require('../controllers/user.controller');

const userService = require('../services/user.service');

const router = express.Router();


// GET ALL USERS
router.get('/', async function (req, res, next) {

    try {

        const users = await userService.getUsers();

        console.log('Users from database:');
        
        res.render('users', {
            title: 'Users',
            users: users
        });

    } catch (error) {

        console.error('Error fetching users:', error);

        next(error);

    }
});


// GET USER BY ID
router.get('/:id', getUserById);


// CREATE USER
router.post('/', async function (req, res, next) {

    try {

        console.log('Form data:');
        console.log(req.body);

        const user = await userService.createUser(req.body);

        console.log('Created user:');
        console.log(user);

        // Redirect back to users page
        res.redirect('/users');

    } catch (error) {

        console.error('Error creating user:', error);

        next(error);
    }

});


//EDIT USER
router.get('/edit/:id', async function (req, res, next) {

    try {

        const users = await userService.getUsers();

        const user = await userService.getUserById(
            req.params.id
        );

        res.render('users', {
            title: 'Update User',
            users: users,
            user: user,
            editMode: true
        });

    } catch (error) {

        next(error);

    }

});


router.post('/update/:id', async function (req, res, next) {
    try {
        await userService.updateUser(
            req.params.id,
            req.body
        );

        res.redirect('/users');
    } catch (error) {
        next(error);
    }
});

// VIEW USER
router.get('/view/:id', async function (req, res, next) {
    try {
        const user = await userService.getUserById(req.params.id);

        res.render('user-detail', {
            title: 'User Details',
            user: user
        });
    } catch (error) {
        next(error);
    }
});


// DELETE USER
router.post('/delete/:id', async function (req, res, next) {
    try {
        await userService.deleteUser(req.params.id);

        res.redirect('/users');
    } catch (error) {
        next(error);
    }
});

module.exports = router;