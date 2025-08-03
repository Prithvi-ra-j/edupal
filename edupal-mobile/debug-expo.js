// Debug script for Expo issues
const fs = require('fs');
const path = require('path');

console.log('🔍 Debugging Expo Configuration...\n');

// Check if we're in the right directory
const currentDir = process.cwd();
console.log('📍 Current Directory:', currentDir);

// Check if package.json exists
const packageJsonPath = path.join(currentDir, 'package.json');
if (fs.existsSync(packageJsonPath)) {
  console.log('✅ package.json found');
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  console.log('📦 Project name:', packageJson.name);
  console.log('📦 Expo version:', packageJson.dependencies?.expo || 'Not found');
} else {
  console.log('❌ package.json not found');
}

// Check if app.json exists
const appJsonPath = path.join(currentDir, 'app.json');
if (fs.existsSync(appJsonPath)) {
  console.log('✅ app.json found');
  const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
  console.log('📱 App name:', appJson.expo?.name);
  console.log('📱 App slug:', appJson.expo?.slug);
} else {
  console.log('❌ app.json not found');
}

// Check if node_modules exists
const nodeModulesPath = path.join(currentDir, 'node_modules');
if (fs.existsSync(nodeModulesPath)) {
  console.log('✅ node_modules found');
  
  // Check if expo is installed
  const expoPath = path.join(nodeModulesPath, 'expo');
  if (fs.existsSync(expoPath)) {
    console.log('✅ expo package installed');
  } else {
    console.log('❌ expo package not found in node_modules');
  }
} else {
  console.log('❌ node_modules not found');
}

// Check if .expo directory exists
const expoDirPath = path.join(currentDir, '.expo');
if (fs.existsSync(expoDirPath)) {
  console.log('✅ .expo directory found');
} else {
  console.log('❌ .expo directory not found');
}

console.log('\n🔧 Troubleshooting Steps:');
console.log('1. Make sure you\'re in the edupal-mobile directory');
console.log('2. Run: npm install --legacy-peer-deps');
console.log('3. Run: npx expo start --clear');
console.log('4. If still failing, try: npx expo start --offline');
console.log('5. Check your internet connection');
console.log('6. Try using a different network (mobile hotspot)');

console.log('\n📱 To test the app:');
console.log('- Install Expo Go on your phone');
console.log('- Scan the QR code that appears');
console.log('- Or press "a" for Android emulator');
console.log('- Or press "i" for iOS simulator'); 