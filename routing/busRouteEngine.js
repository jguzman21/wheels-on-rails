import {
  BUS_STOPS,
  BUS_STOPS_NEAR_STATION,
} from '../data/busStops';

import {
  BUS_ROUTES,
} from '../data/busRoutes';

import {
  getBusShape,
} from '../data/busShapes';


const MAX_WALK_DISTANCE_METERS = 375;

const WALKING_METERS_PER_MINUTE = 70;


/*
 * Convert walking distance in meters into an
 * estimated number of walking minutes.
 */
function metersToWalkingMinutes(meters) {
  if (!meters || meters <= 0) {
    return 0;
  }

  return Math.max(
    1,
    Math.ceil(
      meters / WALKING_METERS_PER_MINUTE
    )
  );
}


/*
 * Return the bus stops associated with one of our
 * supported subway stations.
 */
function getNearbyBusStops(stationName) {
  const nearbyStops =
    BUS_STOPS_NEAR_STATION[stationName] || [];

  return nearbyStops
    .filter(
      (entry) =>
        entry.walkDistanceMeters <=
        MAX_WALK_DISTANCE_METERS
    )
    .map((entry) => {
      const stop =
        BUS_STOPS[entry.stopId];

      if (!stop) {
        return null;
      }

      return {
        ...stop,

        walkDistanceMeters:
          entry.walkDistanceMeters,
      };
    })
    .filter(Boolean);
}


/*
 * Determine whether a directional bus pattern
 * can take a rider directly from originStopId
 * to destinationStopId.
 */
function routeConnectsStops(
  route,
  originStopId,
  destinationStopId
) {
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
}


/*
 * Project a bus stop onto a single segment of the
 * GTFS polyline.
 *
 * Returns:
 *
 * {
 *   latitude,
 *   longitude,
 *   t,
 *   distanceSquared
 * }
 *
 * t = 0 means the start of the segment.
 * t = 1 means the end of the segment.
 */
function projectStopOntoSegment(
  stop,
  segmentStart,
  segmentEnd
) {
  /*
   * Longitude degrees get physically smaller as
   * latitude increases, so scale longitude for a
   * more realistic distance comparison.
   */
  const referenceLatitude =
    (
      stop.latitude +
      segmentStart.latitude +
      segmentEnd.latitude
    ) / 3;

  const longitudeScale =
    Math.cos(
      referenceLatitude *
      Math.PI /
      180
    );

  const stopX =
    stop.longitude *
    longitudeScale;

  const stopY =
    stop.latitude;

  const startX =
    segmentStart.longitude *
    longitudeScale;

  const startY =
    segmentStart.latitude;

  const endX =
    segmentEnd.longitude *
    longitudeScale;

  const endY =
    segmentEnd.latitude;

  const segmentX =
    endX - startX;

  const segmentY =
    endY - startY;

  const segmentLengthSquared =
    segmentX * segmentX +
    segmentY * segmentY;

  let t = 0;

  if (segmentLengthSquared > 0) {
    t =
      (
        (stopX - startX) *
          segmentX +
        (stopY - startY) *
          segmentY
      ) /
      segmentLengthSquared;

    t = Math.max(
      0,
      Math.min(1, t)
    );
  }

  const projectedX =
    startX +
    t * segmentX;

  const projectedY =
    startY +
    t * segmentY;

  const xDifference =
    stopX - projectedX;

  const yDifference =
    stopY - projectedY;

  return {
    /*
     * We calculate the projected point for finding
     * the correct section of the polyline.
     *
     * The final displayed route will still begin/end
     * at the exact GTFS bus-stop coordinates.
     */
    latitude:
      segmentStart.latitude +
      t *
        (
          segmentEnd.latitude -
          segmentStart.latitude
        ),

    longitude:
      segmentStart.longitude +
      t *
        (
          segmentEnd.longitude -
          segmentStart.longitude
        ),

    t,

    distanceSquared:
      xDifference *
        xDifference +
      yDifference *
        yDifference,
  };
}


/*
 * Find the point on the entire GTFS shape that is
 * closest to a bus stop.
 *
 * Unlike the old implementation, this checks the
 * full line segments rather than only their stored
 * vertices.
 */
function findClosestPointOnShape(
  shapeCoordinates,
  stop
) {
  if (
    !shapeCoordinates ||
    shapeCoordinates.length < 2 ||
    !stop
  ) {
    return null;
  }

  let bestMatch = null;

  for (
    let i = 0;
    i < shapeCoordinates.length - 1;
    i += 1
  ) {
    const projection =
      projectStopOntoSegment(
        stop,
        shapeCoordinates[i],
        shapeCoordinates[i + 1]
      );

    if (
      !bestMatch ||
      projection.distanceSquared <
        bestMatch.distanceSquared
    ) {
      bestMatch = {
        segmentIndex: i,

        t: projection.t,

        latitude:
          projection.latitude,

        longitude:
          projection.longitude,

        distanceSquared:
          projection.distanceSquared,
      };
    }
  }

  return bestMatch;
}


/*
 * Compare two locations along the same shape.
 *
 * A lower segment index occurs earlier in the
 * direction of travel.
 *
 * If both locations fall on the same segment,
 * t tells us which one occurs first.
 */
function shapePositionComesBefore(
  firstPosition,
  secondPosition
) {
  if (
    firstPosition.segmentIndex <
    secondPosition.segmentIndex
  ) {
    return true;
  }

  if (
    firstPosition.segmentIndex >
    secondPosition.segmentIndex
  ) {
    return false;
  }

  return (
    firstPosition.t <
    secondPosition.t
  );
}


/*
 * Extract only the part of a bus shape between
 * the rider's boarding stop and exit stop.
 *
 * This is the key improvement over the previous
 * version: we clip against line segments rather
 * than the nearest stored GTFS shape vertex.
 */
function getShapeCoordinatesBetweenStops(
  busPattern,
  originStop,
  destinationStop
) {
  if (!busPattern?.gtfsShapeId) {
    return [];
  }

  const fullShape =
    getBusShape(
      busPattern.gtfsShapeId
    );

  if (fullShape.length < 2) {
    return [];
  }

  const originPosition =
    findClosestPointOnShape(
      fullShape,
      originStop
    );

  const destinationPosition =
    findClosestPointOnShape(
      fullShape,
      destinationStop
    );

  if (
    !originPosition ||
    !destinationPosition
  ) {
    return [];
  }

  /*
   * The directional GTFS shape should encounter
   * the boarding stop before the exit stop.
   */
  if (
    !shapePositionComesBefore(
      originPosition,
      destinationPosition
    )
  ) {
    return [];
  }


  /*
   * If both stops lie on the same simplified
   * segment, we don't need any intermediate
   * vertices.
   */
  if (
    originPosition.segmentIndex ===
    destinationPosition.segmentIndex
  ) {
    return [
      {
        latitude:
          originStop.latitude,

        longitude:
          originStop.longitude,
      },

      {
        latitude:
          destinationStop.latitude,

        longitude:
          destinationStop.longitude,
      },
    ];
  }


  const routeSegment = [];

  /*
   * Start at the exact boarding-stop coordinate.
   */
  routeSegment.push({
    latitude:
      originStop.latitude,

    longitude:
      originStop.longitude,
  });


  /*
   * Add only shape vertices that fall AFTER the
   * origin projection and BEFORE the destination
   * projection.
   *
   * This prevents the line from extending beyond
   * either bus stop.
   */
  for (
    let i =
      originPosition.segmentIndex + 1;

    i <=
      destinationPosition.segmentIndex;

    i += 1
  ) {
    routeSegment.push(
      fullShape[i]
    );
  }


  /*
   * Finish exactly at the destination bus stop.
   */
  routeSegment.push({
    latitude:
      destinationStop.latitude,

    longitude:
      destinationStop.longitude,
  });


  return routeSegment;
}


/*
 * Build a route candidate for one bus pattern.
 */
function createBusCandidate(
  originStationName,
  destinationStationName,
  originStop,
  destinationStop,
  busPattern
) {
  const originWalkMinutes =
    metersToWalkingMinutes(
      originStop.walkDistanceMeters
    );

  const destinationWalkMinutes =
    metersToWalkingMinutes(
      destinationStop.walkDistanceMeters
    );

  const totalWalkingMinutes =
    originWalkMinutes +
    destinationWalkMinutes;

  const mapCoordinates =
    getShapeCoordinatesBetweenStops(
      busPattern,
      originStop,
      destinationStop
    );

  return {
    id:
      `bus-${busPattern.id}-${originStop.id}-${destinationStop.id}`,

    origin:
      originStationName,

    destination:
      destinationStationName,

    routeType:
      'bus',

    isBusRoute:
      true,

    isElevatorFallback:
      false,

    /*
     * Keep these names because the current route
     * cards already use trainLines/trainLine for
     * both subway and bus routes.
     */
    trainLines: [
      busPattern.line,
    ],

    trainLine:
      `${busPattern.line} bus`,

    busLine:
      busPattern.line,

    busDirection:
      busPattern.direction,

    busDirectionLabel:
      busPattern.directionLabel,

    busHeadsign:
      busPattern.headsign,

    numTransfers:
      0,

    estimatedWalkMinutes:
      totalWalkingMinutes,

    originWalkMinutes,

    destinationWalkMinutes,

    originWalkDistanceMeters:
      originStop.walkDistanceMeters,

    destinationWalkDistanceMeters:
      destinationStop.walkDistanceMeters,

    hasStairsRequired:
      false,

    hasElevatorAtAllStops:
      true,

    hasUndergroundTransferWalk:
      false,

    boardStop:
      originStop.name,

    boardStopId:
      originStop.id,

    exitStop:
      destinationStop.name,

    exitStopId:
      destinationStop.id,

    finalWalk:
      `Walk from ${destinationStop.name} to ${destinationStationName}`,

    steps: [
      `Walk to ${originStop.name}`,

      `Board the ${busPattern.directionLabel} at ${originStop.name}`,

      `Ride the ${busPattern.line} bus to ${destinationStop.name}`,

      `Get off at ${destinationStop.name}`,

      `Walk to ${destinationStationName}`,
    ],

    gtfsShapeId:
      busPattern.gtfsShapeId,

    mapCoordinates,

    legs: [],
  };
}


/*
 * Generate every reasonable DIRECT bus route
 * between two supported subway stations.
 */
export function generateDirectBusRoutes(
  originStationName,
  destinationStationName
) {
  if (
    !originStationName ||
    !destinationStationName
  ) {
    return [];
  }

  if (
    originStationName ===
    destinationStationName
  ) {
    return [];
  }

  const originStops =
    getNearbyBusStops(
      originStationName
    );

  const destinationStops =
    getNearbyBusStops(
      destinationStationName
    );

  if (
    originStops.length === 0 ||
    destinationStops.length === 0
  ) {
    return [];
  }

  const candidates = [];

  originStops.forEach(
    (originStop) => {
      destinationStops.forEach(
        (destinationStop) => {
          BUS_ROUTES.forEach(
            (busPattern) => {
              const connects =
                routeConnectsStops(
                  busPattern,
                  originStop.id,
                  destinationStop.id
                );

              if (!connects) {
                return;
              }

              const candidate =
                createBusCandidate(
                  originStationName,
                  destinationStationName,
                  originStop,
                  destinationStop,
                  busPattern
                );

              candidates.push(
                candidate
              );
            }
          );
        }
      );
    }
  );


  /*
   * Prefer routes requiring less walking.
   *
   * If walking time is equal, prefer a candidate
   * whose GTFS shape was successfully clipped.
   */
  candidates.sort(
    (a, b) => {
      if (
        a.estimatedWalkMinutes !==
        b.estimatedWalkMinutes
      ) {
        return (
          a.estimatedWalkMinutes -
          b.estimatedWalkMinutes
        );
      }

      const aHasShape =
        a.mapCoordinates.length > 1;

      const bHasShape =
        b.mapCoordinates.length > 1;

      if (
        aHasShape !==
        bHasShape
      ) {
        return aHasShape
          ? -1
          : 1;
      }

      return (
        a.busLine.localeCompare(
          b.busLine
        )
      );
    }
  );

  return candidates;
}


/*
 * Return the best direct bus option.
 */
export function generateBestDirectBusRoute(
  originStationName,
  destinationStationName
) {
  const routes =
    generateDirectBusRoutes(
      originStationName,
      destinationStationName
    );

  if (
    routes.length === 0
  ) {
    return null;
  }

  return routes[0];
}