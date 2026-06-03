import {PaceInput} from './pace';
import {PartialTime} from './time';

export enum DistanceUnit {
  Kilometers = 'Kilometers',
  Miles = 'Miles',
  Meters = 'Meters',
}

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
