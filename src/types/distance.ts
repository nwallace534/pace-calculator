import {PaceInput} from './pace';
import {PartialTime} from './time';

export enum DistanceUnit {
  Kilometres = 'Kilometres',
  Miles = 'Miles',
  Metres = 'Metres',
}

export interface Distance {
  distanceValue: number;
  distanceUnit: DistanceUnit;
}

export interface DistanceInputs {
  pace: PaceInput;
  time: PartialTime;
}
