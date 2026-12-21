// Verify Gemini API key is loaded
require('dotenv').config();

const key = process.env.GEMINI_API_KEY;

console.log('=== Gemini API Key Verification ===');
console.log('Key exists:', !!key);
console.log('Key length:', key ? key.length : 0);
console.log('Key format correct:', key ? key.startsWith('AIza') : false);

if (key && key.startsWith('AIza')) {
  console.log('✅ API key is properly loaded!');
  console.log('Key preview:', key.substring(0, 10) + '...');
} else {
  console.log('❌ API key not found or invalid format');
  console.log('Please check your .env.local file');
}
