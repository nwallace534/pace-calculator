import {PaceInput} from './pace';
import {PartialTime} from './time';

export enum DistanceUnit {
  Kilometers = 'Kilometers',
  Miles = 'Miles',
  Meters = 'Meters',
}

export enum ShorthandUnit {
  K = 'K',
  M = 'M',
  mi = 'mi',
}

export const DistanceUnitShorthand: Record<DistanceUnit, ShorthandUnit> = {
  [DistanceUnit.Kilometers]: ShorthandUnit.K,
  [DistanceUnit.Miles]: ShorthandUnit.mi,
  [DistanceUnit.Meters]: ShorthandUnit.M,
};

export interface Distance {
  distanceValue: number;
  distanceUnit: DistanceUnit;
}

export interface DistanceInputs {
  pace: PaceInput;
  time: PartialTime;
}

export interface DistanceInAllUnits {
  inKilometers: Distance;
  inMeters: Distance;
  inMiles: Distance;
}
