var express = require('express');

var router = express.Router();

const userService = require('../services/user.service');


router.get('/', async function (req, res, next) {

    try {

        const users = await userService.getUsers();

        console.log('Users from database:');
        console.log(users);

        res.render('index', {
            title: 'Express',
            users: users
        });

    } catch (error) {

        console.error('Error fetching users:', error);

        next(error);

    }

});


router.get('/index', async function (req, res, next) {

    try {

        const users = await userService.getUsers();

        console.log('Users from database2:');
        console.log(users);

        res.render('index', {
            title: 'Express',
            users: users
        });

    } catch (error) {

        console.error('Error fetching users:', error);

        next(error);

    }

});


module.exports = router;