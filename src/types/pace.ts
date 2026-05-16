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

export interface MultiPace {
  perKilometre: Time;
  perMile: Time;
  speedKph: number;
  speedMph: number;
}

export interface CalculateSplitsInput {
  time: PartialTime;
  distance: {
    distanceValue: number;
    distanceUnit: DistanceUnit;
  };
  splitInterval?: number;
}

export interface Split {
  splitNumber: number;
  distance: number; // same unit as input
  time: Time;
}

export type CalculateSplitsOutput = Split[];

export interface TimesForPaceInput {
  pace: PaceInput;
  distances?: Record<string, Distance>;
}
