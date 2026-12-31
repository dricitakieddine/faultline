import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

// Mock Scene3D to avoid canvas dependency in jsdom
vi.mock('../components/Scene3D', () => ({
  Scene3D: () => null,
}));

import { submitFormData, env, type FormValues } from '../pages/Pilot';

const mockFetch = vi.fn() as any;

const baseValues: FormValues = {
  company: 'Test Company',
  email: 'dricitakieddine75@gmail.com',
  asset: 'motors',
  languages: ['EN'],
  deployment: 'cloud',
};

describe('Pilot form submission', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    vi.restoreAllMocks();
    env.formReady = false;
  });

  afterEach(() => {
    env.formReady = false;
  });

  describe('missing key', () => {
    it('returns unavailable delivery when form not configured', async () => {
      env.formReady = false;

      const result = await submitFormData(baseValues, env.formReady, mockFetch);

      expect(result.delivery).toBe('unavailable');
      expect(result.error).toBeNull();
      expect(mockFetch).not.toHaveBeenCalled();
    });
  });

  describe('success', () => {
    beforeEach(() => {
      env.formReady = true;
      mockFetch.mockResolvedValue(new Response('{}', { status: 200, statusText: 'OK' }));
    });

    it('sends to Web3Forms and returns endpoint delivery on server accept', async () => {
      const result = await submitFormData(baseValues, env.formReady, mockFetch);

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(mockFetch).toHaveBeenCalledWith('https://api.web3forms.com/submit', expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
        }),
      }));
      expect(result.delivery).toBe('endpoint');
      expect(result.error).toBeNull();
    });
  });

  describe('failure', () => {
    beforeEach(() => {
      env.formReady = true;
      mockFetch.mockResolvedValue(new Response('error', { status: 400, statusText: 'Bad Request' }));
    });

    it('returns error when server rejects submission', async () => {
      const result = await submitFormData(baseValues, env.formReady, mockFetch);

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(result.delivery).toBe('endpoint');
      expect(result.error).toContain('status 400');
    });
  });
});
