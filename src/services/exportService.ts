import { jsPDF } from 'jspdf';
import { domToPng } from 'modern-screenshot';
import { toFilename } from '../utils';

/**
 * Captures a DOM element as a PNG and triggers a browser download.
 */
export async function exportToPNG(
  element: HTMLElement,
  title: string,
  theme: 'dark' | 'light'
): Promise<void> {
  const backgroundColor = theme === 'dark' ? '#060910' : '#f8fafc';
  const dataUrl = await domToPng(element, { backgroundColor, scale: 2 });

  const link = document.createElement('a');
  link.download = `${toFilename(title)}.png`;
  link.href = dataUrl;
  link.click();
}

/**
 * Captures a DOM element and exports it as a PDF (A4, portrait).
 */
export async function exportToPDF(
  element: HTMLElement,
  title: string,
  theme: 'dark' | 'light'
): Promise<void> {
  const backgroundColor = theme === 'dark' ? '#060910' : '#f8fafc';
  const dataUrl = await domToPng(element, { backgroundColor, scale: 2 });

  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();

  const img = new Image();
  img.src = dataUrl;
  await new Promise<void>((resolve) => {
    img.onload = () => resolve();
  });

  const pageHeight = (img.height * pageWidth) / img.width;
  pdf.addImage(dataUrl, 'PNG', 0, 0, pageWidth, pageHeight);
  pdf.save(`${toFilename(title)}.pdf`);
}

/**
 * Converts an array of row objects to a CSV string and triggers a download.
 */
export function exportToCSV(
  rows: Record<string, unknown>[],
  title: string
): void {
  if (rows.length === 0) return;

  const headers = Object.keys(rows[0]);
  const csvRows = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((key) => {
          const val = row[key] ?? '';
          const str = String(val).replace(/"/g, '""');
          return `"${str}"`;
        })
        .join(',')
    ),
  ];

  const blob = new Blob([csvRows.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${toFilename(title)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
