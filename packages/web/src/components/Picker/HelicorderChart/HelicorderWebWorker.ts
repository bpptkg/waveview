import { Series } from '@waveview/ndarray';
import { Helicorder, Segment, SeriesData } from '@waveview/zcharts';
import { refreshToken } from '../../../services/api';
import { debounce } from '../../../shared/debounce';
import { ONE_MINUTE } from '../../../shared/time';
import { uuid4 } from '../../../shared/uuid';
import { getJwtToken } from '../../../stores/auth/utils';
import { JwtToken } from '../../../types/auth';
import { FilterOperationOptions } from '../../../types/filter';
import { FilterRequestData, StreamRequestData, StreamResponseData, WorkerRequestData, WorkerResponseData } from '../../../types/worker';

const signalCache = new Map<string, SeriesData>();
const filterCache = new Map<string, SeriesData>();

export interface RefreshOptions {
  /**
   * The mode to fetch data. If the mode is `force`, the worker will fetch data
   * for all tracks. If the mode is `cache`, the worker will fetch data for the
   * tracks that are not in the cache.
   */
  mode?: 'force' | 'cache' | 'refresh';
  /**
   * Whether to debounce the fetch request. If true, the fetch request will be
   * debounced for 300ms.
   */
  debounce?: boolean;
  bypassCache?: boolean;
}

const PROGRESSIVE_RENDER_INTERVAL = 100;

function getCacheKey(channelId: string, segment: Segment, filter?: FilterOperationOptions): string {
  return JSON.stringify([channelId, segment, filter]);
}

export interface HelicorderWebWorkerOptions {
  /**
   * Force center signal in the track when fetching data.
   */
  forceCenter: boolean;
  /**
   * Whether to resample the data in the signal, filtered signal, and
   * spectrogram. Note that when resampling, spectrogram data will be resampled
   * to match the width of the seismogram data.
   */
  resample: boolean;
  /**
   * The sample rate of the data.
   */
  sampleRate: number;
  /**
   * The maximum number of points per track. It doesn't follow the chart width, so
   * that all clients share the tracks cached on the server.
   */
  maxPoints: number;
  /**
   * Applied filter options. If null, the worker will fetch the raw data. If not
   * null, the worker will fetch the filtered data.
   */
  appliedFilter: FilterOperationOptions | null;
}

export class HelicorderWebWorker {
  private worker: Worker;
  private chart: Helicorder;
  private options: HelicorderWebWorkerOptions;
  // Request IDs mapped to the cache keys of their responses.
  private signalRequests: Map<string, string> = new Map();
  private filterRequests: Map<string, string> = new Map();
  private renderTimeout: ReturnType<typeof setTimeout> | null = null;

  fetchAllTracksDataDebounced: (options?: RefreshOptions) => void;
  fetchAllFiltersDataDebounced: (options?: RefreshOptions) => void;

  static readonly defaultOptions: HelicorderWebWorkerOptions = {
    forceCenter: true,
    resample: true,
    sampleRate: 50,
    maxPoints: 4000,
    appliedFilter: null,
  };

  constructor(chart: Helicorder, worker: Worker, options?: Partial<HelicorderWebWorkerOptions>) {
    this.chart = chart;
    this.worker = worker;
    this.options = { ...HelicorderWebWorker.defaultOptions, ...options };

    this.worker.addEventListener('message', this.onMessage.bind(this));
    this.fetchAllTracksDataDebounced = debounce(this.fetchAllTracksData, 300);
    this.fetchAllFiltersDataDebounced = debounce(this.fetchAllFiltersData, 300);
  }

  mergeOptions(options: Partial<HelicorderWebWorkerOptions>): void {
    this.options = { ...this.options, ...options };
  }

  hasSignalRequests(): boolean {
    return this.signalRequests.size > 0;
  }

  hasFilterRequests(): boolean {
    return this.filterRequests.size > 0;
  }

  isFetching(): boolean {
    return this.hasSignalRequests() || this.hasFilterRequests();
  }

  hasFilter(): boolean {
    return this.options.appliedFilter !== null && this.options.appliedFilter !== undefined;
  }

  busy(): void {
    this.chart.emit('loading', true);
  }

  idle(): void {
    this.chart.emit('loading', false);
  }

  /**
   * Convenient method to restore all channels data. Use this when initializing
   * the chart only.
   */
  restoreAllTracksData(): void {
    if (this.hasFilter()) {
      this.fetchAllFiltersData({ mode: 'cache' });
    } else {
      this.fetchAllTracksData({ mode: 'cache' });
    }
  }

  fetchAllTracksData(options?: RefreshOptions): void {
    this.filterRequests.clear();
    const { mode = 'cache', bypassCache } = options || {};
    switch (mode) {
      case 'force':
        this.fetchAllTracksDataForce(bypassCache);
        break;
      case 'cache':
        this.fetchAllTracksDataCache();
        break;
      case 'refresh':
        this.fetchAllTracksDataRefresh();
        break;
      default:
        throw new Error(`Unknown mode: ${mode}`);
    }
  }

  private segmentsNewestFirst(): Segment[] {
    return [...this.chart.getTrackManager().segments()].sort((a, b) => b[0] - a[0]);
  }

  private fetchAllTracksDataForce(bypassCache?: boolean): void {
    this.signalRequests.clear();
    for (const segment of this.segmentsNewestFirst()) {
      this.fetchTrackData(segment, bypassCache);
    }
  }

  private fetchAllTracksDataCache(): void {
    const channelId = this.chart.getChannel().id;
    const now = Date.now();
    for (const segment of this.segmentsNewestFirst()) {
      const seriesData = signalCache.get(getCacheKey(channelId, segment));
      if (seriesData) {
        const [, end] = segment;
        if (end + ONE_MINUTE >= now) {
          this.fetchTrackData(segment);
        } else {
          this.chart.setTrackData(segment, seriesData);
        }
      } else {
        this.fetchTrackData(segment);
      }
    }
    if (!this.hasSignalRequests()) {
      this.chart.render({ refreshSignal: true });
    }
  }

  private fetchAllTracksDataRefresh(): void {
    const channelId = this.chart.getChannel().id;
    const now = Date.now();
    for (const segment of this.segmentsNewestFirst()) {
      const seriesData = signalCache.get(getCacheKey(channelId, segment));
      if (seriesData) {
        const [, end] = segment;
        if (end + ONE_MINUTE > now) {
          this.fetchTrackData(segment);
        } else {
          this.chart.setTrackData(segment, seriesData);
        }
      } else {
        this.fetchTrackData(segment);
      }
    }
    const [, end] = this.chart.getChartExtent();
    const refreshSignal = end > now;
    if (!this.hasSignalRequests()) {
      this.chart.render({ refreshSignal });
    }
  }

  private fetchTrackData(extent: [number, number], bypassCache?: boolean): void {
    const requestId = uuid4();
    const [start, end] = extent;
    const channel = this.chart.getChannel();
    const { forceCenter, resample, sampleRate, maxPoints } = this.options;
    const msg: WorkerRequestData<StreamRequestData> = {
      type: 'stream.fetch',
      payload: {
        requestId: requestId,
        channelId: channel.id,
        start,
        end,
        forceCenter,
        resample,
        sampleRate,
        maxPoints,
        bypassCache,
      },
    };

    this.worker.postMessage(msg);
    this.signalRequests.set(requestId, getCacheKey(channel.id, extent));
  }

  fetchAllFiltersData(options?: RefreshOptions): void {
    const { appliedFilter } = this.options;
    if (!appliedFilter) {
      return;
    }
    this.signalRequests.clear();
    const { mode = 'cache', bypassCache } = options || {};
    switch (mode) {
      case 'force':
        this.fetchAllFiltersDataForce(appliedFilter, bypassCache);
        break;
      case 'cache':
        this.fetchAllFiltersDataCache(appliedFilter);
        break;
      case 'refresh':
        this.fetchAllFiltersDataRefresh(appliedFilter);
        break;
      default:
        throw new Error(`Unknown mode: ${mode}`);
    }
  }

  private fetchAllFiltersDataForce(options: FilterOperationOptions, bypassCache?: boolean): void {
    this.filterRequests.clear();
    for (const segment of this.segmentsNewestFirst()) {
      this.fetchFilterData(segment, options, bypassCache);
    }
  }

  private fetchAllFiltersDataCache(options: FilterOperationOptions): void {
    const channelId = this.chart.getChannel().id;
    const now = Date.now();
    for (const segment of this.segmentsNewestFirst()) {
      const seriesData = filterCache.get(getCacheKey(channelId, segment, options));
      if (seriesData) {
        const [, end] = segment;
        if (end + ONE_MINUTE > now) {
          this.fetchFilterData(segment, options);
        } else {
          this.chart.setTrackData(segment, seriesData);
        }
      } else {
        this.fetchFilterData(segment, options);
      }
    }
    if (!this.hasFilterRequests()) {
      this.chart.render({ refreshSignal: true });
    }
  }

  private fetchAllFiltersDataRefresh(options: FilterOperationOptions): void {
    const channelId = this.chart.getChannel().id;
    const now = Date.now();
    for (const segment of this.segmentsNewestFirst()) {
      const seriesData = filterCache.get(getCacheKey(channelId, segment, options));
      if (seriesData) {
        const [, end] = segment;
        if (end + ONE_MINUTE > now) {
          this.fetchFilterData(segment, options);
        } else {
          this.chart.setTrackData(segment, seriesData);
        }
      } else {
        this.fetchFilterData(segment, options);
      }
    }
    const [, end] = this.chart.getChartExtent();
    const refreshSignal = end > now;
    if (!this.hasSignalRequests()) {
      this.chart.render({ refreshSignal });
    }
  }

  private fetchFilterData(segment: Segment, options: FilterOperationOptions, bypassCache?: boolean): void {
    const { filterType, filterOptions, taperType, taperWidth } = options;
    if (filterType === 'none') {
      return;
    }
    const requestId = uuid4();
    const [start, end] = segment;
    const channel = this.chart.getChannel();
    const channelId = channel.id;
    const { resample, sampleRate, maxPoints } = this.options;
    const msg: WorkerRequestData<FilterRequestData> = {
      type: 'stream.filter',
      payload: {
        requestId,
        channelId,
        filterType,
        start,
        end,
        filterOptions,
        taperType,
        taperWidth,
        resample,
        sampleRate,
        maxPoints,
        bypassCache,
      },
    };
    this.worker.postMessage(msg);
    this.filterRequests.set(requestId, getCacheKey(channelId, segment, options));
  }

  dispose(): void {
    this.cancelRender();
    this.worker.removeEventListener('message', this.onMessage);
  }

  setup(jwt?: JwtToken): void {
    const token = jwt || getJwtToken();
    this.worker.postMessage({ type: 'setup', payload: { token } });
  }

  refreshToken(): void {
    refreshToken({ saveToken: false }).then((token) => {
      this.setup(token);
    });
  }

  private onMessage(event: MessageEvent<WorkerResponseData<unknown>>): void {
    const { type, payload } = event.data;

    switch (type) {
      case 'stream.fetch':
        this.onStreamFetchMessage(payload as StreamResponseData);
        break;
      case 'stream.filter':
        this.onStreamFilterMessage(payload as StreamResponseData);
        break;
      case 'refreshToken':
        this.refreshToken();
        break;
      default:
        throw new Error(`Unknown message type: ${type}`);
    }
  }

  private onStreamFetchMessage(payload: StreamResponseData): void {
    this.onTrackData(payload, signalCache, this.signalRequests);
  }

  private onStreamFilterMessage(payload: StreamResponseData): void {
    this.onTrackData(payload, filterCache, this.filterRequests);
  }

  private onTrackData(payload: StreamResponseData, cache: Map<string, SeriesData>, requests: Map<string, string>): void {
    const { requestId, data, index, start, end, channelId, min, max, count, mask, quantiles } = payload;
    const key = requests.get(requestId);
    const superseded = key === undefined;
    if (superseded) {
      return;
    }
    requests.delete(requestId);

    const series = new Series(data, {
      index: index,
      name: channelId,
      mask,
    });
    const seriesData: SeriesData = { series, min, max, count, quantiles };
    const segment: [number, number] = [start, end];
    cache.set(key, seriesData);
    this.chart.setTrackData(segment, seriesData);

    if (requests.size === 0) {
      this.cancelRender();
      this.idle();
      this.chart.render({ refreshSignal: true });
    } else {
      this.busy();
      this.scheduleRender();
    }
  }

  private scheduleRender(): void {
    if (this.renderTimeout !== null) {
      return;
    }
    this.renderTimeout = setTimeout(() => {
      this.renderTimeout = null;
      this.chart.render({ refreshSignal: true });
    }, PROGRESSIVE_RENDER_INTERVAL);
  }

  private cancelRender(): void {
    if (this.renderTimeout !== null) {
      clearTimeout(this.renderTimeout);
      this.renderTimeout = null;
    }
  }
}
