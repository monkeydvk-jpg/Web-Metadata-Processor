import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import styles from '../styles/Components.module.css';

interface ProcessingResult {
  status: string;
  message: string;
  downloadUrl?: string;
  csvData?: string;
  rowsProcessed?: number;
}

interface FileUploadComponentProps {
  apiKeysSet: boolean;
  onProcessingStart: () => void;
  onProcessingComplete: (result: ProcessingResult) => void;
}

export default function FileUploadComponent({ 
  apiKeysSet, 
  onProcessingStart, 
  onProcessingComplete 
}: FileUploadComponentProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv']
    },
    multiple: false,
    disabled: !apiKeysSet || uploading
  });

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    onProcessingStart();

    const formData = new FormData();
    formData.append('csv_file', file);

    try {
      const response = await fetch('/api/update-metadata', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      onProcessingComplete(result);

    } catch (error) {
      onProcessingComplete({
        status: 'error',
        message: 'Network error occurred while processing file'
      });
    } finally {
      setUploading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
  };

  return (
    <div className={styles.section}>
      <h2 className={styles.sectionTitle}>📁 File Upload</h2>
      
      {!apiKeysSet && (
        <div className={styles.warning}>
          ⚠️ Please configure your API keys first
        </div>
      )}

      <div
        {...getRootProps()}
        className={`${styles.dropzone} ${
          isDragActive ? styles.dragActive : ''
        } ${!apiKeysSet ? styles.disabled : ''}`}
      >
        <input {...getInputProps()} />
        {file ? (
          <div className={styles.fileSelected}>
            <div className={styles.fileName}>📄 {file.name}</div>
            <div className={styles.fileSize}>
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </div>
            <button 
              className={styles.removeButton}
              onClick={(e) => {
                e.stopPropagation();
                removeFile();
              }}
              disabled={uploading}
            >
              ✕ Remove
            </button>
          </div>
        ) : (
          <div className={styles.dropzoneContent}>
            {isDragActive ? (
              <p>Drop your CSV file here...</p>
            ) : (
              <>
                <p>📤 Drag & drop your CSV file here</p>
                <p>or click to select a file</p>
                <small>Only .csv files are accepted (max 10MB)</small>
              </>
            )}
          </div>
        )}
      </div>

      {file && apiKeysSet && (
        <button
          className={`${styles.button} ${styles.successButton}`}
          onClick={handleUpload}
          disabled={uploading}
        >
          {uploading ? '⏳ Processing...' : '🚀 Start Processing'}
        </button>
      )}

      <div className={styles.info}>
        <h4>CSV Format Requirements:</h4>
        <ul>
          <li><strong>Required columns:</strong> Filename, Title, Keywords, Category, Releases</li>
          <li><strong>Encoding:</strong> UTF-8 or Windows-1252</li>
          <li><strong>Size limit:</strong> 10MB maximum</li>
        </ul>
        <p>
          The AI will enhance your metadata by generating descriptive titles, 
          49 unique keywords, and appropriate categories for each row.
        </p>
      </div>
    </div>
  );
}
