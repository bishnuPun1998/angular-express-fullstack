require('dotenv').config();

const mongoose = require('mongoose');
const connectDatabase = require('../config/database');
const Contact = require('../models/contact.model');
const { CATEGORIES, STATUSES } = require('../config/contact.constants');

const NAMES = ['Aarav Sharma', 'Sita Gurung', 'Bikash Thapa', 'Anita Rai', 'Rohan Karki',
    'Maya Shrestha', 'Suresh Adhikari', 'Pooja Lama', 'Nabin Joshi', 'Kriti Poudel'];

const SUBJECTS = ['Pricing question', 'Problem logging in', 'Feature request', 'Partnership inquiry',
    'Invoice missing', 'Great service!', 'Delivery delay', 'Need a demo'];

// Appends 30 sample contacts spread across the last 30 days (does NOT delete anything).
const seedContacts = async () => {
    try {
        await connectDatabase();

        const DAY = 24 * 60 * 60 * 1000;

        const docs = Array.from({ length: 30 }, (_, i) => {
            const name = NAMES[i % NAMES.length];
            const subject = SUBJECTS[i % SUBJECTS.length];

            return {
                name,
                email: `${name.split(' ')[0].toLowerCase()}${i}@example.com`,
                subject,
                message: `Hello, this is sample message #${i + 1} regarding: ${subject}. Please get back to me.`,
                category: CATEGORIES[i % CATEGORIES.length],
                status: STATUSES[(i * 3) % STATUSES.length],
                createdAt: new Date(Date.now() - i * DAY)
            };
        });

        await Contact.insertMany(docs);

        console.log(`Inserted ${docs.length} contacts`);
        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error('Contact seed failed:', error.message);
        process.exit(1);
    }
};

seedContacts();
