import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';
import MapView, {
  Marker,
  Polyline,
} from 'react-native-maps';

import { STATIONS } from '../data/stations';

const PRIMARY = '#0052CC';
const PRIMARY_LIGHT = '#E8F0FE';

const TEXT_PRIMARY = '#001B4D';
const TEXT_SECONDARY = '#3D5280';

const BACKGROUND = '#FFFFFF';
const BORDER = '#D0DCF0';

const SUCCESS = '#0A7A5C';
const ERROR_TEXT = '#A30000';

const BUS_BLUE = '#0039A6';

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

type RouteDetailModalProps = {
  visible: boolean;
  route: any | null;
  onClose: () => void;
};

export default function RouteDetailModal({
  visible,
  route,
  onClose,
}: RouteDetailModalProps) {
  if (!route) {
    return null;
  }

  const originStation = STATIONS.find(
    (station) =>
      station.name === route.origin
  );

  const destinationStation = STATIONS.find(
    (station) =>
      station.name === route.destination
  );

  /*
   * If this is a bus route and mapCoordinates
   * have been provided by routeEngine.js, use
   * those coordinates to size the map.
   *
   * Otherwise, fall back to the origin and
   * destination subway station coordinates.
   */
  const regionCoordinates =
    route.isBusRoute &&
    route.mapCoordinates?.length > 1
      ? route.mapCoordinates
      : originStation && destinationStation
        ? [
            {
              latitude:
                originStation.latitude,
              longitude:
                originStation.longitude,
            },
            {
              latitude:
                destinationStation.latitude,
              longitude:
                destinationStation.longitude,
            },
          ]
        : [];

  const initialRegion =
    regionCoordinates.length > 1
      ? {
          latitude:
            regionCoordinates.reduce(
              (
                total: number,
                point: any
              ) =>
                total +
                point.latitude,
              0
            ) /
            regionCoordinates.length,

          longitude:
            regionCoordinates.reduce(
              (
                total: number,
                point: any
              ) =>
                total +
                point.longitude,
              0
            ) /
            regionCoordinates.length,

          latitudeDelta: Math.max(
            Math.max(
              ...regionCoordinates.map(
                (point: any) =>
                  point.latitude
              )
            ) -
              Math.min(
                ...regionCoordinates.map(
                  (point: any) =>
                    point.latitude
                )
              ),
            0.03
          ) * 1.5,

          longitudeDelta: Math.max(
            Math.max(
              ...regionCoordinates.map(
                (point: any) =>
                  point.longitude
              )
            ) -
              Math.min(
                ...regionCoordinates.map(
                  (point: any) =>
                    point.longitude
                )
              ),
            0.03
          ) * 1.5,
        }
      : {
          latitude: 40.758,
          longitude: -73.9855,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        };

  /*
   * Subway polylines continue to use the
   * stations stored inside each route leg.
   */
  const subwayPolylines =
    !route.isBusRoute
      ? route.legs
          ?.map(
            (
              leg: any,
              legIndex: number
            ) => {
              const coordinates =
                leg.stations?.map(
                  (station: any) => ({
                    latitude:
                      station.latitude,
                    longitude:
                      station.longitude,
                  })
                ) ?? [];

              return {
                id: `leg-${legIndex}`,
                coordinates,
                color:
                  LINE_COLORS[
                    leg.lines?.[0]
                  ] || BUS_BLUE,
              };
            }
          )
          .filter(
            (polyline: any) =>
              polyline.coordinates
                .length > 1
          ) ?? []
      : [];

  /*
   * Bus routes use their own coordinate array
   * rather than subway station legs.
   *
   * The entire bus polyline is blue.
   */
  const busPolyline =
    route.isBusRoute &&
    route.mapCoordinates?.length > 1
      ? {
          id: `bus-${route.id}`,
          coordinates:
            route.mapCoordinates,
          color: BUS_BLUE,
        }
      : null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={onClose}
            style={styles.backButton}
            accessibilityLabel="Close route details"
          >
            <MaterialIcons
              name="arrow-back"
              size={24}
              color={BACKGROUND}
            />
          </TouchableOpacity>

          <Text
            style={styles.headerTitle}
          >
            Route Details
          </Text>
        </View>

        <View
          style={styles.mapContainer}
        >
          <MapView
            style={styles.map}
            initialRegion={initialRegion}
          >
            {subwayPolylines.map(
              (polyline: any) => (
                <Polyline
                  key={polyline.id}
                  coordinates={
                    polyline.coordinates
                  }
                  strokeColor={
                    polyline.color
                  }
                  strokeWidth={4}
                />
              )
            )}

            {busPolyline && (
              <Polyline
                key={busPolyline.id}
                coordinates={
                  busPolyline.coordinates
                }
                strokeColor={
                  busPolyline.color
                }
                strokeWidth={4}
              />
            )}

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

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={
            styles.scrollContent
          }
        >
          <View
            style={styles.routeCard}
          >
            {route.isBusRoute && (
              <View
                style={styles.busBanner}
              >
                <View
                  style={
                    styles.busIconCircle
                  }
                >
                  <MaterialIcons
                    name="directions-bus"
                    size={22}
                    color="#FFFFFF"
                  />
                </View>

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

            <Text
              style={styles.stationLabel}
            >
              FROM
            </Text>

            <Text
              style={styles.stationName}
            >
              {route.origin}
            </Text>

            <View
              style={styles.routeArrow}
            >
              <MaterialIcons
                name={
                  route.isBusRoute
                    ? 'directions-bus'
                    : 'arrow-downward'
                }
                size={22}
                color={PRIMARY}
              />
            </View>

            <Text
              style={styles.stationLabel}
            >
              TO
            </Text>

            <Text
              style={styles.stationName}
            >
              {route.destination}
            </Text>

            <View
              style={styles.divider}
            />

            {route.isBusRoute ? (
              <>
                <View
                  style={
                    styles.busRouteRow
                  }
                >
                  <View
                    style={styles.busBadge}
                  >
                    <MaterialIcons
                      name="directions-bus"
                      size={17}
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
                      styles.busRouteLines
                    }
                  >
                    {route.trainLines?.join(
                      ' / '
                    )}
                  </Text>
                </View>

                <Text
                  style={
                    styles.busDirection
                  }
                >
                  {
                    route.busDirectionLabel
                  }
                </Text>
              </>
            ) : (
              <Text
                style={styles.trainLine}
              >
                {route.trainLine}
              </Text>
            )}

            <View
              style={
                styles.detailsContainer
              }
            >
              <View
                style={styles.detailItem}
              >
                <MaterialIcons
                  name="swap-horiz"
                  size={18}
                  color={TEXT_SECONDARY}
                />

                <Text
                  style={styles.detailText}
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
                style={styles.detailItem}
              >
                <MaterialIcons
                  name="directions-walk"
                  size={18}
                  color={TEXT_SECONDARY}
                />

                <Text
                  style={styles.detailText}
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
                    styles.detailItem
                  }
                >
                  <MaterialIcons
                    name="accessible"
                    size={18}
                    color={SUCCESS}
                  />

                  <Text
                    style={[
                      styles.detailText,
                      {
                        color:
                          SUCCESS,
                      },
                    ]}
                  >
                    Accessible surface
                    route
                  </Text>
                </View>
              ) : (
                <View
                  style={
                    styles.detailItem
                  }
                >
                  <MaterialIcons
                    name={
                      route.hasElevatorAtAllStops
                        ? 'elevator'
                        : 'stairs'
                    }
                    size={18}
                    color={
                      route.hasElevatorAtAllStops
                        ? SUCCESS
                        : ERROR_TEXT
                    }
                  />

                  <Text
                    style={[
                      styles.detailText,
                      {
                        color:
                          route.hasElevatorAtAllStops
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
              )}
            </View>
          </View>

          {route.isBusRoute && (
            <View
              style={
                styles.busTripCard
              }
            >
              <View
                style={
                  styles.busTripHeader
                }
              >
                <MaterialIcons
                  name="directions-bus"
                  size={20}
                  color={PRIMARY}
                />

                <Text
                  style={
                    styles.busTripTitle
                  }
                >
                  Bus trip
                </Text>
              </View>

              <View
                style={
                  styles.busTripDetail
                }
              >
                <Text
                  style={
                    styles.busTripLabel
                  }
                >
                  BOARD AT
                </Text>

                <Text
                  style={
                    styles.busTripValue
                  }
                >
                  {route.boardStop}
                </Text>
              </View>

              <View
                style={
                  styles.busTripDetail
                }
              >
                <Text
                  style={
                    styles.busTripLabel
                  }
                >
                  GET OFF AT
                </Text>

                <Text
                  style={
                    styles.busTripValue
                  }
                >
                  {route.exitStop}
                </Text>
              </View>

              <View
                style={
                  styles.busTripDetail
                }
              >
                <Text
                  style={
                    styles.busTripLabel
                  }
                >
                  FINAL WALK
                </Text>

                <Text
                  style={
                    styles.busTripValue
                  }
                >
                  {route.finalWalk}
                </Text>
              </View>
            </View>
          )}

          <View
            style={
              styles.directionsCard
            }
          >
            <View
              style={
                styles.directionsHeader
              }
            >
              {route.isBusRoute && (
                <MaterialIcons
                  name="directions-bus"
                  size={20}
                  color={PRIMARY}
                />
              )}

              <Text
                style={[
                  styles.directionsTitle,
                  route.isBusRoute &&
                    styles.directionsTitleWithIcon,
                ]}
              >
                Step-by-step directions
              </Text>
            </View>

            {route.steps?.map(
              (
                step: string,
                index: number
              ) => (
                <View
                  key={index}
                  style={
                    styles.stepRow
                  }
                >
                  <View
                    style={
                      route.isBusRoute
                        ? styles.busStepNumber
                        : styles.stepNumber
                    }
                  >
                    <Text
                      style={
                        route.isBusRoute
                          ? styles.busStepNumberText
                          : styles.stepNumberText
                      }
                    >
                      {index + 1}
                    </Text>
                  </View>

                  <Text
                    style={styles.stepText}
                  >
                    {step}
                  </Text>
                </View>
              )
            )}
          </View>

          {route.hasUndergroundTransferWalk &&
            !route.isBusRoute && (
              <View
                style={styles.noticeCard}
              >
                <MaterialIcons
                  name="info-outline"
                  size={20}
                  color={PRIMARY}
                />

                <Text
                  style={
                    styles.noticeText
                  }
                >
                  This route includes an
                  underground transfer
                  walk.
                </Text>
              </View>
            )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F4F7FF',
  },

  header: {
    backgroundColor: PRIMARY,
    paddingTop: 18,
    paddingBottom: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },

  backButton: {
    padding: 6,
    marginRight: 10,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: BACKGROUND,
    flex: 1,
  },

  mapContainer: {
    height: 280,
    backgroundColor: BACKGROUND,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },

  map: {
    flex: 1,
    width: '100%',
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  routeCard: {
    backgroundColor: BACKGROUND,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 16,
  },

  busBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PRIMARY_LIGHT,
    borderRadius: 12,
    padding: 12,
    marginBottom: 18,
  },

  busIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: BUS_BLUE,
    alignItems: 'center',
    justifyContent: 'center',
  },

  busBannerText: {
    flex: 1,
    marginLeft: 10,
  },

  busBannerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: PRIMARY,
    marginBottom: 2,
  },

  busBannerDescription: {
    fontSize: 13,
    color: TEXT_SECONDARY,
  },

  stationLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: TEXT_SECONDARY,
    marginBottom: 4,
  },

  stationName: {
    fontSize: 18,
    fontWeight: '700',
    color: TEXT_PRIMARY,
  },

  routeArrow: {
    paddingVertical: 10,
  },

  divider: {
    height: 1,
    backgroundColor: BORDER,
    marginVertical: 16,
  },

  trainLine: {
    fontSize: 22,
    fontWeight: '800',
    color: PRIMARY,
    marginBottom: 14,
  },

  busRouteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },

  busBadge: {
    height: 30,
    borderRadius: 15,
    backgroundColor: BUS_BLUE,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },

  busBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 4,
  },

  busRouteLines: {
    fontSize: 22,
    fontWeight: '800',
    color: PRIMARY,
    marginLeft: 10,
  },

  busDirection: {
    fontSize: 14,
    fontWeight: '600',
    color: TEXT_SECONDARY,
    lineHeight: 20,
    marginBottom: 14,
  },

  detailsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 18,
    marginBottom: 10,
  },

  detailText: {
    fontSize: 14,
    color: TEXT_SECONDARY,
    marginLeft: 5,
  },

  busTripCard: {
    backgroundColor: BACKGROUND,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 16,
  },

  busTripHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },

  busTripTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    marginLeft: 8,
  },

  busTripDetail: {
    marginBottom: 14,
  },

  busTripLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: TEXT_SECONDARY,
    marginBottom: 4,
  },

  busTripValue: {
    fontSize: 15,
    fontWeight: '600',
    color: TEXT_PRIMARY,
    lineHeight: 21,
  },

  directionsCard: {
    backgroundColor: BACKGROUND,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: BORDER,
  },

  directionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },

  directionsTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: TEXT_PRIMARY,
  },

  directionsTitleWithIcon: {
    marginLeft: 8,
  },

  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
  },

  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: PRIMARY_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  stepNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: PRIMARY,
  },

  busStepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: BUS_BLUE,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  busStepNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  stepText: {
    flex: 1,
    fontSize: 15,
    color: TEXT_SECONDARY,
    lineHeight: 22,
  },

  noticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: PRIMARY_LIGHT,
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
  },

  noticeText: {
    flex: 1,
    fontSize: 13,
    color: TEXT_PRIMARY,
    marginLeft: 8,
    lineHeight: 19,
  },
});