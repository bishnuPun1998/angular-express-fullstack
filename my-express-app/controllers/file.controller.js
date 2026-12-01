const fileService = require('../services/file.service');

const uploadFile = async (req, res, next) => {
    try {
        await fileService.uploadFile(req.file);
        res.redirect('/files');
    } catch (error) {
        next(error);
    }
};

// const getFiles = async (req, res, next) => {
//     try {
//         const files = await fileService.getFiles();

//         res.render('files', {
//             title: 'File Manager',
//             files: files
//         });
//     } catch (error) {
//         next(error);
//     }
// };

const getFiles = async (req, res, next) => {
    try {
        const files = await fileService.getFiles();

        res.render('files', {
            title: 'File Manager',
            files: files,
            file: null,
            editMode: false
        });

    } catch (error) {
        next(error);
    }
};

// const editFile = async (req, res, next) => {
//     try {
//         const file = await fileService.getFileById(req.params.id);

//         res.render('file-edit', {
//             title: 'Edit File',
//             file: file
//         });
//     } catch (error) {
//         next(error);
//     }
// };

const editFile = async (req, res, next) => {
    try {
        const files = await fileService.getFiles();

        const file = await fileService.getFileById(
            req.params.id
        );

        res.render('files', {
            title: 'Edit File',
            files: files,
            file: file,
            editMode: true
        });

    } catch (error) {
        next(error);
    }
};

const updateFile = async (req, res, next) => {
    try {
        await fileService.updateFile(
            req.params.id,
            req.file
        );

        res.redirect('/files');
    } catch (error) {
        next(error);
    }
};

const deleteFile = async (req, res, next) => {
    try {
        await fileService.deleteFile(req.params.id);
        res.redirect('/files');
    } catch (error) {
        next(error);
    }
};

const getFileById = async (id) => {
    const file = await fileRepository.findById(id);

    if (!file) {
        throw new Error('File not found');
    }

    return file;
};

module.exports = {
    uploadFile,
    getFiles,
    editFile,
    updateFile,
    deleteFile,
    getFileById
};

