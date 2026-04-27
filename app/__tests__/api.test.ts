import { toErrorEnvelope, sendTelemetry, api } from '../api';

describe('API envelope handling', () => {
  test('toErrorEnvelope extracts message and details from AxiosError-like object', () => {
    const fakeAxiosError: any = {
      isAxiosError: true,
      message: 'Request failed',
      response: { data: { message: 'Server says no', details: ['a', 'b'] } },
    };

    const env = toErrorEnvelope(fakeAxiosError);
    expect(env.success).toBe(false);
    expect(env.message).toBe('Server says no');
    expect(env.details).toEqual(['a', 'b']);
  });

  test('validateGeofence rejects missing name and too few points', () => {
    const invalid = { zone_name: '', coordinates: [{ latitude: '12', longitude: '77' }] } as any;
    const { validateGeofence } = require('../api');
    const res = validateGeofence(invalid);
    expect(res.valid).toBe(false);
    expect(res.errors).toContain('zone_name is required');
    expect(res.errors).toContain('geofence.coordinates must contain at least 3 points');
  });

  test('validateGeofence rejects invalid coordinate ranges and degenerate polygon', () => {
    const invalidCoords = {
      zone_name: 'Test',
      coordinates: [
        { latitude: '91', longitude: '0' },
        { latitude: '91', longitude: '0' },
        { latitude: '91', longitude: '0' },
      ],
    } as any;
    const { validateGeofence } = require('../api');
    const res = validateGeofence(invalidCoords);
    expect(res.valid).toBe(false);
    // latitude out of range errors
    expect(res.errors.some((e: string) => e.includes('latitude out of range'))).toBe(true);
    // degenerate polygon area may also be reported
    expect(res.errors.some((e: string) => e.includes('degenerate'))).toBe(true);
  });

  test('sendTelemetry treats 202 as non-failure with status and message', async () => {
    // spy on api.post
    const spy = jest.spyOn(api, 'post' as any).mockImplementation(async () => ({ status: 202, data: { message: 'consent missing' } }));

    const resp: any = await sendTelemetry('dev-1', { latitude: 1, longitude: 2, battery_percentage: 50, timestamp: new Date().toISOString() });
    expect(resp).toHaveProperty('success', true);
    expect(resp).toHaveProperty('status', 202);
    expect(resp).toHaveProperty('message', 'consent missing');

    spy.mockRestore();
  });

  test('sendTelemetry returns envelope on 200 success', async () => {
    const spy = jest.spyOn(api, 'post' as any).mockImplementation(async () => ({ status: 200, data: { success: true, data: null } }));

    const resp: any = await sendTelemetry('dev-1', { latitude: 1, longitude: 2, battery_percentage: 50, timestamp: new Date().toISOString() });
    expect(resp).toEqual({ success: true, data: null });

    spy.mockRestore();
  });
});
