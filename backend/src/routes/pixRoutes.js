import express from 'express';
import { generateQRCode } from '../controllers/pixController.js';

const router = express.Router();

router.post('/qrcode', generateQRCode);

export default router;
