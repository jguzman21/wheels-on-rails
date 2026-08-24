import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFERENCES_STORAGE_KEY =
  '@wheels_on_rails/preferences';

export async function loadPreferences(defaultPreferences) {
  try {
    const savedValue = await AsyncStorage.getItem(
      PREFERENCES_STORAGE_KEY
    );

    if (!savedValue) {
      return defaultPreferences;
    }

    const savedPreferences = JSON.parse(savedValue);

    return {
      ...defaultPreferences,
      ...savedPreferences,
    };
  } catch (error) {
    console.error(
      'Failed to load preferences:',
      error
    );

    return defaultPreferences;
  }
}

export async function savePreferences(preferences) {
  try {
    await AsyncStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify(preferences)
    );
  } catch (error) {
    console.error(
      'Failed to save preferences:',
      error
    );
  }
}