import express from 'express';
import { generateCardsPDF } from '../controllers/pdfController.js';

const router = express.Router();

router.post('/generate', generateCardsPDF);

export default router;
