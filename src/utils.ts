import { Product } from './types';
export function formatCurrency(value: number): string { return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value); }
export const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader(); reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image(); img.src = event.target?.result as string;
      img.onload = () => {
        const elem = document.createElement('canvas'); const maxWidth = 500;
        if (img.width <= maxWidth) { resolve(reader.result as string); return; }
        const scaleFactor = maxWidth / img.width; elem.width = maxWidth; elem.height = img.height * scaleFactor;
        const ctx = elem.getContext('2d'); ctx?.drawImage(img, 0, 0, elem.width, elem.height);
        resolve(elem.toDataURL('image/jpeg', 0.7));
      }; img.onerror = (error) => reject(error);
    }; reader.onerror = (error) => reject(error);
  });
};
