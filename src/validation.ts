import {InvalidInputError} from './error';
import {Distance, DistanceUnit} from './types/distance';
import {PaceInput} from './types/pace';
import {Time} from './types/time';

const validateTimeUnits = (time: Partial<Time>, source: string): void => {
  // Validate time object: no negative values, at least one > 0
  const timeValues = [
    time.hours ?? 0,
    time.minutes ?? 0,
    time.seconds ?? 0,
    time.milliseconds ?? 0,
  ];

  if (timeValues.some(v => v < 0)) {
    throw new InvalidInputError(`${source} values cannot be negative.`);
  }
  if (timeValues.every(v => v === 0)) {
    throw new InvalidInputError(
      `At least one ${source.toLowerCase()} value must be greater than zero.`,
    );
  }
};

export const validateTime = (time: Partial<Time>): void => {
  validateTimeUnits(time, 'Time');
};

export const validatePace = (pace: PaceInput): void => {
  validateTimeUnits(pace, 'Pace time');

  if (!Object.values(DistanceUnit).includes(pace.unit)) {
    throw new InvalidInputError('Invalid distance unit provided.');
  }
};

export const validateDistance = (distanceValue: Distance) => {
  if (distanceValue.distanceValue <= 0) {
    throw new InvalidInputError('Distance value must be greater than zero.');
  }
  if (!Object.values(DistanceUnit).includes(distanceValue.distanceUnit)) {
    throw new InvalidInputError('Invalid distance unit provided.');
  }
};
