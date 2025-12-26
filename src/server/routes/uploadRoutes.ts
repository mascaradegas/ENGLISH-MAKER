import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { protect } from '../middleware/authMiddleware.js';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

// Configure storage for videos
const videoStorage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        const uploadPath = path.resolve(__dirname, '../../../public/uploads/videos');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (_req, file, cb) => {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

// Configure storage for PDFs
const pdfStorage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        const uploadPath = path.resolve(__dirname, '../../../public/uploads/pdfs');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (_req, file, cb) => {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

// Configure storage for thumbnails
const thumbnailStorage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        const uploadPath = path.resolve(__dirname, '../../../public/uploads/thumbnails');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (_req, file, cb) => {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

// File filters
const videoFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedTypes = /mp4|avi|mov|wmv|flv|mkv/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Only video files are allowed (mp4, avi, mov, wmv, flv, mkv)'));
    }
};

const pdfFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedTypes = /pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = file.mimetype === 'application/pdf';

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed'));
    }
};

const imageFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
    }
};

// Create multer instances
const uploadVideo = multer({
    storage: videoStorage,
    fileFilter: videoFilter,
    limits: { fileSize: 500 * 1024 * 1024 } // 500MB limit for videos
});

const uploadPDF = multer({
    storage: pdfStorage,
    fileFilter: pdfFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit for PDFs
});

const uploadThumbnail = multer({
    storage: thumbnailStorage,
    fileFilter: imageFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit for images
});

// POST /api/upload/video - Upload video file
router.post('/video', protect, uploadVideo.single('video'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No video file uploaded' });
        }

        const fileUrl = `/uploads/videos/${req.file.filename}`;
        const fileSize = req.file.size;

        res.json({
            message: 'Video uploaded successfully',
            file: {
                url: fileUrl,
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: fileSize,
                mimetype: req.file.mimetype
            }
        });
    } catch (error) {
        console.error('Video upload error:', error);
        res.status(500).json({ error: 'Failed to upload video' });
    }
});

// POST /api/upload/pdf - Upload PDF file
router.post('/pdf', protect, uploadPDF.single('pdf'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No PDF file uploaded' });
        }

        const fileUrl = `/uploads/pdfs/${req.file.filename}`;
        const fileSize = req.file.size;

        res.json({
            message: 'PDF uploaded successfully',
            file: {
                url: fileUrl,
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: fileSize,
                mimetype: req.file.mimetype
            }
        });
    } catch (error) {
        console.error('PDF upload error:', error);
        res.status(500).json({ error: 'Failed to upload PDF' });
    }
});

// POST /api/upload/thumbnail - Upload thumbnail image
router.post('/thumbnail', protect, uploadThumbnail.single('thumbnail'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No thumbnail file uploaded' });
        }

        const fileUrl = `/uploads/thumbnails/${req.file.filename}`;
        const fileSize = req.file.size;

        res.json({
            message: 'Thumbnail uploaded successfully',
            file: {
                url: fileUrl,
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: fileSize,
                mimetype: req.file.mimetype
            }
        });
    } catch (error) {
        console.error('Thumbnail upload error:', error);
        res.status(500).json({ error: 'Failed to upload thumbnail' });
    }
});

// DELETE /api/upload/:type/:filename - Delete uploaded file
router.delete('/:type/:filename', protect, (req, res) => {
    const { type, filename } = req.params;

    try {
        const allowedTypes = ['videos', 'pdfs', 'thumbnails'];
        if (!allowedTypes.includes(type)) {
            return res.status(400).json({ error: 'Invalid file type' });
        }

        const filePath = path.resolve(__dirname, `../../../public/uploads/${type}/${filename}`);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'File not found' });
        }

        fs.unlinkSync(filePath);
        res.json({ message: 'File deleted successfully' });
    } catch (error) {
        console.error('File deletion error:', error);
        res.status(500).json({ error: 'Failed to delete file' });
    }
});

export default router;
