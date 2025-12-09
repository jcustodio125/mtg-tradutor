import QRCode from 'qrcode';

function generateCRC16(payload) {
  let crc = 0xFFFF;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc = crc << 1;
      }
    }
  }
  return (crc & 0xFFFF).toString(16).toUpperCase().padStart(4, '0');
}

function formatEMVField(id, value) {
  const length = value.length.toString().padStart(2, '0');
  return `${id}${length}${value}`;
}

function generatePixEMV(pixKey, merchant, city, amount = null, description = null) {
  let emv = '';
  
  // Payload Format Indicator
  emv += formatEMVField('00', '01');
  
  // Merchant Account Information
  let merchantAccount = formatEMVField('00', 'br.gov.bcb.pix');
  merchantAccount += formatEMVField('01', pixKey);
  if (description) {
    merchantAccount += formatEMVField('02', description);
  }
  emv += formatEMVField('26', merchantAccount);
  
  // Merchant Category Code
  emv += formatEMVField('52', '0000');
  
  // Transaction Currency (BRL)
  emv += formatEMVField('53', '986');
  
  // Transaction Amount (opcional)
  if (amount && amount > 0) {
    emv += formatEMVField('54', amount.toFixed(2));
  }
  
  // Country Code
  emv += formatEMVField('58', 'BR');
  
  // Merchant Name
  emv += formatEMVField('59', merchant.toUpperCase().substring(0, 25));
  
  // Merchant City
  emv += formatEMVField('60', city.toUpperCase().substring(0, 15));
  
  // Additional Data Field Template (opcional)
  if (description) {
    const additionalData = formatEMVField('05', description.substring(0, 25));
    emv += formatEMVField('62', additionalData);
  }
  
  // CRC16
  emv += '6304';
  const crc = generateCRC16(emv);
  emv += crc;
  
  return emv;
}

async function generatePixQRCode(pixKey, merchant, city, amount = null, description = null) {
  const emv = generatePixEMV(pixKey, merchant, city, amount, description);
  const qrcodePng = await QRCode.toDataURL(emv, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 300
  });
  
  return { emv, qrcodePng };
}

export { generatePixQRCode };
