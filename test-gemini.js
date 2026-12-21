// Test script to verify Gemini API key
const key = process.env.GEMINI_API_KEY;

console.log('=== Gemini API Key Test ===');
console.log('Key exists:', !!key);
console.log('Key length:', key ? key.length : 0);
console.log('Key starts with AIza:', key ? key.startsWith('AIza') : false);

if (key && key.startsWith('AIza')) {
  console.log('✅ API key format looks correct');
} else if (key) {
  console.log('❌ API key format is incorrect - should start with "AIza"');
} else {
  console.log('❌ No API key found');
}
