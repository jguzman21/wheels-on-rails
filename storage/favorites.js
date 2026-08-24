import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = 'wheels_on_rails_favorites';

export async function loadSavedRoutes() {
  try {
    const storedValue = await AsyncStorage.getItem(FAVORITES_KEY);

    if (!storedValue) {
      return [];
    }

    return JSON.parse(storedValue);
  } catch (error) {
    console.error('Could not load saved routes:', error);
    return [];
  }
}

export async function saveRoute(route) {
  try {
    const savedRoutes = await loadSavedRoutes();

    const alreadySaved = savedRoutes.some(
      (savedRoute) => savedRoute.id === route.id
    );

    if (alreadySaved) {
      return savedRoutes;
    }

    const updatedRoutes = [
      ...savedRoutes,
      {
        ...route,
        savedAt: new Date().toISOString(),
      },
    ];

    await AsyncStorage.setItem(
      FAVORITES_KEY,
      JSON.stringify(updatedRoutes)
    );

    return updatedRoutes;
  } catch (error) {
    console.error('Could not save route:', error);
    return [];
  }
}

export async function removeRoute(routeId) {
  try {
    const savedRoutes = await loadSavedRoutes();

    const updatedRoutes = savedRoutes.filter(
      (route) => route.id !== routeId
    );

    await AsyncStorage.setItem(
      FAVORITES_KEY,
      JSON.stringify(updatedRoutes)
    );

    return updatedRoutes;
  } catch (error) {
    console.error('Could not remove route:', error);
    return [];
  }
}

export async function isRouteSaved(routeId) {
  const savedRoutes = await loadSavedRoutes();

  return savedRoutes.some(
    (route) => route.id === routeId
  );
}