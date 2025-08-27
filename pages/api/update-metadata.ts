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
    const form = new IncomingForm({
      uploadDir: path.join(process.cwd(), 'tmp'),
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024, // 10MB limit
    });

    // Ensure upload directory exists
    const uploadDir = path.join(process.cwd(), 'tmp');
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
    
    const parsedData: ParsedData = Papa.parse(csvContent, {
      header: true,
      skipEmptyLines: true,
      encoding: 'utf-8'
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
    
    // Save the updated CSV
    const outputDir = path.join(process.cwd(), 'public', 'outputs');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const outputFilename = `updated_metadata_${timestamp}.csv`;
    const outputPath = path.join(outputDir, outputFilename);
    
    fs.writeFileSync(outputPath, updatedCsv, 'utf-8');

    // Clean up uploaded file
    fs.unlinkSync(csvFile.filepath);

    console.log(`Successfully saved updated metadata to ${outputPath}`);
    
    return res.status(200).json({
      status: 'success',
      message: 'Metadata updated successfully',
      downloadUrl: `/outputs/${outputFilename}`,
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
