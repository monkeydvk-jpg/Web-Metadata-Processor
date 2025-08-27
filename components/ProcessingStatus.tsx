import styles from '../styles/Components.module.css';

interface ProcessingResult {
  status: string;
  message: string;
  downloadUrl?: string;
  csvData?: string; // CSV data returned directly
  rowsProcessed?: number;
}

interface ProcessingStatusProps {
  processing: boolean;
  result: ProcessingResult | null;
}

export default function ProcessingStatus({ processing, result }: ProcessingStatusProps) {
  const downloadCsv = () => {
    if (!result?.csvData) return;
    
    const blob = new Blob([result.csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `updated_metadata_${timestamp}.csv`;
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (processing) {
    return (
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>⏳ Processing Status</h2>
        <div className={styles.processingIndicator}>
          <div className={styles.spinner}></div>
          <p>AI is processing your metadata...</p>
          <small>This may take a few minutes depending on file size</small>
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className={styles.section}>
      <h2 className={styles.sectionTitle}>
        {result.status === 'success' ? '✅ Processing Complete' : '❌ Processing Failed'}
      </h2>
      
      <div className={`${styles.message} ${styles[result.status]}`}>
        {result.message}
      </div>

      {result.status === 'success' && result.rowsProcessed && (
        <div className={styles.stats}>
          <p><strong>Rows processed:</strong> {result.rowsProcessed}</p>
          {(result.csvData || result.downloadUrl) && (
            <div className={styles.downloadSection}>
              <p>Your updated CSV file is ready!</p>
              {result.csvData ? (
                <button 
                  onClick={downloadCsv}
                  className={`${styles.button} ${styles.successButton}`}
                >
                  📥 Download Updated CSV
                </button>
              ) : (
                <a 
                  href={result.downloadUrl}
                  download
                  className={`${styles.button} ${styles.successButton}`}
                >
                  📥 Download Updated CSV
                </a>
              )}
            </div>
          )}
        </div>
      )}

      <div className={styles.info}>
        <h4>What was enhanced:</h4>
        <ul>
          <li>📝 <strong>Titles:</strong> Made more descriptive and engaging</li>
          <li>🏷️ <strong>Keywords:</strong> Generated exactly 49 unique keywords per row</li>
          <li>📂 <strong>Categories:</strong> Automatically assigned appropriate categories</li>
        </ul>
      </div>
    </div>
  );
}
