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
  Split,
  TimesForPaceInput,
} from './types/pace';
import {PartialTime, Time, TimeInputs} from './types/time';
import {validatePace, validateTime, validateDistance} from './validation';

const defaultDistanceList: Distance[] = [
  {distanceValue: 5, distanceUnit: DistanceUnit.Kilometres},
  {distanceValue: 10, distanceUnit: DistanceUnit.Kilometres},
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

  const distanceInMetres = getDistanceInMeters(distance);
  const timeInMilliseconds = getTimeInMilliseconds(time);
  const millisecondsPerMeter = timeInMilliseconds / distanceInMetres;

  // Conversion constants
  const metresPerKilometre = ConversionConstants.MetresInOneKilometre;
  const metresPerMile =
    ConversionConstants.YardsInOneMile / ConversionConstants.YardsInOneMetre;

  // Calculate paces
  const millisecondsPerKilometre = millisecondsPerMeter * metresPerKilometre;
  const millisecondsPerMile = millisecondsPerMeter * metresPerMile;

  // Calculate speeds
  const hours = timeInMilliseconds / (1000 * 60 * 60);
  const kilometres = distanceInMetres / metresPerKilometre;
  const miles = distanceInMetres / metresPerMile;

  const speedKph = Math.round((kilometres / hours) * 100) / 100;
  const speedMph = Math.round((miles / hours) * 100) / 100;

  return {
    perKilometre: getTimeFromMilliseconds(millisecondsPerKilometre),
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

  const distanceInMetres = getDistanceInMeters(distance);
  const paceInMilliseconds = getTimeInMilliseconds(pace);

  let millisecondsPerMeter: number;

  switch (pace.unit) {
    case DistanceUnit.Metres:
      millisecondsPerMeter = paceInMilliseconds;
      break;
    case DistanceUnit.Kilometres:
      millisecondsPerMeter =
        paceInMilliseconds / ConversionConstants.MetresInOneKilometre;
      break;
    case DistanceUnit.Miles:
      millisecondsPerMeter =
        paceInMilliseconds /
        (ConversionConstants.YardsInOneMile /
          ConversionConstants.YardsInOneMetre);

      break;
    default:
      throw new Error('Invalid distance unit');
  }

  const totalMillisecondsForDistance = millisecondsPerMeter * distanceInMetres;

  return getTimeFromMilliseconds(totalMillisecondsForDistance);
};

export const getDistanceInAllUnits = (
  distance: Distance,
): DistanceInAllUnits => {
  const inputUnit = distance.distanceUnit;
  const inputValue = distance.distanceValue;

  const metres = getDistanceInMeters(distance);

  const inKilometres: Distance =
    inputUnit === DistanceUnit.Kilometres
      ? {distanceValue: inputValue, distanceUnit: DistanceUnit.Kilometres}
      : {
          distanceValue:
            Math.round(
              (metres / ConversionConstants.MetresInOneKilometre) * 100,
            ) / 100,
          distanceUnit: DistanceUnit.Kilometres,
        };

  const inMetres: Distance =
    inputUnit === DistanceUnit.Metres
      ? {distanceValue: inputValue, distanceUnit: DistanceUnit.Metres}
      : {
          distanceValue: Math.round(metres * 100) / 100,
          distanceUnit: DistanceUnit.Metres,
        };

  const inMiles: Distance =
    inputUnit === DistanceUnit.Miles
      ? {distanceValue: inputValue, distanceUnit: DistanceUnit.Miles}
      : {
          distanceValue:
            Math.round(
              (MetresToYards(metres) / ConversionConstants.YardsInOneMile) *
                100,
            ) / 100,
          distanceUnit: DistanceUnit.Miles,
        };

  return {inKilometres, inMetres, inMiles};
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
          ConversionConstants.YardsInOneMetre)
      : unit === DistanceUnit.Kilometres
        ? splitInterval * ConversionConstants.MetresInOneKilometre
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
  let distanceValue;

  switch (distanceUnit) {
    case DistanceUnit.Kilometres:
      distanceValue =
        totalMetersDistance / ConversionConstants.MetresInOneKilometre;
      break;
    case DistanceUnit.Miles:
      distanceValue =
        MetresToYards(totalMetersDistance) / ConversionConstants.YardsInOneMile;
      break;
    case DistanceUnit.Metres:
      distanceValue = totalMetersDistance;
      break;
    default:
      distanceValue = 0;
  }

  distanceValue = Math.round(distanceValue * 100) / 100;

  return {
    distanceValue,
    distanceUnit,
  };
};

const MetresToYards = (metres: number) => {
  return metres / METER_YARD_RATIO;
};

const getPaceInMetersPerMillisecond = (pace: PaceInput) => {
  const paceInMilliseconds = getTimeInMilliseconds(pace);

  let metersPerMillisecond;

  if (pace.unit === DistanceUnit.Miles) {
    metersPerMillisecond =
      ConversionConstants.YardsInOneMile /
      ConversionConstants.YardsInOneMetre /
      paceInMilliseconds;
  } else {
    metersPerMillisecond =
      ConversionConstants.MetresInOneKilometre / paceInMilliseconds;
  }

  return metersPerMillisecond;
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
    case DistanceUnit.Kilometres:
      return distance.distanceValue * ConversionConstants.MetresInOneKilometre;
    case DistanceUnit.Miles:
      return (
        (distance.distanceValue * ConversionConstants.YardsInOneMile) /
        ConversionConstants.YardsInOneMetre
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
