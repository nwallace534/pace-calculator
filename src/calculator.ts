import {ConversionConstants, METER_YARD_RATIO} from './conversion.constants';

import {
  Distance,
  DistanceInAllUnits,
  DistanceInputs,
  DistanceUnit,
  DistanceUnitShorthand,
} from './types/distance';
import {
  CalculateSplitsInput,
  CalculateSplitsOutput,
  MultiPace,
  PaceInput,
  PaceInputs,
  TimesForPaceInput,
} from './types/pace';
import {PartialTime, Time, TimeInputs} from './types/time';
import {validatePace, validateTime, validateDistance} from './validation';

const defaultDistanceList: Distance[] = [
  {distanceValue: 5, distanceUnit: DistanceUnit.Kilometers},
  {distanceValue: 10, distanceUnit: DistanceUnit.Kilometers},
  {distanceValue: 13.1, distanceUnit: DistanceUnit.Miles}, // half
  {distanceValue: 26.2, distanceUnit: DistanceUnit.Miles}, // full
];

const defaultDistances: Record<string, Distance> = defaultDistanceList.reduce(
  (acc, dist) => {
    acc[`${dist.distanceValue}${DistanceUnitShorthand[dist.distanceUnit]}`] =
      dist;
    return acc;
  },
  {} as Record<string, Distance>,
);

export const calculatePace = ({time, distance}: PaceInputs): MultiPace => {
  validateTime(time);
  validateDistance(distance);

  const distanceInMeters = getDistanceInMeters(distance);
  const timeInMilliseconds = getTimeInMilliseconds(time);
  const millisecondsPerMeter = timeInMilliseconds / distanceInMeters;

  // Conversion constants
  const metersPerKilometer = ConversionConstants.MetersInOneKilometer;
  const metersPerMile =
    ConversionConstants.YardsInOneMile / ConversionConstants.YardsInOneMeter;

  // Calculate paces
  const millisecondsPerKilometer = millisecondsPerMeter * metersPerKilometer;
  const millisecondsPerMile = millisecondsPerMeter * metersPerMile;

  // Calculate speeds
  const hours = timeInMilliseconds / (1000 * 60 * 60);
  const kilometers = distanceInMeters / metersPerKilometer;
  const miles = distanceInMeters / metersPerMile;

  const speedKph = Math.round((kilometers / hours) * 100) / 100;
  const speedMph = Math.round((miles / hours) * 100) / 100;

  return {
    perKilometer: getTimeFromMilliseconds(millisecondsPerKilometer),
    perMile: getTimeFromMilliseconds(millisecondsPerMile),
    speedKph,
    speedMph,
  };
};

export const getTimesForPace = ({
  pace,
  distances = defaultDistances,
}: TimesForPaceInput): Record<string, Time> => {
  return Object.entries(distances).reduce(
    (acc, [key, distance]) => {
      acc[key] = calculateTime({pace, distance});
      return acc;
    },
    {} as Record<string, Time>,
  );
};

export const calculateTime = ({distance, pace}: TimeInputs): Time => {
  validatePace(pace);
  validateDistance(distance);

  const distanceInMeters = getDistanceInMeters(distance);
  const paceInMilliseconds = getTimeInMilliseconds(pace);

  let millisecondsPerMeter: number;

  switch (pace.unit) {
    case DistanceUnit.Meters:
      millisecondsPerMeter = paceInMilliseconds;
      break;
    case DistanceUnit.Kilometers:
      millisecondsPerMeter =
        paceInMilliseconds / ConversionConstants.MetersInOneKilometer;
      break;
    case DistanceUnit.Miles:
      millisecondsPerMeter =
        paceInMilliseconds /
        (ConversionConstants.YardsInOneMile /
          ConversionConstants.YardsInOneMeter);

      break;
  }

  const totalMillisecondsForDistance = millisecondsPerMeter * distanceInMeters;

  return getTimeFromMilliseconds(totalMillisecondsForDistance);
};

export const getDistanceInAllUnits = (
  distance: Distance,
): DistanceInAllUnits => {
  const inputUnit = distance.distanceUnit;
  const inputValue = distance.distanceValue;

  const meters = getDistanceInMeters(distance);

  const inKilometers: Distance =
    inputUnit === DistanceUnit.Kilometers
      ? {distanceValue: inputValue, distanceUnit: DistanceUnit.Kilometers}
      : {
          distanceValue:
            Math.round(
              (meters / ConversionConstants.MetersInOneKilometer) * 100,
            ) / 100,
          distanceUnit: DistanceUnit.Kilometers,
        };

  const inMeters: Distance =
    inputUnit === DistanceUnit.Meters
      ? {distanceValue: inputValue, distanceUnit: DistanceUnit.Meters}
      : {
          distanceValue: Math.round(meters * 100) / 100,
          distanceUnit: DistanceUnit.Meters,
        };

  const inMiles: Distance =
    inputUnit === DistanceUnit.Miles
      ? {distanceValue: inputValue, distanceUnit: DistanceUnit.Miles}
      : {
          distanceValue:
            Math.round(
              (MetersToYards(meters) / ConversionConstants.YardsInOneMile) *
                100,
            ) / 100,
          distanceUnit: DistanceUnit.Miles,
        };

  return {inKilometers, inMeters, inMiles};
};

export const calculateDistance = ({pace, time}: DistanceInputs): Distance => {
  validatePace(pace);
  validateTime(time);
  const timeInMilliseconds = getTimeInMilliseconds(time);

  const paceInMetersPerMillisecond = getPaceInMetersPerMillisecond(pace);
  const totalMetersDistance = timeInMilliseconds * paceInMetersPerMillisecond;

  return getDistanceInUnitFormat(totalMetersDistance, pace.unit);
};

export const calculateSplits = ({
  time,
  distance,
  splitInterval = 1,
}: CalculateSplitsInput): CalculateSplitsOutput => {
  validateTime(time);
  validateDistance(distance);

  const totalDistanceInMeters = getDistanceInMeters(distance);
  const totalTimeInMs = getTimeInMilliseconds(time);
  const msPerMeter = totalTimeInMs / totalDistanceInMeters;

  const unit = distance.distanceUnit;

  // Convert split interval to meters
  const splitIntervalInMeters =
    unit === DistanceUnit.Miles
      ? splitInterval *
        (ConversionConstants.YardsInOneMile /
          ConversionConstants.YardsInOneMeter)
      : unit === DistanceUnit.Kilometers
        ? splitInterval * ConversionConstants.MetersInOneKilometer
        : splitInterval; // if already in meters

  const splits: CalculateSplitsOutput = [];
  let currentDistanceInMeters = 0;
  let splitNumber = 1;

  while (
    currentDistanceInMeters + splitIntervalInMeters <
    totalDistanceInMeters
  ) {
    currentDistanceInMeters += splitIntervalInMeters;
    const elapsedMs = currentDistanceInMeters * msPerMeter;
    splits.push({
      splitNumber,
      distance: splitNumber * splitInterval,
      time: getTimeFromMilliseconds(elapsedMs),
    });
    splitNumber++;
  }

  if (currentDistanceInMeters < totalDistanceInMeters) {
    const elapsedMs = totalTimeInMs;

    splits.push({
      splitNumber,
      distance: distance.distanceValue, // full distance
      time: getTimeFromMilliseconds(elapsedMs),
    });
  }

  return splits;
};

const getDistanceInUnitFormat = (
  totalMetersDistance: number,
  distanceUnit: DistanceUnit,
) => {
  let distanceValue: number;

  switch (distanceUnit) {
    case DistanceUnit.Kilometers:
      distanceValue =
        totalMetersDistance / ConversionConstants.MetersInOneKilometer;
      break;
    case DistanceUnit.Miles:
      distanceValue =
        MetersToYards(totalMetersDistance) / ConversionConstants.YardsInOneMile;
      break;
    case DistanceUnit.Meters:
      distanceValue = totalMetersDistance;
      break;
  }

  distanceValue = Math.round(distanceValue * 100) / 100;

  return {
    distanceValue,
    distanceUnit,
  };
};

const MetersToYards = (meters: number) => {
  return meters / METER_YARD_RATIO;
};

const getPaceInMetersPerMillisecond = (pace: PaceInput): number => {
  const paceInMilliseconds = getTimeInMilliseconds(pace);

  switch (pace.unit) {
    case DistanceUnit.Meters:
      return 1 / paceInMilliseconds;
    case DistanceUnit.Kilometers:
      return ConversionConstants.MetersInOneKilometer / paceInMilliseconds;
    case DistanceUnit.Miles:
      return (
        ConversionConstants.YardsInOneMile /
        ConversionConstants.YardsInOneMeter /
        paceInMilliseconds
      );
  }
};

const getTimeFromMilliseconds = (totalMilliseconds: number): Time => {
  const hours = Math.floor(totalMilliseconds / 3600000);
  const minutes = Math.floor((totalMilliseconds / 60000) % 60);
  const seconds = Math.floor((totalMilliseconds % 60000) / 1000);
  const milliseconds = Math.round(totalMilliseconds % 1000);

  return {hours, minutes, seconds, milliseconds};
};

const getDistanceInMeters = (distance: Distance): number => {
  switch (distance.distanceUnit) {
    case DistanceUnit.Kilometers:
      return distance.distanceValue * ConversionConstants.MetersInOneKilometer;
    case DistanceUnit.Miles:
      return (
        (distance.distanceValue * ConversionConstants.YardsInOneMile) /
        ConversionConstants.YardsInOneMeter
      );
    default:
      return distance.distanceValue;
  }
};

const getTimeInMilliseconds = <T extends PartialTime>(time: T): number => {
  return (
    (time?.hours ?? 0) * 3600000 +
    (time?.minutes ?? 0) * 60000 +
    (time?.seconds ?? 0) * 1000 +
    (time?.milliseconds ?? 0)
  );
};
