import { NextApiRequest, NextApiResponse } from 'next';
import { getKeyManager } from '../../lib/apiKeyManager';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ status: 'error', message: 'Method not allowed' });
  }

  try {
    const keyManager = getKeyManager();
    const status = keyManager.getStatus();

    return res.status(200).json({
      status: 'success',
      ...status
    });

  } catch (error: any) {
    console.error(`Error getting status: ${error.message}`);
    return res.status(500).json({
      status: 'error',
      message: `Error getting status: ${error.message}`
    });
  }
}
