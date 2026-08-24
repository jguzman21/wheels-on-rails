import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';

import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';

import RouteDetailModal from '../../components/RouteDetailModal';
import StationPickerModal from '../../components/StationPickerModal';
import { STATIONS } from '../../data/stations';
import { generateRoutes } from '../../routing/routeEngine';

import {
  loadSavedRoutes,
  removeRoute,
  saveRoute,
} from '../../storage/favorites';

import { loadPreferences } from '../../storage/preferences';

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

export default function MainAppScreen() {
  const insets = useSafeAreaInsets();

  const [fromStation, setFromStation] = useState('');
  const [toStation, setToStation] = useState('');
  const [selectedRoute, setSelectedRoute] =
    useState<any | null>(null);

  const [pickerTarget, setPickerTarget] = useState<
    'from' | 'to' | null
  >(null);

  const [routes, setRoutes] = useState<any[]>([]);
  const [error, setError] = useState('');

  const [savedRouteIds, setSavedRouteIds] =
    useState<string[]>([]);

  const [preferences, setPreferences] = useState({
    elevator_requirement: 'must_have',
    avoid_long_underground_walks: false,
  });

  const [
    usingCurrentLocation,
    setUsingCurrentLocation,
  ] = useState(false);

  const [
    currentLocationLabel,
    setCurrentLocationLabel,
  ] = useState('');

  const originStation = STATIONS.find(
    (station) => station.name === fromStation
  );

  const destinationStation = STATIONS.find(
    (station) => station.name === toStation
  );

  useFocusEffect(
    useCallback(() => {
      async function loadScreenData() {
        const savedRoutes = await loadSavedRoutes();

        setSavedRouteIds(
          savedRoutes.map(
            (route: any) => route.id
          )
        );

        const savedPreferences =
          await loadPreferences({
            elevator_requirement: 'must_have',
            avoid_long_underground_walks: false,
          });

        setPreferences(savedPreferences);
      }

      loadScreenData();
    }, [])
  );

  function getDistanceInKm(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) {
    const R = 6371;

    const dLat =
      ((lat2 - lat1) * Math.PI) / 180;

    const dLon =
      ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;

    const c =
      2 *
      Math.atan2(
        Math.sqrt(a),
        Math.sqrt(1 - a)
      );

    return R * c;
  }

  function findClosestStation(
    latitude: number,
    longitude: number
  ) {
    let closestStation = null;
    let closestDistance = Infinity;

    STATIONS.forEach((station) => {
      const distance = getDistanceInKm(
        latitude,
        longitude,
        station.latitude,
        station.longitude
      );

      if (distance < closestDistance) {
        closestDistance = distance;
        closestStation = station;
      }
    });

    return closestStation;
  }

  async function handleUseCurrentLocation() {
    setError('');
    setRoutes([]);

    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        setUsingCurrentLocation(false);
        setCurrentLocationLabel('');

        setError(
          'Location permission is required to use your current location.'
        );

        return;
      }

      const location =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

      const closestStation =
        findClosestStation(
          location.coords.latitude,
          location.coords.longitude
        );

      if (!closestStation) {
        setUsingCurrentLocation(false);
        setCurrentLocationLabel('');

        setError(
          'We could not find a supported station near your current location.'
        );

        return;
      }

      setFromStation(closestStation.name);

      setUsingCurrentLocation(true);

      setCurrentLocationLabel(
        `Current location · Nearest station: ${closestStation.name}`
      );
    } catch (locationError) {
      console.error(
        'Could not get current location:',
        locationError
      );

      setUsingCurrentLocation(false);

      setCurrentLocationLabel('');

      setError(
        'We could not access your current location. Please try again or choose a station manually.'
      );
    }
  }

  function routeHasLongPortAuthorityTransfer(
    route: any
  ) {
    if (route.isElevatorFallback) {
      return false;
    }

    return (
      route.legs?.some(
        (leg: any, index: number) =>
          index < route.legs.length - 1 &&
          leg.toStation ===
            '42nd St - Port Authority Bus Terminal/Time Sq'
      ) ?? false
    );
  }

  function routeViolatesUndergroundWalkPreference(
    route: any
  ) {
    return (
      preferences.avoid_long_underground_walks &&
      routeHasLongPortAuthorityTransfer(route)
    );
  }

  function routeViolatesElevatorPreference(
    route: any
  ) {
    if (route.isBusRoute) {
      return false;
    }

    return (
      preferences.elevator_requirement ===
        'must_have' &&
      !route.hasElevatorAtAllStops
    );
  }

  function handleFindRoute() {
    setError('');
    setRoutes([]);

    if (!fromStation || !toStation) {
      setError(
        'Please select both an origin and destination station.'
      );

      return;
    }

    if (fromStation === toStation) {
      setError(
        'Origin and destination cannot be the same station.'
      );

      return;
    }

    const results =
      generateRoutes(
        fromStation,
        toStation
      );

    if (results.length === 0) {
      setError(
        'No route found between these stations.'
      );

      return;
    }

    setRoutes(results);
  }

  function handleSelectFrom(
    stationName: string
  ) {
    setFromStation(stationName);

    setUsingCurrentLocation(false);
    setCurrentLocationLabel('');

    setRoutes([]);
    setError('');
  }

  function handleSelectTo(
    stationName: string
  ) {
    setToStation(stationName);

    setRoutes([]);
    setError('');
  }

  async function handleToggleFavorite(
    route: any
  ) {
    const isSaved =
      savedRouteIds.includes(route.id);

    if (isSaved) {
      const updatedRoutes =
        await removeRoute(route.id);

      setSavedRouteIds(
        updatedRoutes.map(
          (savedRoute: any) =>
            savedRoute.id
        )
      );
    } else {
      const updatedRoutes =
        await saveRoute(route);

      setSavedRouteIds(
        updatedRoutes.map(
          (savedRoute: any) =>
            savedRoute.id
        )
      );
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <View
          style={[
            styles.heroSection,
            {
              paddingTop:
                insets.top + 4,
            },
          ]}
        >
          <View style={styles.brandRow}>
            <MaterialIcons
              name="train"
              size={24}
              color="#FFFFFF"
            />

            <Text style={styles.brandTitle}>
              Wheels on Rails
            </Text>
          </View>

          <View style={styles.stationCard}>
            <TouchableOpacity
              style={styles.stationRow}
              onPress={() =>
                setPickerTarget('from')
              }
              accessibilityLabel={`From: ${fromStation}`}
            >
              <MaterialIcons
                name="radio-button-on"
                size={18}
                color="#0052CC"
              />

              <View
                style={
                  styles.stationRowText
                }
              >
                <Text
                  style={
                    styles.stationLabel
                  }
                >
                  FROM
                </Text>

                <Text
                  style={[
                    styles.stationName,
                    !fromStation &&
                      styles.placeholderText,
                  ]}
                >
                  {usingCurrentLocation &&
                  currentLocationLabel
                    ? currentLocationLabel
                    : fromStation ||
                      'Select origin station'}
                </Text>
              </View>

              {fromStation ? (
                <TouchableOpacity
                  onPress={(event) => {
                    event.stopPropagation();

                    setFromStation('');

                    setUsingCurrentLocation(
                      false
                    );

                    setCurrentLocationLabel(
                      ''
                    );

                    setRoutes([]);
                    setError('');
                  }}
                  style={
                    styles.clearButton
                  }
                  accessibilityLabel="Clear origin station"
                >
                  <MaterialIcons
                    name="close"
                    size={20}
                    color="#6B82A8"
                  />
                </TouchableOpacity>
              ) : (
                <MaterialIcons
                  name="expand-more"
                  size={22}
                  color="#6B82A8"
                />
              )}
            </TouchableOpacity>

            <View
              style={
                styles.stationDivider
              }
            />

            <TouchableOpacity
              style={styles.stationRow}
              onPress={() =>
                setPickerTarget('to')
              }
              accessibilityLabel={`To: ${toStation}`}
            >
              <MaterialIcons
                name="place"
                size={19}
                color="#D93025"
              />

              <View
                style={
                  styles.stationRowText
                }
              >
                <Text
                  style={
                    styles.stationLabel
                  }
                >
                  TO
                </Text>

                <Text
                  style={[
                    styles.stationName,
                    !toStation &&
                      styles.placeholderText,
                  ]}
                >
                  {toStation ||
                    'Select destination station'}
                </Text>
              </View>

              {toStation ? (
                <TouchableOpacity
                  onPress={(event) => {
                    event.stopPropagation();

                    setToStation('');
                    setRoutes([]);
                    setError('');
                  }}
                  style={
                    styles.clearButton
                  }
                  accessibilityLabel="Clear destination station"
                >
                  <MaterialIcons
                    name="close"
                    size={20}
                    color="#6B82A8"
                  />
                </TouchableOpacity>
              ) : (
                <MaterialIcons
                  name="expand-more"
                  size={22}
                  color="#6B82A8"
                />
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.findButton}
            onPress={handleFindRoute}
            accessibilityLabel="Find Routes"
          >
            <MaterialIcons
              name="search"
              size={20}
              color="#FFFFFF"
            />

            <Text
              style={
                styles.findButtonText
              }
            >
              Find Routes
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: 40.758,
              longitude: -73.9855,
              latitudeDelta: 0.15,
              longitudeDelta: 0.15,
            }}
          >
            {originStation && (
              <Marker
                coordinate={{
                  latitude:
                    originStation.latitude,
                  longitude:
                    originStation.longitude,
                }}
                title={
                  originStation.name
                }
                description="Origin"
                pinColor="#0052CC"
              />
            )}

            {destinationStation && (
              <Marker
                coordinate={{
                  latitude:
                    destinationStation.latitude,
                  longitude:
                    destinationStation.longitude,
                }}
                title={
                  destinationStation.name
                }
                description="Destination"
                pinColor="#D93025"
              />
            )}
          </MapView>
        </View>

        {!fromStation &&
          !toStation && (
            <View
              style={
                styles.emptyPlannerState
              }
            >
              <View
                style={
                  styles.mapIconCircle
                }
              >
                <MaterialIcons
                  name="map"
                  size={44}
                  color="#0052CC"
                />
              </View>

              <Text
                style={
                  styles.emptyPlannerTitle
                }
              >
                Plan your trip
              </Text>

              <Text
                style={
                  styles.emptyPlannerText
                }
              >
                Select an origin and
                destination to see
                accessible routes.
              </Text>
            </View>
          )}

        {error !== '' && (
          <View style={styles.errorBox}>
            <Text
              style={styles.errorText}
            >
              {error}
            </Text>
          </View>
        )}

        {routes.length > 0 && (
          <View
            style={
              styles.resultsSection
            }
          >
            <Text
              style={
                styles.resultsTitle
              }
            >
              {routes.length} route
              {routes.length === 1
                ? ''
                : 's'}{' '}
              found
            </Text>

            {routes.map((route) => {
              const
                hasUndergroundWalkWarning =
                  routeViolatesUndergroundWalkPreference(
                    route
                  );

              const
                hasElevatorWarning =
                  routeViolatesElevatorPreference(
                    route
                  );

              return (
                <TouchableOpacity
                  key={route.id}
                  style={
                    styles.routeCard
                  }
                  onPress={() =>
                    setSelectedRoute(
                      route
                    )
                  }
                  activeOpacity={0.85}
                  accessibilityLabel={
                    route.isBusRoute
                      ? `View bus route details for ${route.origin} to ${route.destination}`
                      : route.isElevatorFallback
                        ? `View elevator backup route details for ${route.origin} to ${route.destination}`
                        : `View route details for ${route.origin} to ${route.destination}`
                  }
                >
                  <View
                    style={
                      styles.routeCardContent
                    }
                  >
                    <View
                      style={
                        styles.routeMainContent
                      }
                    >
                      {route.isElevatorFallback && (
                        <View
                          style={
                            styles.fallbackBanner
                          }
                        >
                          <MaterialIcons
                            name="elevator"
                            size={18}
                            color="#7A4A00"
                          />

                          <View
                            style={
                              styles.fallbackBannerText
                            }
                          >
                            <Text
                              style={
                                styles.fallbackTitle
                              }
                            >
                              {route.fallbackTitle ||
                                'Elevator backup route'}
                            </Text>

                            <Text
                              style={
                                styles.fallbackText
                              }
                            >
                              {route.fallbackCondition ||
                                'Use this route only if downtown-platform elevator access at Columbus Circle is unavailable.'}
                            </Text>
                          </View>
                        </View>
                      )}

                      {hasElevatorWarning && (
                        <View
                          style={
                            styles.preferenceWarningBanner
                          }
                        >
                          <MaterialIcons
                            name="warning-amber"
                            size={18}
                            color="#9A5A00"
                          />

                          <View
                            style={
                              styles.preferenceWarningText
                            }
                          >
                            <Text
                              style={
                                styles.preferenceWarningTitle
                              }
                            >
                              Doesn't match
                              your preferences
                            </Text>

                            <Text
                              style={
                                styles.preferenceWarningBody
                              }
                            >
                              This route does
                              not have elevator
                              access at all
                              required subway
                              stations.
                            </Text>
                          </View>
                        </View>
                      )}

                      {hasUndergroundWalkWarning && (
                        <View
                          style={
                            styles.preferenceWarningBanner
                          }
                        >
                          <MaterialIcons
                            name="warning-amber"
                            size={18}
                            color="#9A5A00"
                          />

                          <View
                            style={
                              styles.preferenceWarningText
                            }
                          >
                            <Text
                              style={
                                styles.preferenceWarningTitle
                              }
                            >
                              Doesn't match
                              your preferences
                            </Text>

                            <Text
                              style={
                                styles.preferenceWarningBody
                              }
                            >
                              Includes a
                              longer
                              underground
                              transfer at
                              42nd St -
                              Port
                              Authority /
                              Times Sq.
                            </Text>
                          </View>
                        </View>
                      )}

                      {route.isBusRoute && (
                        <View
                          style={
                            styles.busBanner
                          }
                        >
                          <MaterialIcons
                            name="directions-bus"
                            size={18}
                            color="#003D99"
                          />

                          <View
                            style={
                              styles.busBannerText
                            }
                          >
                            <Text
                              style={
                                styles.busBannerTitle
                              }
                            >
                              Bus option
                            </Text>

                            <Text
                              style={
                                styles.busBannerDescription
                              }
                            >
                              Accessible
                              surface-transit
                              alternative
                            </Text>
                          </View>
                        </View>
                      )}

                      {route.isBusRoute ? (
                        <>
                          <View
                            style={
                              styles.busRouteRow
                            }
                          >
                            <View
                              style={
                                styles.busBadge
                              }
                            >
                              <MaterialIcons
                                name="directions-bus"
                                size={16}
                                color="#FFFFFF"
                              />

                              <Text
                                style={
                                  styles.busBadgeText
                                }
                              >
                                BUS
                              </Text>
                            </View>

                            <Text
                              style={
                                styles.busRouteName
                              }
                            >
                              {route.trainLines.join(
                                ' / '
                              )}
                            </Text>
                          </View>

                          <Text
                            style={
                              styles.routeLineLabel
                            }
                          >
                            {
                              route.busDirectionLabel
                            }
                          </Text>
                        </>
                      ) : (
                        <>
                          <View
                            style={
                              styles.trainBadgesRow
                            }
                          >
                            {route.trainLines.map(
                              (
                                line: string
                              ) => (
                                <View
                                  key={`${line}-${route.id}`}
                                  style={[
                                    styles.trainBadge,
                                    {
                                      backgroundColor:
                                        LINE_COLORS[
                                          line
                                        ] ||
                                        '#0039A6',
                                    },
                                  ]}
                                >
                                  <Text
                                    style={
                                      styles.trainBadgeText
                                    }
                                  >
                                    {line}
                                  </Text>
                                </View>
                              )
                            )}
                          </View>

                          <Text
                            style={
                              styles.routeLineLabel
                            }
                          >
                            {
                              route.trainLine
                            }{' '}
                            train
                          </Text>
                        </>
                      )}

                      <View
                        style={
                          styles.routeFactsRow
                        }
                      >
                        <View
                          style={
                            styles.routeFact
                          }
                        >
                          <MaterialIcons
                            name="swap-horiz"
                            size={15}
                            color="#3D5280"
                          />

                          <Text
                            style={
                              styles.routeFactText
                            }
                          >
                            {route.numTransfers ===
                            0
                              ? 'No transfers'
                              : `${route.numTransfers} transfer${
                                  route.numTransfers ===
                                  1
                                    ? ''
                                    : 's'
                                }`}
                          </Text>
                        </View>

                        <View
                          style={
                            styles.routeFact
                          }
                        >
                          <MaterialIcons
                            name="directions-walk"
                            size={15}
                            color="#3D5280"
                          />

                          <Text
                            style={
                              styles.routeFactText
                            }
                          >
                            {route.estimatedWalkMinutes ===
                            0
                              ? 'No walking'
                              : `~${route.estimatedWalkMinutes} min walk`}
                          </Text>
                        </View>

                        {route.isBusRoute ? (
                          <View
                            style={
                              styles.routeFact
                            }
                          >
                            <MaterialIcons
                              name="accessible"
                              size={16}
                              color="#0A7A5C"
                            />

                            <Text
                              style={[
                                styles.routeFactText,
                                {
                                  color:
                                    '#0A7A5C',
                                },
                              ]}
                            >
                              Accessible
                              surface route
                            </Text>
                          </View>
                        ) : (
                          <View
                            style={
                              styles.routeFact
                            }
                          >
                            <MaterialIcons
                              name={
                                route.hasElevatorAtAllStops
                                  ? 'elevator'
                                  : 'stairs'
                              }
                              size={15}
                              color={
                                route.hasElevatorAtAllStops
                                  ? '#0A7A5C'
                                  : '#A30000'
                              }
                            />

                            <Text
                              style={[
                                styles.routeFactText,
                                {
                                  color:
                                    route.hasElevatorAtAllStops
                                      ? '#0A7A5C'
                                      : '#A30000',
                                },
                              ]}
                            >
                              {route.hasElevatorAtAllStops
                                ? 'Elevator at all stops'
                                : 'No elevator'}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>

                    <TouchableOpacity
                      onPress={(
                        event
                      ) => {
                        event.stopPropagation();

                        handleToggleFavorite(
                          route
                        );
                      }}
                      style={
                        styles.favoriteButton
                      }
                      accessibilityLabel={
                        savedRouteIds.includes(
                          route.id
                        )
                          ? 'Remove from favorites'
                          : 'Save to favorites'
                      }
                    >
                      <MaterialIcons
                        name={
                          savedRouteIds.includes(
                            route.id
                          )
                            ? 'favorite'
                            : 'favorite-border'
                        }
                        size={26}
                        color={
                          savedRouteIds.includes(
                            route.id
                          )
                            ? '#D93025'
                            : '#6B82A8'
                        }
                      />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      <StationPickerModal
        visible={
          pickerTarget === 'from'
        }
        label="Origin Station"
        onClose={() =>
          setPickerTarget(null)
        }
        onSelect={handleSelectFrom}
        showCurrentLocation
        onSelectCurrentLocation={
          handleUseCurrentLocation
        }
      />

      <StationPickerModal
        visible={pickerTarget === 'to'}
        label="Destination Station"
        onClose={() =>
          setPickerTarget(null)
        }
        onSelect={handleSelectTo}
      />

      <RouteDetailModal
        visible={
          selectedRoute !== null
        }
        route={selectedRoute}
        onClose={() =>
          setSelectedRoute(null)
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F4F7FF',
  },

  container: {
    flex: 1,
    backgroundColor: '#F4F7FF',
  },

  content: {
    paddingBottom: 40,
  },

  heroSection: {
    backgroundColor: '#0052CC',
    paddingHorizontal: 18,
    paddingBottom: 22,
  },

  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },

  brandTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginLeft: 8,
  },

  stationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },

  stationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },

  stationRowText: {
    flex: 1,
    marginLeft: 12,
  },

  stationLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B82A8',
    marginBottom: 2,
  },

  stationName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#001B4D',
  },

  stationDivider: {
    height: 1,
    backgroundColor: '#D0DCF0',
  },

  findButton: {
    marginTop: 14,
    backgroundColor: '#001B4D',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },

  findButtonText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    marginLeft: 8,
  },

  mapContainer: {
    height: 240,
    width: '100%',
    borderBottomWidth: 1,
    borderBottomColor: '#D0DCF0',
  },

  map: {
    flex: 1,
    width: '100%',
  },

  errorBox: {
    backgroundColor: '#FFF0F0',
    borderRadius: 12,
    padding: 14,
    marginTop: 20,
    marginHorizontal: 18,
  },

  errorText: {
    color: '#A30000',
    fontSize: 15,
  },

  resultsSection: {
    marginTop: 26,
    marginHorizontal: 18,
  },

  resultsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#001B4D',
    marginBottom: 12,
  },

  routeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#D0DCF0',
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

  fallbackBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFF7E6',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },

  fallbackBannerText: {
    flex: 1,
    marginLeft: 8,
  },

  fallbackTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#7A4A00',
    marginBottom: 2,
  },

  fallbackText: {
    fontSize: 12,
    color: '#7A4A00',
    lineHeight: 17,
  },

  preferenceWarningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFF4E5',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0C36D',
  },

  preferenceWarningText: {
    flex: 1,
    marginLeft: 8,
  },

  preferenceWarningTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#9A5A00',
    marginBottom: 2,
  },

  preferenceWarningBody: {
    fontSize: 12,
    color: '#7A4A00',
    lineHeight: 17,
  },

  busBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#E8F0FE',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },

  busBannerText: {
    flex: 1,
    marginLeft: 8,
  },

  busBannerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#003D99',
    marginBottom: 2,
  },

  busBannerDescription: {
    fontSize: 12,
    color: '#3D5280',
    lineHeight: 17,
  },

  busRouteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },

  busBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0039A6',
    borderRadius: 12,
    paddingHorizontal: 9,
    height: 28,
  },

  busBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 4,
  },

  busRouteName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#001B4D',
    marginLeft: 8,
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
    color: '#001B4D',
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
    color: '#3D5280',
    marginLeft: 3,
  },

  favoriteButton: {
    padding: 10,
    marginLeft: 4,
  },

  placeholderText: {
    color: '#6B82A8',
    fontWeight: '400',
  },

  clearButton: {
    padding: 6,
  },

  emptyPlannerState: {
    alignItems: 'center',
    paddingTop: 46,
    paddingHorizontal: 24,
  },

  mapIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#E8F0FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  emptyPlannerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#001B4D',
    textAlign: 'center',
    marginBottom: 10,
  },

  emptyPlannerText: {
    fontSize: 16,
    color: '#3D5280',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 320,
  },
});