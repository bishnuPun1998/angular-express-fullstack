require('dotenv').config();

const connectDatabase = require('../config/database'); 
const User = require('../models/user.model');

const seedUser = async () => {
    try {
        await connectDatabase();

        const existingUser = await User.findOne({
            email: 'bishnu@example.com'
        });

        if (existingUser) {
            console.log('Bishnu Pun already exists. No data inserted.');
            process.exit(0);
        }

        await User.create({
            name: 'Bishnu Pun',
            email: 'bishnu@example.com',
            password: '123456'
        });

        console.log('Bishnu Pun inserted successfully.');

        process.exit(0);
    } catch (error) {
        console.error('Seed failed:', error.message);
        process.exit(1);
    }
};

seedUser();