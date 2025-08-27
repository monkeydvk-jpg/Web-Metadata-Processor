import { GoogleGenerativeAI } from '@google/generative-ai';
import { getKeyManager } from './apiKeyManager';

export interface CsvRow {
  Filename?: string;
  Title?: string;
  Keywords?: string;
  Category?: string | number;
  Releases?: string;
  [key: string]: any;
}

export interface ProcessingResult {
  success: boolean;
  updatedRow?: CsvRow;
  error?: string;
}

export function configureGeminiApi(useFlash = true): GoogleGenerativeAI {
  const keyManager = getKeyManager();
  keyManager.enforceRateLimit();
  
  const apiKey = keyManager.getNextKey();
  console.log(`Using API Key: ${apiKey.substring(0, 11)}*****`);
  
  return new GoogleGenerativeAI(apiKey);
}

export async function updateMetadataForRow(row: CsvRow, useFlash = true): Promise<ProcessingResult> {
  try {
    const genAI = configureGeminiApi(useFlash);
    
    // Choose model based on requirements (using same logic as backup version)
    const modelName = useFlash ? 'gemini-2.0-flash-lite' : 'gemini-1.5-pro';
    const model = genAI.getGenerativeModel({ model: modelName });

    const keywords = row.Keywords?.toString() || '';
    const title = row.Title?.toString() || '';

    // Skip if already has 49+ keywords (same logic as original)
    if (keywords && keywords.split(',').length >= 49) {
      return { success: true, updatedRow: row };
    }

    // Use the enhanced prompt from app-fixbug.py (the more detailed version)
    const keywordPrompt = `
You are an expert at creating descriptive, artistic titles and metadata for visual content.

Current title: "${title}"
Current keywords: "${keywords}"

TASKS:
1. Create a vivid, descriptive title (120-150 chars) focusing on:
   - Visual elements (colors, textures, lighting)
   - Atmosphere and mood
   - Artistic style and composition
   - Spatial relationships and effects

2. Generate EXACTLY 49 unique single-word keywords (comma-separated, no spaces)
   - No plurals (use "texture" not "textures")
   - No duplicates
   - No numbers or symbols
   - Related to visual, artistic, and descriptive terms

3. Choose category (1-21):
   1=Animals, 2=Buildings/Architecture, 3=Business, 4=Drinks, 5=Environment,
   6=States of Mind, 7=Food, 8=Graphic Resources, 9=Hobbies/Leisure, 10=Industry,
   11=Landscapes, 12=Lifestyle, 13=People, 14=Plants/Flowers, 15=Culture/Religion,
   16=Science, 17=Social Issues, 18=Sports, 19=Technology, 20=Transport, 21=Travel

EXACT FORMAT REQUIRED:
Title: [your descriptive title here];Keyword: word1,word2,word3,word4,word5,word6,word7,word8,word9,word10,word11,word12,word13,word14,word15,word16,word17,word18,word19,word20,word21,word22,word23,word24,word25,word26,word27,word28,word29,word30,word31,word32,word33,word34,word35,word36,word37,word38,word39,word40,word41,word42,word43,word44,word45,word46,word47,word48,word49;Category: [number]
`;

    let retryCount = 0;
    const maxRetries = 5;

    while (retryCount < maxRetries) {
      try {
        const result = await model.generateContent(keywordPrompt);
        const response = await result.response;
        const responseText = response.text().trim();
        
        console.log(`API Response: ${responseText}`);

        // Parse the response for Title, Keywords, and Category
        let newTitle = title; // Default to original title
        let newKeywords = keywords; // Default to original keywords
        let category = row.Category; // Default category

        // Check for the new format with Title (from app-fixbug.py)
        if (responseText.includes('Title:') && responseText.includes('Keyword:') && responseText.includes('Category:')) {
          try {
            // Split by semicolons to get each part
            const parts = responseText.split(';');
            for (const part of parts) {
              const trimmedPart = part.trim();
              if (trimmedPart.startsWith('Title:')) {
                newTitle = trimmedPart.replace('Title:', '').trim();
              } else if (trimmedPart.startsWith('Keyword:')) {
                newKeywords = trimmedPart.replace('Keyword:', '').trim();
              } else if (trimmedPart.startsWith('Category:')) {
                try {
                  category = parseInt(trimmedPart.replace('Category:', '').trim());
                } catch (e) {
                  // Keep original category if parsing fails
                }
              }
            }
          } catch (e) {
            console.warn(`Error parsing new format response: ${e}`);
            // Fall back to old parsing logic
            if (responseText.includes('Keyword:') && responseText.includes(';Category:')) {
              const [keywordPart, categoryPart] = responseText.split(';Category:');
              newKeywords = keywordPart.replace('Keyword:', '').trim();
              try {
                category = parseInt(categoryPart.trim());
              } catch (e) {
                // Keep original category
              }
            }
          }
        } else if (responseText.includes('Keyword:') && responseText.includes(';Category:')) {
          // Old format fallback
          const [keywordPart, categoryPart] = responseText.split(';Category:');
          newKeywords = keywordPart.replace('Keyword:', '').trim();
          try {
            category = parseInt(categoryPart.trim());
          } catch (e) {
            // Keep original category
          }
        } else {
          // If no recognized format, treat entire response as keywords
          newKeywords = responseText;
        }

        // Create updated row
        const updatedRow: CsvRow = {
          ...row,
          Title: newTitle,
          Keywords: newKeywords,
          Category: category
        };

        return { success: true, updatedRow };

      } catch (error: any) {
        console.warn(`Retry ${retryCount + 1}/${maxRetries} - Error: ${error.message}`);
        retryCount++;
        if (retryCount < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
    }

    console.error('All retries failed, returning original row');
    return { success: false, error: 'All retries failed', updatedRow: row };

  } catch (error: any) {
    console.error(`Error in updateMetadataForRow: ${error.message}`);
    return { success: false, error: error.message, updatedRow: row };
  }
}
