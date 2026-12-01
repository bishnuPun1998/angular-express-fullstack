const productService =
    require('../services/product.service');

// READ
const getProducts = async (req, res, next) => {
    try {
        const products =
            await productService.getProducts();

        res.render('products', {
            title: 'Products',
            products: products,
            product: null,
            editMode: false
        });

    } catch (error) {
        next(error);
    }
};

// CREATE
const createProduct = async (req, res, next) => {
    try {

        await productService.createProduct(req.body);

        res.redirect('/products');

    } catch (error) {
        next(error);
    }
};

// UPDATE
const updateProduct = async (req, res, next) => {
    try {

        await productService.updateProduct(
            req.params.id,
            req.body
        );

        res.redirect('/products');

    } catch (error) {
        next(error);
    }
};

// DELETE
const deleteProduct = async (req, res, next) => {
    try {

        await productService.deleteProduct(
            req.params.id
        );

        res.redirect('/products');

    } catch (error) {
        next(error);
    }
};

// EDIT PAGE
const editProduct = async (req, res, next) => {
    try {

        const products =
            await productService.getProducts();

        const product =
            await productService.getProductById(
                req.params.id
            );

        res.render('products', {
            title: 'Update Product',
            products: products,
            product: product,
            editMode: true
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    editProduct
};