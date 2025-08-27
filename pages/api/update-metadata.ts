import { NextApiRequest, NextApiResponse } from 'next';
import { IncomingForm } from 'formidable';
import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
import { getKeyManager } from '../../lib/apiKeyManager';
import { updateMetadataForRow, CsvRow } from '../../lib/gemini';

// Disable body parser for this route to handle file uploads
export const config = {
  api: {
    bodyParser: false,
  },
};

interface ParsedData {
  data: CsvRow[];
  errors: any[];
  meta: any;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ status: 'error', message: 'Method not allowed' });
  }

  const keyManager = getKeyManager();
  if (!keyManager.hasKeys()) {
    return res.status(400).json({
      status: 'error',
      message: 'Please enter Gemini API keys first'
    });
  }

  try {
    // Use /tmp for serverless environments (Vercel, AWS Lambda, etc.)
    const uploadDir = '/tmp';
    const form = new IncomingForm({
      uploadDir,
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024, // 10MB limit
    });

    // Ensure upload directory exists (should always exist in serverless)
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const [fields, files] = await form.parse(req);
    
    const csvFile = Array.isArray(files.csv_file) ? files.csv_file[0] : files.csv_file;
    
    if (!csvFile) {
      return res.status(400).json({
        status: 'error',
        message: 'No CSV file uploaded'
      });
    }

    // Read and parse CSV file
    const csvContent = fs.readFileSync(csvFile.filepath, 'utf-8');
    
    const parsedData = Papa.parse<CsvRow>(csvContent, {
      header: true,
      skipEmptyLines: true
    });

    if (parsedData.errors.length > 0) {
      console.warn('CSV parsing warnings:', parsedData.errors);
    }

    let csvData = parsedData.data;
    
    // Ensure all required columns exist
    const requiredColumns = ['Filename', 'Title', 'Keywords', 'Category', 'Releases'];
    for (const row of csvData) {
      for (const col of requiredColumns) {
        if (!(col in row)) {
          row[col] = '';
        }
      }
      
      // Convert Category to number if possible
      if (row.Category && typeof row.Category === 'string') {
        const numCategory = parseInt(row.Category);
        if (!isNaN(numCategory)) {
          row.Category = numCategory;
        }
      }
    }

    console.log(`Processing ${csvData.length} rows`);

    // Process each row
    for (let idx = 0; idx < csvData.length; idx++) {
      try {
        console.log(`Processing row ${idx + 1}/${csvData.length}`);
        
        const result = await updateMetadataForRow(csvData[idx], true);
        
        if (result.success && result.updatedRow) {
          csvData[idx] = result.updatedRow;
        } else {
          console.warn(`Row ${idx} processing failed: ${result.error}`);
        }
        
      } catch (error: any) {
        console.error(`Error processing row ${idx}: ${error.message}`);
        continue;
      }
    }

    // Convert back to CSV
    const updatedCsv = Papa.unparse(csvData);
    
    // Clean up uploaded file
    fs.unlinkSync(csvFile.filepath);

    console.log(`Successfully processed ${csvData.length} rows`);
    
    // Return CSV data directly instead of saving to file
    // This works better in serverless environments
    return res.status(200).json({
      status: 'success',
      message: 'Metadata updated successfully',
      csvData: updatedCsv, // Send CSV data directly
      rowsProcessed: csvData.length
    });

  } catch (error: any) {
    console.error(`Error updating metadata: ${error.message}`);
    return res.status(500).json({
      status: 'error',
      message: `Error updating metadata: ${error.message}`
    });
  }
}
