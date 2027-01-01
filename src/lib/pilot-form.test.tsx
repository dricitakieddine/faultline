import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll, vi } from 'vitest';

// Mock Scene3D to avoid canvas dependency in jsdom
vi.mock('../components/Scene3D', () => ({
  Scene3D: () => null,
}));

import { submitFormData, env, type FormValues } from '../pages/Pilot';

const mockFetch = vi.fn() as any;

beforeAll(() => {
  vi.stubGlobal('fetch', mockFetch);
});

afterAll(() => {
  vi.unstubAllGlobals();
});

const baseValues: FormValues = {
  company: 'Test Company',
  email: 'test@example.com',
  asset: 'motors',
  languages: ['EN'],
  deployment: 'cloud',
};

function buildFormData(values: FormValues): FormData {
  const fd = new FormData();
  fd.append('access_key', 'test-key');
  fd.append('from_name', values.company);
  fd.append('email', values.email);
  fd.append('asset', values.asset);
  fd.append('languages', values.languages.join(', '));
  fd.append('deployment', values.deployment);
  fd.append('subject', 'FAULTLINE 14-day audit request');
  fd.append('botcheck', '');
  return fd;
}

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
    it('returns unavailable when form not configured', async () => {
      env.formReady = false;

      const result = await submitFormData(buildFormData(baseValues));

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBe('unavailable');
      }
      expect(mockFetch).not.toHaveBeenCalled();
    });
  });

  describe('success', () => {
    beforeEach(() => {
      env.formReady = true;
      mockFetch.mockResolvedValue(new Response('{}', { status: 200, statusText: 'OK' }));
    });

    it('sends to Web3Forms and returns ok on server accept', async () => {
      const result = await submitFormData(buildFormData(baseValues));

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(mockFetch).toHaveBeenCalledWith('https://api.web3forms.com/submit', expect.objectContaining({
        method: 'POST',
      }));
      expect(result.ok).toBe(true);
    });
  });

  describe('failure', () => {
    beforeEach(() => {
      env.formReady = true;
      mockFetch.mockResolvedValue(new Response('error', { status: 400, statusText: 'Bad Request' }));
    });

    it('returns error when server rejects submission', async () => {
      const result = await submitFormData(buildFormData(baseValues));

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toContain('server_400');
      }
    });
  });

  describe('network error', () => {
    beforeEach(() => {
      env.formReady = true;
      mockFetch.mockRejectedValue(new TypeError('Failed to fetch'));
    });

    it('returns network error on fetch failure', async () => {
      const result = await submitFormData(buildFormData(baseValues));

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBe('network');
      }
    });
  });
});
