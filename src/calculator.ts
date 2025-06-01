import {ConversionConstants, METER_YARD_RATIO} from './conversion.constants';

import {Distance, DistanceInputs, DistanceUnit} from './types/distance';
import {Pace, PaceInput, PaceInputs} from './types/pace';
import {PartialTime, Time, TimeInputs} from './types/time';
import {validatePace, validateTime, validateDistance} from './validation';

export const calculatePace = ({time, distance}: PaceInputs): Pace => {
  validateTime(time);
  validateDistance(distance);

  const distanceInMetres = getDistanceInMeters(distance);
  const timeInMilliseconds = getTimeInMilliseconds(time);
  const millisecondsPerMeter = timeInMilliseconds / distanceInMetres;

  let millisecondsPerMeterToUnit: number;

  if (distance.distanceUnit === DistanceUnit.Miles) {
    millisecondsPerMeterToUnit =
      millisecondsPerMeter *
      (ConversionConstants.YardsInOneMile /
        ConversionConstants.YardsInOneMetre);
  } else {
    millisecondsPerMeterToUnit =
      millisecondsPerMeter * ConversionConstants.MetresInOneKilometre;
  }

  return {
    unit: distance.distanceUnit,
    ...getTimeFromMilliseconds(millisecondsPerMeterToUnit),
  };
};

export const calculateTime = ({distance, pace}: TimeInputs): Time => {
  validatePace(pace);
  validateDistance(distance);

  const distanceInMetres = getDistanceInMeters(distance);
  const paceInMilliseconds = getTimeInMilliseconds(pace);

  let millisecondsPerMeter: number;

  if (pace.unit === DistanceUnit.Miles) {
    millisecondsPerMeter =
      paceInMilliseconds /
      (ConversionConstants.YardsInOneMile /
        ConversionConstants.YardsInOneMetre);
  } else {
    millisecondsPerMeter =
      paceInMilliseconds / ConversionConstants.MetresInOneKilometre;
  }

  const totalMillisecondsForDistance =
    distanceInMetres / (1 / millisecondsPerMeter);

  return getTimeFromMilliseconds(totalMillisecondsForDistance);
};

export const calculateDistance = ({pace, time}: DistanceInputs): Distance => {
  validatePace(pace);
  validateTime(time);
  const timeInMilliseconds = getTimeInMilliseconds(time);

  const paceInMetersPerMillisecond = getPaceInMetersPerMillisecond(pace);
  const totalMetersDistance = timeInMilliseconds * paceInMetersPerMillisecond;

  return getDistanceInUnitFormat(totalMetersDistance, pace.unit);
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
