import styles from '../styles/Components.module.css';

interface ProcessingResult {
  status: string;
  message: string;
  downloadUrl?: string;
  rowsProcessed?: number;
}

interface ProcessingStatusProps {
  processing: boolean;
  result: ProcessingResult | null;
}

export default function ProcessingStatus({ processing, result }: ProcessingStatusProps) {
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
          {result.downloadUrl && (
            <div className={styles.downloadSection}>
              <p>Your updated CSV file is ready!</p>
              <a 
                href={result.downloadUrl}
                download
                className={`${styles.button} ${styles.successButton}`}
              >
                📥 Download Updated CSV
              </a>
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
