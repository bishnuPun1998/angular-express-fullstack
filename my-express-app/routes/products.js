const express = require('express');

const {
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    editProduct
} = require('../controllers/product.controller');

const router = express.Router();

// READ
router.get('/', getProducts);

// EDIT
router.get('/edit/:id', editProduct);

// CREATE
router.post('/', createProduct);

// UPDATE
router.post('/update/:id', updateProduct);

// DELETE
router.post('/delete/:id', deleteProduct);

module.exports = router;