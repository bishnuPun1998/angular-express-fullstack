require('dotenv').config();

const connectDatabase = require('../config/database');
const Product = require('../models/product.model');

const seedProduct = async () => {
    try {
        await connectDatabase();

        const product = await Product.create({
            name: 'Dell Laptop',
            price: 85000,
            category: 'Electronics',
            description: 'Dell laptop for development'
        });

        console.log('Product inserted successfully:');
        console.log(product);

        process.exit(0);
    } catch (error) {
        console.error('Product seed failed:', error.message);
        process.exit(1);
    }
};

seedProduct();