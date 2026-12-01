const express = require('express');
const upload = require('../middleware/file-upload');

const {
    uploadFile,
    getFiles,
    editFile,
    updateFile,
    deleteFile
} = require('../controllers/file.controller');

const router = express.Router();

router.get('/', getFiles);

router.post(
    '/upload',
    upload.single('file'),
    uploadFile
);

router.get(
    '/edit/:id',
    editFile
);

router.post(
    '/update/:id',
    upload.single('file'),
    updateFile
);

router.post(
    '/delete/:id',
    deleteFile
);

module.exports = router;