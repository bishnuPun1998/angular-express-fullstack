const fs = require('fs').promises;
const path = require('path');

const filePath = path.join(__dirname, '../data/products.json');

const readProducts = async () => {
    const data = await fs.readFile(filePath, 'utf-8');

    return JSON.parse(data);
};

const writeProducts = async (products) => {
    await fs.writeFile(
        filePath,
        JSON.stringify(products, null, 2)
    );
};

// CREATE
const create = async (product) => {
    const products = await readProducts();

    products.push(product);

    await writeProducts(products);

    return product;
};

// READ ALL
const findAll = async () => {
    return await readProducts();
};

// READ ONE
const findById = async (id) => {
    const products = await readProducts();

    return products.find(product => product.id === id);
};

// UPDATE
const update = async (id, productData) => {
    const products = await readProducts();

    const index = products.findIndex(
        product => product.id === id
    );

    if (index === -1) {
        return null;
    }

    products[index] = {
        ...products[index],
        ...productData,
        updatedAt: new Date().toISOString()
    };

    await writeProducts(products);

    return products[index];
};

// DELETE
const remove = async (id) => {
    const products = await readProducts();

    const index = products.findIndex(
        product => product.id === id
    );

    if (index === -1) {
        return null;
    }

    const deletedProduct = products[index];

    products.splice(index, 1);

    await writeProducts(products);

    return deletedProduct;
};

module.exports = {
    create,
    findAll,
    findById,
    update,
    remove
};