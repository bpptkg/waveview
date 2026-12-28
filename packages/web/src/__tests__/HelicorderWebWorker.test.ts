import { Helicorder } from '@waveview/zcharts';
import { HelicorderWebWorker } from '../components/Picker/HelicorderChart/HelicorderWebWorker';
import { FilterOperationOptions } from '../types/filter';

jest.mock('@waveview/zcharts', () => ({}));
jest.mock('@waveview/ndarray', () => ({ Series: class {} }));
jest.mock('../services/api', () => ({}));

const bandpass = (freqmax: number): FilterOperationOptions => ({
  id: `bandpass-${freqmax}`,
  filterType: 'bandpass',
  filterOptions: { freqmin: 1, freqmax, order: 4, zerophase: false },
  taperType: 'hann',
  taperWidth: 0.01,
});

function setup(channelId: string) {
  const segments = [
    [0, 1000],
    [1000, 2000],
  ];
  const chart = {
    getChannel: () => ({ id: channelId }),
    getTrackManager: () => ({ segments: () => segments }),
    setTrackData: jest.fn(),
    render: jest.fn(),
    emit: jest.fn(),
  };
  let onMessage: (event: unknown) => void;
  const worker = {
    addEventListener: (_: string, listener: typeof onMessage) => (onMessage = listener),
    removeEventListener: jest.fn(),
    postMessage: jest.fn(),
  };
  const webWorker = new HelicorderWebWorker(chart as unknown as Helicorder, worker as unknown as Worker);
  const takeRequests = () => {
    const requests = worker.postMessage.mock.calls.map(([msg]) => msg);
    worker.postMessage.mockClear();
    return requests;
  };
  const respond = ({ type, payload }: { type: string; payload: object }) => onMessage({ data: { type, payload: { ...payload, data: [], index: [], mask: [] } } });
  return { chart, webWorker, takeRequests, respond };
}

test('requests the newest track first', () => {
  const { webWorker, takeRequests } = setup('order');
  webWorker.fetchAllTracksData();
  expect(takeRequests().map(({ payload }) => payload.start)).toEqual([1000, 0]);
});

test('caches filtered tracks per filter', () => {
  const { webWorker, takeRequests, respond } = setup('filters');

  webWorker.mergeOptions({ appliedFilter: bandpass(5) });
  webWorker.fetchAllFiltersData();
  takeRequests().forEach(respond);
  webWorker.fetchAllFiltersData();
  expect(takeRequests()).toHaveLength(0);

  webWorker.mergeOptions({ appliedFilter: bandpass(10) });
  webWorker.fetchAllFiltersData();
  expect(takeRequests()).toHaveLength(2);
});

test('ignores responses to superseded requests', () => {
  const { chart, webWorker, takeRequests, respond } = setup('superseded');
  webWorker.fetchAllTracksData({ mode: 'force' });
  const stale = takeRequests();
  webWorker.fetchAllTracksData({ mode: 'force' });
  stale.forEach(respond);
  expect(chart.setTrackData).not.toHaveBeenCalled();

  takeRequests().forEach(respond);
  expect(chart.setTrackData).toHaveBeenCalledTimes(2);
  expect(webWorker.isFetching()).toBe(false);
});
