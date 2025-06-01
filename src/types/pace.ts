import {Distance, DistanceUnit} from './distance';
import {PartialTime, Time} from './time';

export interface PaceInputs {
  distance: Distance;
  time: PartialTime;
}

export interface Pace extends Time {
  unit: DistanceUnit;
}

export interface PaceInput extends PartialTime {
  unit: DistanceUnit;
}
