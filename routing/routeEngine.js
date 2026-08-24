import {
  STATIONS,
  STATIONS_BY_NAME,
  LINE_ORDER,
} from '../data/stations';

import {
  generateBestDirectBusRoute,
} from './busRouteEngine';


export function getCommonLines(station1, station2) {
  return station1.lines.filter((line) =>
    station2.lines.includes(line)
  );
}


export function getStationsBetween(
  fromName,
  toName,
  lineArray
) {
  const fromStation = STATIONS_BY_NAME[fromName];
  const toStation = STATIONS_BY_NAME[toName];

  if (!fromStation || !toStation) {
    return [];
  }

  const hasLineAtFrom = lineArray.some((line) =>
    fromStation.lines.includes(line)
  );

  const hasLineAtTo = lineArray.some((line) =>
    toStation.lines.includes(line)
  );

  if (!hasLineAtFrom || !hasLineAtTo) {
    return [];
  }

  const fromIndex = STATIONS.findIndex(
    (station) => station.name === fromName
  );

  const toIndex = STATIONS.findIndex(
    (station) => station.name === toName
  );

  if (fromIndex === -1 || toIndex === -1) {
    return [];
  }

  const stationList = [];

  // Preserve the actual direction of travel.
  const step = fromIndex <= toIndex ? 1 : -1;

  for (
    let i = fromIndex;
    step === 1 ? i <= toIndex : i >= toIndex;
    i += step
  ) {
    const station = STATIONS[i];

    const hasLineAtStation = lineArray.some((line) =>
      station.lines.includes(line)
    );

    if (hasLineAtStation) {
      stationList.push(station);
    }
  }

  return stationList;
}


export function generateDirectRoute(
  originName,
  destName
) {
  const origin = STATIONS_BY_NAME[originName];
  const destination = STATIONS_BY_NAME[destName];

  if (!origin || !destination) {
    return null;
  }

  const commonLines = getCommonLines(
    origin,
    destination
  );

  if (commonLines.length === 0) {
    return null;
  }

  commonLines.sort(
    (a, b) =>
      LINE_ORDER.indexOf(a) -
      LINE_ORDER.indexOf(b)
  );

  const trainLine = commonLines.join('/');

  const hasElevatorAtOrigin = commonLines.every(
    (line) => origin.lineAccessibility[line]
  );

  const hasElevatorAtDestination =
    commonLines.every(
      (line) =>
        destination.lineAccessibility[line]
    );

  const hasElevatorAtAllStops =
    hasElevatorAtOrigin &&
    hasElevatorAtDestination;

  const steps = [
    `Board ${commonLines.join(', ')} train at ${originName}`,

    `Ride to ${destName}`,

    `Exit station${
      hasElevatorAtDestination
        ? ' (elevator available)'
        : ' (stairs only)'
    }`,
  ];

  const stationsBetween =
    getStationsBetween(
      originName,
      destName,
      commonLines
    );

  return {
    id: `direct-${originName}-${destName}`,

    origin: originName,
    destination: destName,

    routeType: 'subway',
    isBusRoute: false,

    trainLines: commonLines,
    trainLine,

    numTransfers: 0,

    estimatedWalkMinutes: 2,

    hasStairsRequired:
      !hasElevatorAtAllStops,

    hasElevatorAtAllStops,

    hasUndergroundTransferWalk: false,

    isElevatorFallback: false,

    steps,

    legs: [
      {
        lines: commonLines,

        fromStation: originName,

        toStation: destName,

        stations: stationsBetween,
      },
    ],
  };
}


/*
 * Special elevator contingency route:
 *
 * 125th St
 *      ↓ downtown A/C
 * Columbus Circle
 *      ↓ continue past destination
 * 42nd St - Port Authority
 *      ↑ switch to uptown A/C
 * Columbus Circle
 *
 * This allows the rider to approach Columbus Circle
 * from the uptown platform if accessible egress from
 * the downtown platform is unavailable.
 */
export function generateColumbusCircleElevatorFallback(
  originName,
  destName
) {
  if (
    originName !== '125th St' ||
    destName !== '59th St - Columbus Circle'
  ) {
    return null;
  }

  const origin =
    STATIONS_BY_NAME[originName];

  const destination =
    STATIONS_BY_NAME[destName];

  const turnaround =
    STATIONS_BY_NAME[
      '42nd St - Port Authority Bus Terminal/Time Sq'
    ];

  if (
    !origin ||
    !destination ||
    !turnaround
  ) {
    return null;
  }

  const downtownLines = ['A', 'C'];
  const uptownLines = ['A', 'C'];

  const downtownStations =
    getStationsBetween(
      originName,
      turnaround.name,
      downtownLines
    );

  const uptownStations =
    getStationsBetween(
      turnaround.name,
      destName,
      uptownLines
    );

  return {
    id:
      `elevator-fallback-${originName}-${destName}`,

    origin: originName,

    destination: destName,

    routeType: 'subway',

    isBusRoute: false,

    trainLines: ['A', 'C'],

    trainLine:
      'A/C via 42nd St',

    numTransfers: 1,

    estimatedWalkMinutes: 4,

    hasStairsRequired: false,

    hasElevatorAtAllStops: true,

    hasUndergroundTransferWalk: true,

    isElevatorFallback: true,

    fallbackTitle:
      'Elevator backup route',

    fallbackCondition:
      'Use this route only if elevator access from the downtown platform at Columbus Circle is unavailable.',

    fallbackReason:
      'Continue downtown to 42nd St, switch to an uptown A/C train, and return to Columbus Circle to approach the station from the uptown platform.',

    steps: [
      `Board a downtown A or C train at ${originName}`,

      'Stay on the train past 59th St - Columbus Circle',

      'Exit at 42nd St - Port Authority Bus Terminal/Time Sq',

      'Use the accessible route to reach the uptown A/C platform',

      'Board an uptown A or C train',

      'Ride one stop to 59th St - Columbus Circle',

      'Exit from the uptown platform using the accessible exit',
    ],

    legs: [
      {
        lines: downtownLines,

        fromStation: originName,

        toStation: turnaround.name,

        stations: downtownStations,
      },

      {
        lines: uptownLines,

        fromStation: turnaround.name,

        toStation: destName,

        stations: uptownStations,
      },
    ],
  };
}


export function findIntermediateStations(
  originName,
  destName
) {
  const origin =
    STATIONS_BY_NAME[originName];

  const destination =
    STATIONS_BY_NAME[destName];

  if (!origin || !destination) {
    return [];
  }

  return STATIONS.filter((station) => {
    if (
      station.name === originName ||
      station.name === destName
    ) {
      return false;
    }

    const connectsToOrigin =
      origin.lines.some((line) =>
        station.lines.includes(line)
      );

    const connectsToDestination =
      destination.lines.some((line) =>
        station.lines.includes(line)
      );

    return (
      connectsToOrigin &&
      connectsToDestination
    );
  });
}


export function generateTransferRoute(
  originName,
  destName,
  intermediateStation
) {
  const origin =
    STATIONS_BY_NAME[originName];

  const destination =
    STATIONS_BY_NAME[destName];

  if (!origin || !destination) {
    return null;
  }

  const leg1Lines = getCommonLines(
    origin,
    intermediateStation
  );

  const leg2Lines = getCommonLines(
    intermediateStation,
    destination
  );

  if (
    leg1Lines.length === 0 ||
    leg2Lines.length === 0
  ) {
    return null;
  }

  /*
   * If both legs share the same train line,
   * this isn't considered a normal transfer.
   *
   * The elevator fallback above is handled
   * separately because it intentionally uses
   * A/C in both directions.
   */
  const commonBetweenLegs =
    leg1Lines.filter((line) =>
      leg2Lines.includes(line)
    );

  if (commonBetweenLegs.length > 0) {
    return null;
  }

  leg1Lines.sort(
    (a, b) =>
      LINE_ORDER.indexOf(a) -
      LINE_ORDER.indexOf(b)
  );

  leg2Lines.sort(
    (a, b) =>
      LINE_ORDER.indexOf(a) -
      LINE_ORDER.indexOf(b)
  );

  const hasElevatorLeg1 =
    leg1Lines.every(
      (line) =>
        origin.lineAccessibility[line] &&
        intermediateStation
          .lineAccessibility[line]
    );

  const hasElevatorLeg2 =
    leg2Lines.every(
      (line) =>
        intermediateStation
          .lineAccessibility[line] &&
        destination.lineAccessibility[line]
    );

  const hasElevatorAtAllStops =
    hasElevatorLeg1 &&
    hasElevatorLeg2;

  const trainLine =
    `${leg1Lines.join('/')} + ${leg2Lines.join('/')}`;

  const steps = [
    `Board ${leg1Lines.join(', ')} train at ${originName}`,

    `Ride to ${intermediateStation.name}`,

    `Exit station${
      hasElevatorLeg1
        ? ' (elevator available)'
        : ' (stairs only)'
    }`,

    `Walk to ${leg2Lines.join('/')} platform`,

    `Board ${leg2Lines.join(', ')} train`,

    `Ride to ${destName}`,

    `Exit station${
      hasElevatorLeg2
        ? ' (elevator available)'
        : ' (stairs only)'
    }`,
  ];

  const leg1Stations =
    getStationsBetween(
      originName,
      intermediateStation.name,
      leg1Lines
    );

  const leg2Stations =
    getStationsBetween(
      intermediateStation.name,
      destName,
      leg2Lines
    );

  return {
    id:
      `transfer-${originName}-${intermediateStation.name}-${destName}`,

    origin: originName,

    destination: destName,

    routeType: 'subway',

    isBusRoute: false,

    trainLines: [
      ...leg1Lines,
      ...leg2Lines,
    ],

    trainLine,

    numTransfers: 1,

    estimatedWalkMinutes: 5,

    hasStairsRequired:
      !hasElevatorAtAllStops,

    hasElevatorAtAllStops,

    hasUndergroundTransferWalk:
      intermediateStation.name !==
      '14th St / 8 Av',

    isElevatorFallback: false,

    steps,

    legs: [
      {
        lines: leg1Lines,

        fromStation: originName,

        toStation:
          intermediateStation.name,

        stations: leg1Stations,
      },

      {
        lines: leg2Lines,

        fromStation:
          intermediateStation.name,

        toStation: destName,

        stations: leg2Stations,
      },
    ],
  };
}


export function generateRoutes(
  originName,
  destName
) {
  const routes = [];

  /*
   * 1. Add the normal direct subway route first
   * when one exists.
   */
  const directRoute =
    generateDirectRoute(
      originName,
      destName
    );

  if (directRoute) {
    routes.push(directRoute);
  }


  /*
   * 2. Add the special Columbus Circle elevator
   * contingency immediately after the direct route.
   */
  const elevatorFallback =
    generateColumbusCircleElevatorFallback(
      originName,
      destName
    );

  if (elevatorFallback) {
    routes.push(elevatorFallback);
  }


  /*
   * 3. Generate normal one-transfer subway
   * alternatives.
   */
  const intermediateStations =
    findIntermediateStations(
      originName,
      destName
    );

  intermediateStations.forEach(
    (station) => {
      const transferRoute =
        generateTransferRoute(
          originName,
          destName,
          station
        );

      if (transferRoute) {
        routes.push(
          transferRoute
        );
      }
    }
  );


  /*
   * 4. Ask the bus routing engine for the best
   * reasonable direct bus alternative.
   *
   * The bus engine checks:
   *
   * - nearby bus stops at the origin
   * - nearby bus stops at the destination
   * - whether one of our supported bus routes
   *   visits both stops in the correct direction
   * - walking distance to/from those stops
   *
   * If no reasonable direct bus exists, this
   * returns null and nothing is added.
   */
  const busRoute =
    generateBestDirectBusRoute(
      originName,
      destName
    );

  if (busRoute) {
    routes.push(
      busRoute
    );
  }


  return routes;
}