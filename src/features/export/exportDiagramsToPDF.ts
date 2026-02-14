/**
 * Export diagrams container to PDF using html2canvas and jsPDF.
 */
export async function exportDiagramsToPDF(container: HTMLElement): Promise<void> {
  const [html2canvas, jsPDF] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);
  const canvas = await html2canvas.default(container, {
    scale: 2,
    backgroundColor: '#ffffff',
    logging: false,
  });
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF.default({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  pdf.setFontSize(18);
  pdf.text('SopromatLab - Beam Analysis Report', 105, 20, { align: 'center' });
  const imgWidth = 287;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  pdf.addImage(imgData, 'PNG', 10, 40, imgWidth, Math.min(imgHeight, 200));
  pdf.setFontSize(10);
  pdf.text(`Generated on ${new Date().toLocaleString()}`, 105, 285, { align: 'center' });
  pdf.save('sopromat-analysis.pdf');
}
