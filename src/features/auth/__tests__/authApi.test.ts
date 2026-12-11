/// <reference types="jest" />
import { AuthApiError, loginWithUsername, registerDemoUser } from '@/features/auth/api/authApi';

function createMockResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

describe('loginWithUsername', () => {
  it('calls POST /auth/login directly and returns user and tokens on success', async () => {
    const mockFetch = jest
      .fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>()
      .mockResolvedValueOnce(
        createMockResponse({
          id: 1,
          username: 'emilys',
          email: 'emily.johnson@x.dummyjson.com',
          firstName: 'Emily',
          lastName: 'Johnson',
          accessToken: 'mock-access-token',
          refreshToken: 'mock-refresh-token',
        })
      );

    const result = await loginWithUsername(
      {
        username: '  emilys  ',
        password: 'emilyspass',
      },
      mockFetch as unknown as typeof fetch
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch.mock.calls[0][0]).toBe('https://dummyjson.com/auth/login');
    const requestBody = JSON.parse(String(mockFetch.mock.calls[0][1]?.body));
    expect(requestBody).toEqual({
      username: 'emilys',
      password: 'emilyspass',
      expiresInMins: 30,
    });
    expect(result.user.username).toBe('emilys');
    expect(result.tokens).toEqual({
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
    });
  });

  it('throws INVALID_CREDENTIALS when DummyJSON rejects username or password', async () => {
    const mockFetch = jest
      .fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>()
      .mockResolvedValueOnce(createMockResponse({ message: 'Invalid credentials' }, 400));

    await expect(
      loginWithUsername(
        {
          username: 'emilys',
          password: 'wrong-password',
        },
        mockFetch as unknown as typeof fetch
      )
    ).rejects.toThrow(new AuthApiError('Invalid username or password.', 'INVALID_CREDENTIALS'));

    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});

describe('registerDemoUser', () => {
  it('submits supported user fields including username to /users/add and excludes confirmPassword', async () => {
    const mockFetch = jest
      .fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>()
      .mockResolvedValueOnce(
        createMockResponse({
          id: 209,
          firstName: 'Ada',
          lastName: 'Lovelace',
          username: 'ada_lovelace',
          email: 'ada@orbitx.space',
        })
      );

    const result = await registerDemoUser(
      {
        firstName: 'Ada',
        lastName: 'Lovelace',
        address: '123 Orbit Way',
        username: 'ada_lovelace',
        email: 'ada@orbitx.space',
        dateOfBirth: new Date(1998, 4, 14),
        password: 'password123',
      },
      mockFetch as unknown as typeof fetch
    );

    expect(result.id).toBe(209);
    expect(result.username).toBe('ada_lovelace');
    const requestInit = mockFetch.mock.calls[0][1];
    const parsedBody = JSON.parse(String(requestInit?.body));
    expect(parsedBody.confirmPassword).toBeUndefined();
    expect(parsedBody.username).toBe('ada_lovelace');
    expect(parsedBody.birthDate).toBe('1998-05-14');
    expect(parsedBody.address).toEqual({ address: '123 Orbit Way' });
  });
});
