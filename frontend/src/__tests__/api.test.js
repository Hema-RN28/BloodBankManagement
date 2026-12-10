import { describe, expect, it, vi } from 'vitest';
import { apiClient, authAPI, inventoryAPI, requestAPI } from '../services/api';

describe('Axios API client (src/services/api.js)', () => {
  it('sends login POST request without Authorization header', async () => {
    const mockAdapter = vi.fn(async (config) => ({
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
      data: { success: true, token: 'jwt-123', user: { role: 'donor' } }
    }));
    apiClient.defaults.adapter = mockAdapter;

    const result = await authAPI.login({ email: 'a@b.com', password: 'secret' });
    expect(result.token).toBe('jwt-123');
    expect(mockAdapter.mock.calls[0][0].url).toBe('/auth/login');
    expect(mockAdapter.mock.calls[0][0].method).toBe('post');
    expect(mockAdapter.mock.calls[0][0].headers.Authorization).toBeUndefined();
  });

  it('attaches Bearer token on authenticated requests', async () => {
    localStorage.setItem('token', 'my-secret-token');
    const mockAdapter = vi.fn(async (config) => ({
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
      data: { success: true, data: [] }
    }));
    apiClient.defaults.adapter = mockAdapter;

    await requestAPI.getAll();
    expect(mockAdapter.mock.calls[0][0].url).toBe('/requests');
    expect(mockAdapter.mock.calls[0][0].headers.Authorization).toBe('Bearer my-secret-token');
  });

  it('throws readable backend error message when response is not ok', async () => {
    apiClient.defaults.adapter = async (config) => {
      const response = {
        status: 400, statusText: 'Bad Request', headers: {}, config,
        data: { success: false, message: 'Validation failed', errors: ['unitsAvailable must be a non-negative number'] }
      };
      throw Object.assign(new Error('Request failed with status code 400'), { response });
    };

    await expect(
      inventoryAPI.create({ bloodGroup: 'O+', unitsAvailable: -1 })
    ).rejects.toThrow('unitsAvailable must be a non-negative number');
  });
});
