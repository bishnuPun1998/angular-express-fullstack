const productRepository = require('../repositories/product.repository');

const getProducts = async () => {
    return await productRepository.findAll();
};

const getProductById = async (id) => {
    const product = await productRepository.findById(id);

    if (!product) {
        throw new Error('Product not found');
    }

    return product;
};

const createProduct = async (productData) => {

    const product = {
        id: Date.now().toString(),

        name: productData.name,

        price: Number(productData.price),

        category: productData.category,

        description: productData.description || '',

        createdAt: new Date().toISOString(),

        updatedAt: new Date().toISOString()
    };

    return await productRepository.create(product);
};

const updateProduct = async (id, productData) => {

    const existingProduct =
        await productRepository.findById(id);

    if (!existingProduct) {
        throw new Error('Product not found');
    }

    const updateData = {
        name: productData.name,
        price: Number(productData.price),
        category: productData.category,
        description: productData.description
    };

    return await productRepository.update(
        id,
        updateData
    );
};

const deleteProduct = async (id) => {

    const existingProduct =
        await productRepository.findById(id);

    if (!existingProduct) {
        throw new Error('Product not found');
    }

    return await productRepository.remove(id);
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};