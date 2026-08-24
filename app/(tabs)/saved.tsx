import { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import RouteDetailModal from '../../components/RouteDetailModal';

import {
  loadSavedRoutes,
  removeRoute,
} from '../../storage/favorites';

const PRIMARY = '#0052CC';
const PRIMARY_LIGHT = '#E8F0FE';

const TEXT_PRIMARY = '#001B4D';
const TEXT_SECONDARY = '#3D5280';
const TEXT_MUTED = '#6B82A8';

const BACKGROUND = '#FFFFFF';
const BORDER = '#D0DCF0';
const SUCCESS = '#0A7A5C';
const ERROR_TEXT = '#A30000';

const LINE_COLORS: Record<string, string> = {
  '1': '#EE352E',
  '2': '#EE352E',
  '3': '#EE352E',
  '4': '#00933C',
  '5': '#00933C',
  '6': '#00933C',
  '7': '#B933AD',
  A: '#0039A6',
  C: '#0039A6',
  E: '#0039A6',
  B: '#FF6319',
  D: '#FF6319',
  F: '#FF6319',
  G: '#996633',
  J: '#996633',
  Z: '#996633',
  L: '#A7A9AC',
  N: '#FCCC0A',
  Q: '#FCCC0A',
  R: '#FCCC0A',
  W: '#FCCC0A',
  S: '#808183',
};

export default function SavedRoutesScreen() {
  const [savedRoutes, setSavedRoutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState<any | null>(null);

  async function handleRemoveRoute(routeId: string) {
  const updatedRoutes = await removeRoute(routeId);
  setSavedRoutes(updatedRoutes);
}

  useFocusEffect(
    useCallback(() => {
      async function loadFavorites() {
        setLoading(true);

        const routes = await loadSavedRoutes();

        setSavedRoutes(routes);
        setLoading(false);
      }

      loadFavorites();
    }, [])
  );

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Saved Routes</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {loading && (
          <View style={styles.loadingState}>
            <Text style={styles.loadingText}>
              Loading...
            </Text>
          </View>
        )}

        {!loading && savedRoutes.length === 0 && (
          <View style={styles.emptyState}>
            <View style={styles.heartCircle}>
              <MaterialIcons
                name="favorite-border"
                size={44}
                color={PRIMARY}
              />
            </View>

            <Text style={styles.emptyTitle}>
              No saved routes yet
            </Text>

            <Text style={styles.emptyText}>
              Tap the heart icon on any route to save it here for
              quick access.
            </Text>

            <TouchableOpacity
              style={styles.planButton}
              onPress={() => router.push('/(tabs)')}
              accessibilityLabel="Go to Route Planner"
            >
              <Text style={styles.planButtonText}>
                Plan a Route
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!loading && savedRoutes.length > 0 && (
          <View>
            <Text style={styles.savedCount}>
              {savedRoutes.length} saved route
              {savedRoutes.length === 1 ? '' : 's'}
            </Text>

            {savedRoutes.map((route) => (
              <TouchableOpacity
               key={route.id}
               style={styles.routeCard}
               onPress={() => setSelectedRoute(route)}
               activeOpacity={0.85}
               accessibilityLabel={`View saved route details from ${route.origin} to ${route.destination}`}
              >
                <View style={styles.routeCardContent}>
                  <View style={styles.routeMainContent}>
                    <View style={styles.trainBadgesRow}>
                      {route.trainLines.map((line: string) => (
                        <View
                          key={`${line}-${route.id}`}
                          style={[
                            styles.trainBadge,
                            {
                              backgroundColor:
                                LINE_COLORS[line] || '#0039A6',
                            },
                          ]}
                        >
                          <Text style={styles.trainBadgeText}>
                            {line}
                          </Text>
                        </View>
                      ))}
                    </View>

                    <Text style={styles.routeLineLabel}>
                      {route.trainLine} train
                    </Text>

                    <View style={styles.routeFactsRow}>
                      <View style={styles.routeFact}>
                        <MaterialIcons
                          name="swap-horiz"
                          size={15}
                          color={TEXT_SECONDARY}
                        />
                        <Text style={styles.routeFactText}>
                          {route.numTransfers === 0
                            ? 'No transfers'
                            : `${route.numTransfers} transfer${
                                route.numTransfers === 1 ? '' : 's'
                              }`}
                        </Text>
                      </View>

                      <View style={styles.routeFact}>
                        <MaterialIcons
                          name="directions-walk"
                          size={15}
                          color={TEXT_SECONDARY}
                        />
                        <Text style={styles.routeFactText}>
                          {route.estimatedWalkMinutes === 0
                            ? 'No walking'
                            : `~${route.estimatedWalkMinutes} min walk`}
                        </Text>
                      </View>

                      <View style={styles.routeFact}>
                        <MaterialIcons
                          name={
                            route.hasElevatorAtAllStops
                              ? 'elevator'
                              : 'stairs'
                          }
                          size={15}
                          color={
                            route.hasElevatorAtAllStops
                              ? SUCCESS
                              : ERROR_TEXT
                          }
                        />
                        <Text
                          style={[
                            styles.routeFactText,
                            {
                              color: route.hasElevatorAtAllStops
                                ? SUCCESS
                                : ERROR_TEXT,
                            },
                          ]}
                        >
                          {route.hasElevatorAtAllStops
                            ? 'Elevator at all stops'
                            : 'No elevator'}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={(event) => {
                      event.stopPropagation();
                      handleRemoveRoute(route.id);
                    }}
                    style={styles.favoriteButton}
                    accessibilityLabel="Remove from saved routes"
                  >
                    <MaterialIcons
                      name="favorite"
                      size={26}
                      color="#D93025"
                    />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
      <RouteDetailModal
        visible={selectedRoute !== null}
        route={selectedRoute}
        onClose={() => setSelectedRoute(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F4F7FF',
  },

  header: {
    backgroundColor: PRIMARY,
    paddingTop: 54,
    paddingBottom: 18,
    paddingHorizontal: 18,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: BACKGROUND,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 30,
  },

  loadingState: {
    alignItems: 'center',
    paddingTop: 50,
  },

  loadingText: {
    fontSize: 16,
    color: TEXT_SECONDARY,
  },

  emptyState: {
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
  },

  heartCircle: {
    backgroundColor: PRIMARY_LIGHT,
    borderRadius: 50,
    width: 90,
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    textAlign: 'center',
    marginBottom: 10,
  },

  emptyText: {
    fontSize: 16,
    color: TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 24,
  },

  planButton: {
    marginTop: 24,
    backgroundColor: PRIMARY,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 28,
    alignItems: 'center',
  },

  planButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: BACKGROUND,
  },

  savedCount: {
    fontSize: 14,
    color: TEXT_SECONDARY,
    fontWeight: '600',
    marginBottom: 12,
  },

  routeCard: {
    backgroundColor: BACKGROUND,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: '#001B4D',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },

  routeCardContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  routeMainContent: {
    flex: 1,
  },

  trainBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },

  trainBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },

  trainBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },

  routeLineLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    marginBottom: 8,
  },

  routeFactsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  routeFact: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
    marginBottom: 6,
  },

  routeFactText: {
    fontSize: 13,
    color: TEXT_SECONDARY,
    marginLeft: 3,
  },

  favoriteButton: {
    padding: 10,
    marginLeft: 4,
  },
});