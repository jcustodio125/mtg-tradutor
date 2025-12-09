import { generatePDF } from '../services/pdfService.js';

export async function generateCardsPDF(req, res) {
  try {
    const { cards } = req.body;

    if (!cards || !Array.isArray(cards) || cards.length === 0) {
      return res.status(400).json({ error: 'Lista de cartas é obrigatória' });
    }

    const pdfBuffer = await generatePDF(cards);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=cartas-mtg.pdf');
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Erro ao gerar PDF:', error);
    res.status(500).json({ error: 'Erro ao gerar PDF' });
  }
}
