# V3 Web Metadata Processor

A modern web application for processing CSV metadata using Google Gemini AI. This is the web version of the V3 metadata processing tool, designed to be deployed on Vercel or other hosting platforms.

## Features

- 🤖 **AI-Powered**: Uses Google Gemini AI to generate intelligent keywords and metadata
- ⚡ **Fast Processing**: Efficient batch processing with rate limiting and retry logic
- 🌐 **Web-Based**: No installation required - works directly in your browser
- 📁 **Drag & Drop**: Easy file upload with modern UI
- 🎨 **Modern Design**: Responsive and accessible user interface
- 🔄 **Auto-Download**: Processed files are automatically prepared for download

## How It Works

1. **Configure API Keys**: Enter your Google Gemini API keys
2. **Upload CSV**: Drag and drop your CSV file with metadata
3. **AI Processing**: The system processes each row to enhance:
   - **Titles**: Creates vivid, descriptive titles (120-150 chars)
   - **Keywords**: Generates exactly 49 unique keywords per row
   - **Categories**: Automatically assigns appropriate categories (1-21)
4. **Download Results**: Get your enhanced CSV file instantly

## CSV Format Requirements

Your CSV file should contain these columns:
- `Filename` - Name of the file
- `Title` - Original title
- `Keywords` - Existing keywords (will be enhanced)
- `Category` - Category number (1-21)
- `Releases` - Release information

## Category System

1. Animals
2. Buildings and Architecture
3. Business
4. Drinks
5. The Environment
6. States of Mind
7. Food
8. Graphic Resources
9. Hobbies and Leisure
10. Industry
11. Landscapes
12. Lifestyle
13. People
14. Plants and Flowers
15. Culture and Religion
16. Science
17. Social Issues
18. Sports
19. Technology
20. Transport
21. Travel

## Getting Started

### Local Development

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Environment Variables

No environment variables are required - API keys are configured through the web interface.

### Deployment on Vercel

1. **Connect Repository**: Connect your GitHub repository to Vercel
2. **Deploy**: Vercel will automatically build and deploy your app
3. **Custom Domain** (optional): Add your custom domain in Vercel settings

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/v3-web-metadata-processor)

### Deployment on Other Platforms

This app can be deployed on any platform that supports Next.js:

- **Netlify**: Use the Next.js build command
- **Railway**: Direct deployment from Git
- **DigitalOcean App Platform**: Node.js app deployment
- **AWS Amplify**: Connect your repository

## API Keys

You'll need Google Gemini API keys to use this application:

1. Visit [Google AI Studio](https://ai.google.dev/)
2. Sign in with your Google account
3. Create a new API key
4. Copy the key and paste it in the web interface

**Pro Tip**: Use multiple API keys separated by commas to improve performance and avoid rate limits.

## Technical Details

- **Framework**: Next.js 14 with TypeScript
- **AI Integration**: Google Gemini AI (2.0 Flash Lite)
- **File Processing**: PapaParse for CSV handling
- **UI Components**: Custom React components with CSS modules
- **File Upload**: React Dropzone for drag-and-drop functionality

## Rate Limiting

The application includes intelligent rate limiting:
- 30 requests per minute per API key
- Automatic retry logic with exponential backoff
- Multiple API key support for better throughput

## File Limits

- **Maximum file size**: 10MB
- **Supported formats**: CSV only
- **Encoding**: UTF-8 and Windows-1252 supported

## Browser Support

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support  
- Safari: ✅ Full support
- Mobile browsers: ✅ Responsive design

## Security

- API keys are only stored in browser memory (not persistent)
- Files are processed on secure servers
- No data is permanently stored
- Uploaded files are automatically cleaned up

## Troubleshooting

### Common Issues

1. **"Please enter API keys first"**: Configure your Gemini API keys in the first section
2. **Rate limiting errors**: Add more API keys or wait between processing sessions
3. **Large file processing**: Break large files into smaller chunks (< 10MB)
4. **CSV format errors**: Ensure your CSV has the required columns

### Support

If you encounter issues:
1. Check the browser console for error messages
2. Verify your CSV file format matches requirements
3. Ensure API keys are valid and have quota available
4. Try with a smaller test file first

## License

This project is licensed under the MIT License.

## Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for bugs and feature requests.
