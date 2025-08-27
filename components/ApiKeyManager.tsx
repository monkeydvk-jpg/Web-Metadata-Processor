import { useState } from 'react';
import styles from '../styles/Components.module.css';

interface ApiKeyManagerProps {
  onApiKeysSet: (success: boolean) => void;
}

export default function ApiKeyManager({ onApiKeysSet }: ApiKeyManagerProps) {
  const [apiKeys, setApiKeys] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');

  const handleSaveApiKeys = async () => {
    if (!apiKeys.trim()) {
      showMessage('Please enter at least one API key', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/save-api-keys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ api_keys: apiKeys }),
      });

      const result = await response.json();

      if (result.status === 'success') {
        showMessage(result.message, 'success');
        onApiKeysSet(true);
      } else {
        showMessage(result.message, 'error');
        onApiKeysSet(false);
      }
    } catch (error) {
      showMessage('Error saving API keys', 'error');
      onApiKeysSet(false);
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text: string, type: 'success' | 'error') => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => {
      setMessage('');
      setMessageType('');
    }, 5000);
  };

  return (
    <div className={styles.section}>
      <h2 className={styles.sectionTitle}>🔐 API Configuration</h2>
      <p className={styles.description}>
        Enter your Google Gemini API keys (comma-separated for multiple keys)
      </p>
      
      <div className={styles.inputGroup}>
        <textarea
          className={styles.textarea}
          value={apiKeys}
          onChange={(e) => setApiKeys(e.target.value)}
          placeholder="AIzaSyExample1..., AIzaSyExample2..."
          rows={3}
          disabled={loading}
        />
      </div>

      <button
        className={`${styles.button} ${styles.primaryButton}`}
        onClick={handleSaveApiKeys}
        disabled={loading || !apiKeys.trim()}
      >
        {loading ? 'Saving...' : 'Save API Keys'}
      </button>

      {message && (
        <div className={`${styles.message} ${styles[messageType]}`}>
          {message}
        </div>
      )}

      <div className={styles.info}>
        <h4>Getting API Keys:</h4>
        <ol>
          <li>Visit <a href="https://ai.google.dev/" target="_blank" rel="noopener noreferrer">Google AI Studio</a></li>
          <li>Sign in with your Google account</li>
          <li>Create a new API key</li>
          <li>Copy and paste it above</li>
        </ol>
        <p><strong>Note:</strong> Multiple API keys help with rate limiting and ensure better performance.</p>
      </div>
    </div>
  );
}
