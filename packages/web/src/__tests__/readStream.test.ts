/**
 * @jest-environment node
 */
import { readStream } from '../shared/stream';

// Output of the server's StreamEncoder for the values 0 to 10 at 2 Hz, with
// samples 1 and 9 masked and quantiles of 2.5 and 7.5.
const PACKET = '28b52ffd6022003d0300f205141fa017a6030ffeeb5dd5575d5260ebe642085ddbe575bd5d0bc100c48cb798027d7ccd1382e631f0f8d7f1657c17dff7ed0b1e1a407f3c8a57088dcba01b722da4d22ab92c9c034ae6daae650291ec3f08003b030603433945a8010252707200e7ef0992';

test('reads a packet encoded by the server', async () => {
  const data = await readStream(new Blob([Uint8Array.from(PACKET.match(/../g)!, (byte) => parseInt(byte, 16))]));

  expect(data.requestId).toBe('request');
  expect(data.channelId).toBe('channel');
  expect(Array.from(data.data)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  expect(data.mask.flatMap((masked, i) => (masked ? [i] : []))).toEqual([1, 9]);
  expect(data.index[2]).toBe(1001000);
  expect([data.min, data.max]).toEqual([0, 10]);
  expect(data.quantiles).toEqual([2.5, 7.5]);
});
