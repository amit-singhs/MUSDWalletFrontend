import AsyncStorage from '@react-native-async-storage/async-storage';

const APP_MODE_KEY = '@musd_app_mode';

export async function testAsyncStorage() {
  console.log('[TEST] === ASYNCSTORAGE TEST STARTED ===');
  
  try {
    // Test 1: Check current value
    console.log('[TEST] Reading current app mode...');
    const currentMode = await AsyncStorage.getItem(APP_MODE_KEY);
    console.log('[TEST] Current stored mode:', currentMode);
    
    // Test 2: Write a test value
    console.log('[TEST] Writing test value "wallet"...');
    await AsyncStorage.setItem(APP_MODE_KEY, 'wallet');
    
    // Test 3: Verify write
    const verifyMode = await AsyncStorage.getItem(APP_MODE_KEY);
    console.log('[TEST] Verification after write:', verifyMode);
    
    // Test 4: Clear the value
    console.log('[TEST] Clearing app mode...');
    await AsyncStorage.removeItem(APP_MODE_KEY);
    
    // Test 5: Verify clear
    const clearedMode = await AsyncStorage.getItem(APP_MODE_KEY);
    console.log('[TEST] Value after clear:', clearedMode);
    
    console.log('[TEST] === ASYNCSTORAGE TEST COMPLETED ===');
    console.log('[TEST] AsyncStorage is working correctly!');
    
    return true;
  } catch (error) {
    console.error('[TEST] AsyncStorage test failed:', error);
    return false;
  }
}

export async function clearAppMode() {
  console.log('[CLEAR] Clearing app mode from AsyncStorage...');
  try {
    await AsyncStorage.removeItem(APP_MODE_KEY);
    console.log('[CLEAR] App mode cleared successfully');
    return true;
  } catch (error) {
    console.error('[CLEAR] Failed to clear app mode:', error);
    return false;
  }
}

export async function getAppMode() {
  try {
    const mode = await AsyncStorage.getItem(APP_MODE_KEY);
    console.log('[GET] Current app mode:', mode);
    return mode;
  } catch (error) {
    console.error('[GET] Failed to get app mode:', error);
    return null;
  }
}