import { generatePixQRCode } from '../services/pixService.js';

async function generateQRCode(req, res) {
  try {
    const { pixKey, merchant, city, amount, description } = req.body;
    
    if (!pixKey || !merchant || !city) {
      return res.status(400).json({ error: 'pixKey, merchant e city são obrigatórios' });
    }
    
    const result = await generatePixQRCode(pixKey, merchant, city, amount, description);
    res.json(result);
  } catch (error) {
    console.error('Erro ao gerar QR Code PIX:', error);
    res.status(500).json({ error: 'Erro ao gerar QR Code' });
  }
}

export { generateQRCode };
