import {PaceInput} from './pace';
import {PartialTime} from './time';

export enum DistanceUnit {
  Kilometres = 'Kilometres',
  Miles = 'Miles',
  Metres = 'Metres',
}

export enum ShorthandUnit {
  K = 'K',
  M = 'M',
  mi = 'mi',
}

export const DistanceUnitShorthand: Record<DistanceUnit, ShorthandUnit> = {
  [DistanceUnit.Kilometres]: ShorthandUnit.K,
  [DistanceUnit.Miles]: ShorthandUnit.mi,
  [DistanceUnit.Metres]: ShorthandUnit.M,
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
  inKilometres: Distance;
  inMetres: Distance;
  inMiles: Distance;
}
