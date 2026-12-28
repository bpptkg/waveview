import { FilterOptions, FilterType, TaperType } from './filter';

export type WorkerRequestType = string;

export interface WorkerRequestData<T> {
  type: WorkerRequestType;
  payload: T;
}

export interface WorkerResponseData<T> {
  type: WorkerRequestType;
  payload: T;
}

export type ResampleMode = 'match_width' | 'max_points' | 'none' | 'auto';

export interface StreamRequestData {
  requestId: string;
  channelId: string;
  start: number;
  end: number;
  forceCenter: boolean;
  resample: boolean;
  sampleRate: number;
  /**
   * If set, the server returns the min and max of each time bucket, with at most
   * this many points, instead of resampling to the sample rate.
   */
  maxPoints?: number;
  bypassCache?: boolean;
}

export interface StreamResponseData {
  /**
   * The request ID.
   */
  requestId: string;
  /**
   * The command that was executed on the worker.
   */
  command: string;
  /**
   * The channel ID.
   */
  channelId: string;
  /**
   * The start time of the request.
   */
  start: number;
  /**
   * The end time of the request.
   */
  end: number;
  /**
   * The index array.
   */
  index: Float64Array;
  /**
   * The data array.
   */
  data: Float32Array;
  /**
   * Mask values.
   */
  mask: boolean[];
  /**
   * The minimum value of the data array.
   */
  min: number;
  /**
   * The maximum value of the data array.
   */
  max: number;
  /**
   * The number of samples.
   */
  count: number;
  /**
   * The 5th and 95th percentiles of the full-rate samples.
   */
  quantiles?: [number, number];
}

export interface SpectrogramRequestData {
  requestId: string;
  channelId: string;
  start: number;
  end: number;
  width: number;
  height: number;
  resample: boolean;
  sampleRate: number;
}

export interface SpectrogramResponseData {
  requestId: string;
  command: string;
  channelId: string;
  start: number;
  end: number;
  image: Uint8Array;
  timeMin: number;
  timeMax: number;
  freqMin: number;
  freqMax: number;
  timeLength: number;
  freqLength: number;
  min: number;
  max: number;
}

export interface ConnectionStatus {
  connected: boolean;
  error?: Error;
}

export interface FilterRequestData {
  requestId: string;
  channelId: string;
  start: number;
  end: number;
  filterType: FilterType;
  filterOptions: FilterOptions;
  taperType: TaperType;
  taperWidth: number;
  resample: boolean;
  sampleRate: number;
  maxPoints?: number;
  bypassCache?: boolean;
}
