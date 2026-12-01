const express = require('express');
const router = express.Router();

const userService = require('../services/user.service');

// GET ALL USERS
router.get('/', async (req, res, next) => {
    try {
        const users = await userService.getUsers();
        console.log("all user:",users);
        res.status(200).json({
            success: true,
            message: 'Users fetched successfully',
            data: users
        });
        console.log("all res:",res);


    } catch (error) {
        next(error);
    }
}); 

module.exports = router;