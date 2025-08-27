import Head from 'next/head';
import { useState } from 'react';
import FileUploadComponent from '../components/FileUploadComponent';
import ApiKeyManager from '../components/ApiKeyManager';
import ProcessingStatus from '../components/ProcessingStatus';
import styles from '../styles/Home.module.css';

interface ProcessingResult {
  status: string;
  message: string;
  downloadUrl?: string;
  csvData?: string;
  rowsProcessed?: number;
}

export default function Home() {
  const [apiKeysSet, setApiKeysSet] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<ProcessingResult | null>(null);

  const handleApiKeysSet = (success: boolean) => {
    setApiKeysSet(success);
  };

  const handleProcessingStart = () => {
    setProcessing(true);
    setResult(null);
  };

  const handleProcessingComplete = (result: ProcessingResult) => {
    setProcessing(false);
    setResult(result);
  };

  return (
    <div className={styles.container}>
      <Head>
        <title>V3 Web Metadata Processor</title>
        <meta name="description" content="AI-powered CSV metadata processing tool" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.main}>
        <h1 className={styles.title}>
          V3 Web Metadata Processor
        </h1>

        <p className={styles.description}>
          Upload your CSV files and let AI enhance your metadata with intelligent keywords and categorization.
        </p>

        <div className={styles.grid}>
          <div className={styles.card}>
            <ApiKeyManager onApiKeysSet={handleApiKeysSet} />
          </div>

          <div className={styles.card}>
            <FileUploadComponent 
              apiKeysSet={apiKeysSet}
              onProcessingStart={handleProcessingStart}
              onProcessingComplete={handleProcessingComplete}
            />
          </div>

          {(processing || result) && (
            <div className={styles.card}>
              <ProcessingStatus 
                processing={processing}
                result={result}
              />
            </div>
          )}
        </div>

        <div className={styles.features}>
          <div className={styles.feature}>
            <h3>🤖 AI-Powered</h3>
            <p>Uses Google Gemini AI to generate intelligent keywords and metadata</p>
          </div>
          <div className={styles.feature}>
            <h3>⚡ Fast Processing</h3>
            <p>Efficient batch processing with rate limiting and retry logic</p>
          </div>
          <div className={styles.feature}>
            <h3>🌐 Web-Based</h3>
            <p>No installation required - works directly in your browser</p>
          </div>
        </div>
      </main>

      <footer className={styles.footer}>
        <p>
          Powered by{' '}
          <a
            href="https://ai.google.dev/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google Gemini AI
          </a>
          {' '}and{' '}
          <a
            href="https://vercel.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Vercel
          </a>
        </p>
      </footer>
    </div>
  );
}
