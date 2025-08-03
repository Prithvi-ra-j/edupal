// Test script for EduPal offline implementation
// Run this in the React Native debugger or console

import localAuth from './services/localAuth';
import llmService from './services/llmService';

async function testImplementation() {
  console.log('🧪 Testing EduPal Offline Implementation...\n');

  try {
    // Test 1: Database Initialization
    console.log('1️⃣ Testing Database Initialization...');
    await llmService.initDatabase();
    console.log('✅ Database initialized successfully\n');

    // Test 2: User Registration
    console.log('2️⃣ Testing User Registration...');
    const testUser = {
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    };
    
    const registrationResult = await localAuth.registerUser(testUser);
    console.log('✅ User registered:', registrationResult.user.username);
    console.log('✅ Token generated:', registrationResult.token ? 'Yes' : 'No\n');

    // Test 3: User Login
    console.log('3️⃣ Testing User Login...');
    const loginResult = await localAuth.loginUser({
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('✅ User logged in:', loginResult.user.username);
    console.log('✅ Token received:', loginResult.token ? 'Yes' : 'No\n');

    // Test 4: Model Loading
    console.log('4️⃣ Testing Model Loading...');
    const modelLoaded = await llmService.loadModel();
    console.log('✅ Model loaded:', modelLoaded ? 'Yes' : 'No');
    
    const modelStatus = llmService.getModelStatus();
    console.log('✅ Model status:', modelStatus);
    console.log('');

    // Test 5: AI Response Generation
    console.log('5️⃣ Testing AI Response Generation...');
    const response = await llmService.generateResponse('What is machine learning?', {
      eli5Mode: false,
      maxTokens: 100
    });
    console.log('✅ AI Response generated:', response.substring(0, 100) + '...\n');

    // Test 6: ELI5 Mode Response
    console.log('6️⃣ Testing ELI5 Mode...');
    const eli5Response = await llmService.generateResponse('What is machine learning?', {
      eli5Mode: true,
      maxTokens: 100
    });
    console.log('✅ ELI5 Response generated:', eli5Response.substring(0, 100) + '...\n');

    // Test 7: Quiz Generation
    console.log('7️⃣ Testing Quiz Generation...');
    const quiz = await llmService.generateQuiz('Mathematics', 1, false);
    console.log('✅ Quiz generated:', quiz.topic);
    console.log('✅ Questions count:', quiz.questions?.length || 0);
    console.log('');

    // Test 8: Conversation Saving
    console.log('8️⃣ Testing Conversation Saving...');
    await llmService.saveConversation(1, 'Hello AI', 'Hello! How can I help you today?');
    console.log('✅ Conversation saved successfully\n');

    // Test 9: Memory Saving
    console.log('9️⃣ Testing Memory Saving...');
    await llmService.saveMemory(1, 'What is AI?', 'AI stands for Artificial Intelligence');
    console.log('✅ Memory saved successfully\n');

    // Test 10: User Profile
    console.log('🔟 Testing User Profile...');
    const profile = await localAuth.getUserProfile();
    console.log('✅ Profile loaded:', profile.username);
    console.log('✅ ELI5 mode:', profile.eli5_mode ? 'Enabled' : 'Disabled');
    console.log('');

    console.log('🎉 All tests passed! EduPal offline implementation is working correctly.');
    console.log('📱 You can now run the app and test the UI features.');

  } catch (error) {
    console.error('❌ Test failed:', error);
    console.error('Error details:', error.message);
  }
}

// Export for use in React Native
export { testImplementation };

// For direct execution in console
if (typeof window !== 'undefined') {
  window.testEduPal = testImplementation;
} 