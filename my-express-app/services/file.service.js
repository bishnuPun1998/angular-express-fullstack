const fs = require('fs').promises;
const fileRepository = require('../repositories/file.repository');

const uploadFile = async (file) => {
    if (!file) {
        throw new Error('File is required');
    }

    const fileData = {
        originalName: file.originalname,
        fileName: file.filename,
        filePath: file.path,
        mimeType: file.mimetype,
        size: file.size
    };

    return await fileRepository.create(fileData);
};

const getFiles = async () => {
    return await fileRepository.findAll();
};

const getFileById = async (id) => {
    const file = await fileRepository.findById(id);

    if (!file) {
        throw new Error('File not found');
    }

    return file;
};

const updateFile = async (id, newFile) => {
    const existingFile = await fileRepository.findById(id);

    if (!existingFile) {
        throw new Error('File not found');
    }

    if (!newFile) {
        throw new Error('New file is required');
    }

    // Delete old physical file
    try {
        await fs.unlink(existingFile.filePath);
    } catch (error) {
        console.log('Old file could not be deleted:', error.message);
    }

    const updateData = {
        originalName: newFile.originalname,
        fileName: newFile.filename,
        filePath: newFile.path,
        mimeType: newFile.mimetype,
        size: newFile.size
    };

    return await fileRepository.update(id, updateData);
};

const deleteFile = async (id) => {
    const file = await fileRepository.findById(id);

    if (!file) {
        throw new Error('File not found');
    }

    return await fileRepository.remove(id);
};

module.exports = {
    uploadFile,
    getFiles,
    getFileById,
    updateFile,
    deleteFile
};