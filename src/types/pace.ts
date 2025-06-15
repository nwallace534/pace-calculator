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

export type MultiPace = {
  perKilometre: Time;
  perMile: Time;
  speedKph: number;
  speedMph: number;
};

export type CalculateSplitsInput = {
  time: PartialTime;
  distance: {
    distanceValue: number;
    distanceUnit: DistanceUnit; // e.g., Kilometres | Miles | Metres
  };
  splitInterval?: number; // in the same unit as distanceUnit
};

export type Split = {
  splitNumber: number;
  distance: number; // same unit as input
  time: Time;
};

export type CalculateSplitsOutput = Split[];

export interface TimesForPaceInput {
  pace: PaceInput;
  distances?: Record<string, Distance>;
}
