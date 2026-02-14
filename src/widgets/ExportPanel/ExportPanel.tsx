import { useCallback, useState } from 'react';
import type { BeamConfig } from '@/features/calculation';
import { generateShareUrl } from '@/features/export';
import styles from './ExportPanel.module.css';

interface ExportPanelProps {
  config: BeamConfig;
}

export function ExportPanel({ config }: ExportPanelProps): JSX.Element {
  const [copied, setCopied] = useState(false);

  const handleShareLink = useCallback(async () => {
    const url = generateShareUrl(config);
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [config]);

  const handleExportPdf = useCallback(async () => {
    const { exportDiagramsToPDF } = await import('@/features/export');
    const container = document.querySelector('[data-export-diagrams]');
    if (container && container instanceof HTMLElement) {
      await exportDiagramsToPDF(container);
    }
  }, []);

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Export & share</h2>
      <div className={styles.buttons}>
        <button type="button" className={styles.btn} onClick={handleShareLink}>
          {copied ? 'Copied!' : 'Share Link'}
        </button>
        <button type="button" className={styles.btn} onClick={handleExportPdf}>
          Export PDF
        </button>
      </div>
    </section>
  );
}
