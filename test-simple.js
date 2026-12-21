// Simple test to check if .env.local is being read
console.log('=== Testing .env.local loading ===');
console.log('Current working directory:', process.cwd());

try {
  const fs = require('fs');
  const envPath = '.env.local';
  
  if (fs.existsSync(envPath)) {
    console.log('✅ .env.local file exists');
    const content = fs.readFileSync(envPath, 'utf8');
    console.log('File content preview:');
    console.log(content.substring(0, 200) + '...');
    
    if (content.includes('GEMINI_API_KEY')) {
      console.log('✅ GEMINI_API_KEY found in file');
    } else {
      console.log('❌ GEMINI_API_KEY not found in file');
    }
  } else {
    console.log('❌ .env.local file does not exist');
  }
} catch (error) {
  console.log('❌ Error reading file:', error.message);
}
