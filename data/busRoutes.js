/*
 * Bus route patterns used by Wheels on Rails.
 *
 * For the MVP, we only store stops that are relevant
 * to our currently supported subway stations.
 *
 * The order of supportedStops is important:
 * busRouteEngine.js will use it to determine whether
 * a rider can board at the origin and later exit near
 * the destination without transferring.
 */

export const BUS_ROUTES = [
  // ============================================================
  // M1
  // ============================================================

  {
    id: 'M1-northbound',
    line: 'M1',
    direction: 'northbound',

    headsign: 'Harlem',
    directionLabel: 'Harlem-bound M1',

    gtfsShapeId: 'M010113',

    supportedStops: [
      // Union Square
      '404120',

      // Grand Central
      '400018',
    ],
  },

  {
    id: 'M1-southbound',
    line: 'M1',
    direction: 'southbound',

    headsign: 'SoHo',
    directionLabel: 'SoHo-bound M1',

    gtfsShapeId: 'M010004',

    supportedStops: [
      // Grand Central
      '404180',

      // Union Square
      '402857',
    ],
  },

  // ============================================================
  // M2
  // ============================================================

  {
    id: 'M2-northbound',
    line: 'M2',
    direction: 'northbound',

    headsign: 'Washington Heights',
    directionLabel: 'Washington Heights-bound M2',

    gtfsShapeId: 'M020092',

    supportedStops: [
      // Union Square
      '404120',

      // Grand Central
      '400018',
    ],
  },

  {
    id: 'M2-southbound',
    line: 'M2',
    direction: 'southbound',

    headsign: 'East Village',
    directionLabel: 'East Village-bound M2',

    gtfsShapeId: 'M020003',

    supportedStops: [
      // Grand Central
      '404180',

      // Union Square
      '402857',
    ],
  },

  // ============================================================
  // M3
  // ============================================================

  {
    id: 'M3-northbound',
    line: 'M3',
    direction: 'northbound',

    headsign: 'Fort George',
    directionLabel: 'Fort George-bound M3',

    gtfsShapeId: 'M030136',

    supportedStops: [
      // Union Square
      '404120',

      // Grand Central
      '400561',

      // 125th St
      '400397',
    ],
  },

  {
    id: 'M3-southbound',
    line: 'M3',
    direction: 'southbound',

    headsign: 'East Village',
    directionLabel: 'East Village-bound M3',

    gtfsShapeId: 'M030011',

    supportedStops: [
      // 125th St
      '400477',

      // Grand Central
      '404180',

      // Union Square
      '402857',
    ],
  },

  // ============================================================
  // M10
  // ============================================================

  {
    id: 'M10-northbound',
    line: 'M10',
    direction: 'northbound',

    headsign: 'Harlem',
    directionLabel: 'Harlem-bound M10',

    gtfsShapeId: 'M100015',

    supportedStops: [
      // Columbus Circle
      '404871',

      // 81st St
      '401252',

      // 96th St
      '401259',

      // 125th St
      '405182',
    ],
  },

  {
    id: 'M10-southbound',
    line: 'M10',
    direction: 'southbound',

    headsign: '57 St - Broadway',
    directionLabel: '57 St-bound M10',

    gtfsShapeId: 'M100013',

    supportedStops: [
      // 125th St
      '401318',

      // 96th St
      '401331',

      // 81st St
      '401339',

      // Columbus Circle
      '400861',
    ],
  },

  // ============================================================
  // M12
  // ============================================================

  {
    id: 'M12-northbound',
    line: 'M12',
    direction: 'northbound',

    headsign: 'Columbus Circle',
    directionLabel: 'Columbus Circle-bound M12',

    gtfsShapeId: 'M120075',

    supportedStops: [
      // 14th St / 8 Av
      '403897',

      // Columbus Circle
      '405299',
    ],
  },

  {
    id: 'M12-southbound',
    line: 'M12',
    direction: 'southbound',

    headsign: 'West Village',
    directionLabel: 'West Village-bound M12',

    gtfsShapeId: 'M120077',

    supportedStops: [
      // Columbus Circle
      '803243',

      // 14th St / 8 Av
      '903063',
    ],
  },

  // ============================================================
  // M14A-SBS
  // ============================================================

  {
    id: 'M14A-SBS-eastbound',
    line: 'M14A-SBS',
    direction: 'eastbound',

    headsign: 'Lower East Side',
    directionLabel: 'Lower East Side-bound M14A-SBS',

    gtfsShapeId: 'SB14A0002',

    supportedStops: [
      // 14th St / 8 Av
      '401575',

      // Union Square
      '404271',
    ],
  },

  {
    id: 'M14A-SBS-westbound',
    line: 'M14A-SBS',
    direction: 'westbound',

    headsign: 'Abingdon Square',
    directionLabel: 'Abingdon Sq-bound M14A-SBS',

    gtfsShapeId: 'SB14A0005',

    supportedStops: [
      // Union Square
      '403906',

      // 14th St / 8 Av
      '403897',
    ],
  },

  // ============================================================
  // M14D-SBS
  // ============================================================

  {
    id: 'M14D-SBS-eastbound',
    line: 'M14D-SBS',
    direction: 'eastbound',

    headsign: 'Lower East Side',
    directionLabel: 'Lower East Side-bound M14D-SBS',

    gtfsShapeId: 'SB14D0316',

    supportedStops: [
      // 14th St / 8 Av
      '401575',

      // Union Square
      '404271',
    ],
  },

  {
    id: 'M14D-SBS-westbound',
    line: 'M14D-SBS',
    direction: 'westbound',

    headsign: 'Chelsea Piers',
    directionLabel: 'Chelsea Piers-bound M14D-SBS',

    gtfsShapeId: 'SB14D0313',

    supportedStops: [
      // Union Square
      '403906',

      // 14th St / 8 Av
      '403897',
    ],
  },

  // ============================================================
  // M20
  // ============================================================

  {
    id: 'M20-northbound',
    line: 'M20',
    direction: 'northbound',

    headsign: 'Lincoln Center',
    directionLabel: 'Lincoln Center-bound M20',

    gtfsShapeId: 'M200507',

    supportedStops: [
      // 14th St / 8 Av
      '401223',

      // Times Square
      '404870',

      // Columbus Circle
      '404871',
    ],
  },

  {
    id: 'M20-southbound',
    line: 'M20',
    direction: 'southbound',

    headsign: 'South Ferry',
    directionLabel: 'South Ferry-bound M20',

    gtfsShapeId: 'M200003',

    supportedStops: [
      // Columbus Circle
      '400861',

      // Times Square
      '450045',

      // 14th St / 8 Av
      '405150',
    ],
  },

  // ============================================================
  // M42
  // ============================================================

  {
    id: 'M42-eastbound',
    line: 'M42',
    direction: 'eastbound',

    headsign: 'United Nations',
    directionLabel: 'United Nations-bound M42',

    gtfsShapeId: 'M420037',

    supportedStops: [
      // Times Square / Port Authority
      '403239',

      // Grand Central
      '403459',
    ],
  },

  {
    id: 'M42-westbound',
    line: 'M42',
    direction: 'westbound',

    headsign: 'West Side Pier',
    directionLabel: 'West Side-bound M42',

    gtfsShapeId: 'M420033',

    supportedStops: [
      // Grand Central
      '405241',

      // Times Square / Port Authority
      '401851',
    ],
  },

  // ============================================================
  // M104
  // ============================================================

  {
    id: 'M104-northbound',
    line: 'M104',
    direction: 'northbound',

    headsign: 'West Harlem',
    directionLabel: 'West Harlem-bound M104',

    gtfsShapeId: 'M1040172',

    supportedStops: [
      // Times Square
      '404870',

      // Columbus Circle
      '401016',
    ],
  },

  {
    id: 'M104-southbound',
    line: 'M104',
    direction: 'southbound',

    headsign: 'Times Square',
    directionLabel: 'Times Square-bound M104',

    gtfsShapeId: 'M1040003',

    supportedStops: [
      // 125th St
      '403139',

      // Columbus Circle
      '405521',

      // Times Square
      '404153',
    ],
  },
];


/*
 * Convenience helper for finding every directional
 * bus pattern that uses a particular line.
 */
export function getBusRoutePatternsForLine(
  line
) {
  return BUS_ROUTES.filter(
    (route) => route.line === line
  );
}


/*
 * Finds bus patterns containing both stops in the
 * correct travel order.
 *
 * Example:
 *
 * findBusPatternsBetweenStops(
 *   '401252',
 *   '405182'
 * )
 *
 * returns the northbound M10 because the 81st St
 * stop occurs before the 125th St stop.
 */
export function findBusPatternsBetweenStops(
  originStopId,
  destinationStopId
) {
  return BUS_ROUTES.filter((route) => {
    const originIndex =
      route.supportedStops.indexOf(
        originStopId
      );

    const destinationIndex =
      route.supportedStops.indexOf(
        destinationStopId
      );

    return (
      originIndex !== -1 &&
      destinationIndex !== -1 &&
      originIndex < destinationIndex
    );
  });
}