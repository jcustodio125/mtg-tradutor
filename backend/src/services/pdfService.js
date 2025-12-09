import PDFDocument from 'pdfkit';
import axios from 'axios';

// Tamanho da carta: 63.5mm x 88mm
const CARD_WIDTH_MM = 63.5;
const CARD_HEIGHT_MM = 88;

// Conversão mm para pontos (1mm = 2.83465 pontos)
const MM_TO_PT = 2.83465;
const CARD_WIDTH = CARD_WIDTH_MM * MM_TO_PT;
const CARD_HEIGHT = CARD_HEIGHT_MM * MM_TO_PT;

// A4: 210mm x 297mm
const PAGE_WIDTH = 210 * MM_TO_PT;
const PAGE_HEIGHT = 297 * MM_TO_PT;

// 9 cartas por página (3x3)
const CARDS_PER_ROW = 3;
const CARDS_PER_COL = 3;
const CARDS_PER_PAGE = 9;

// Calcula margens para centralizar
const TOTAL_CARDS_WIDTH = CARD_WIDTH * CARDS_PER_ROW;
const TOTAL_CARDS_HEIGHT = CARD_HEIGHT * CARDS_PER_COL;
const MARGIN_X = (PAGE_WIDTH - TOTAL_CARDS_WIDTH) / 2;
const MARGIN_Y = (PAGE_HEIGHT - TOTAL_CARDS_HEIGHT) / 2;

export async function generatePDF(cards) {
  const doc = new PDFDocument({
    size: 'A4',
    margin: 0
  });

  const chunks = [];
  doc.on('data', chunk => chunks.push(chunk));

  // Processa cartas em grupos de 9
  for (let pageStart = 0; pageStart < cards.length; pageStart += CARDS_PER_PAGE) {
    if (pageStart > 0) doc.addPage();

    const pageCards = cards.slice(pageStart, pageStart + CARDS_PER_PAGE);

    for (let i = 0; i < pageCards.length; i++) {
      const card = pageCards[i];
      const row = Math.floor(i / CARDS_PER_ROW);
      const col = i % CARDS_PER_ROW;

      const x = MARGIN_X + col * CARD_WIDTH;
      const y = MARGIN_Y + row * CARD_HEIGHT;

      // Baixa imagem da carta
      try {
        const imageUrl = card.renderedImage || card.artCrop;
        const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
        const imageBuffer = Buffer.from(response.data);

        doc.image(imageBuffer, x, y, {
          width: CARD_WIDTH,
          height: CARD_HEIGHT,
          fit: [CARD_WIDTH, CARD_HEIGHT],
          align: 'center',
          valign: 'center'
        });
      } catch (error) {
        console.error(`Erro ao carregar imagem da carta ${card.name}:`, error.message);
      }
    }
  }

  doc.end();

  return new Promise((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
}
