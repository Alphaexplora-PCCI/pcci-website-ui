import QRCode from 'qrcode';

/** Saves a QR code as a PNG file. */
export const downloadQr = async (value: string, fileName: string) => {
  const url = await QRCode.toDataURL(value, { margin: 2, width: 600, color: { dark: '#0b1640', light: '#ffffff' } });
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
};
