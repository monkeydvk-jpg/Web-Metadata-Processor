import { NextApiRequest, NextApiResponse } from 'next';
import { getKeyManager } from '../../lib/apiKeyManager';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ status: 'error', message: 'Method not allowed' });
  }

  try {
    const { api_keys } = req.body;

    if (!api_keys || typeof api_keys !== 'string') {
      return res.status(400).json({ 
        status: 'error', 
        message: 'No API keys provided' 
      });
    }

    const apiKeysList = api_keys
      .split(',')
      .map((key: string) => key.trim())
      .filter((key: string) => key.length > 0);

    if (apiKeysList.length === 0) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'No valid API keys provided' 
      });
    }

    const keyManager = getKeyManager();
    keyManager.addKeys(apiKeysList);

    console.log(`Saved ${apiKeysList.length} API keys`);

    return res.status(200).json({
      status: 'success',
      message: `${apiKeysList.length} API keys saved successfully`
    });

  } catch (error: any) {
    console.error(`Error saving API keys: ${error.message}`);
    return res.status(500).json({
      status: 'error',
      message: `Error saving API keys: ${error.message}`
    });
  }
}
