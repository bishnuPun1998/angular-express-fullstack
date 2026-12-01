const File = require('../models/file.model');

const create = async (fileData) => {
    return await File.create(fileData);
};

const findAll = async () => {
    return await File.find().sort({
        createdAt: -1
    });
};

const findById = async (id) => {
    return await File.findById(id);
};

const update = async (id, fileData) => {
    return await File.findByIdAndUpdate(
        id,
        fileData,
        {
            new: true,
            runValidators: true
        }
    );
};

const remove = async (id) => {
    return await File.findByIdAndDelete(id);
};

module.exports = {
    create,
    findAll,
    findById,
    update,
    remove
};