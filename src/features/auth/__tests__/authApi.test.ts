/// <reference types="jest" />
import { AuthApiError, loginWithEmail, registerDemoUser } from '@/features/auth/api/authApi';

function createMockResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

describe('loginWithEmail (email-to-username adapter)', () => {
  it('does not authenticate when email resolves but DummyJSON rejects the password', async () => {
    const mockFetch = jest
      .fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>()
      .mockResolvedValueOnce(
        createMockResponse({
          users: [
            {
              id: 1,
              email: 'emily.johnson@x.dummyjson.com',
              username: 'emilys',
            },
          ],
          total: 1,
        })
      )
      .mockResolvedValueOnce(createMockResponse({ message: 'Invalid credentials' }, 400));

    await expect(
      loginWithEmail(
        {
          email: '  EMILY.JOHNSON@x.dummyjson.com ',
          password: 'wrong-password',
        },
        mockFetch as unknown as typeof fetch
      )
    ).rejects.toThrow(new AuthApiError('Invalid email or password.', 'INVALID_CREDENTIALS'));

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(mockFetch.mock.calls[1][0]).toBe('https://dummyjson.com/auth/login');
  });

  it('rejects unknown emails without calling /auth/login', async () => {
    const mockFetch = jest
      .fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>()
      .mockResolvedValueOnce(createMockResponse({ users: [], total: 0 }))
      .mockResolvedValueOnce(createMockResponse({ users: [], total: 0 }));

    await expect(
      loginWithEmail(
        {
          email: 'unknown@orbitx.space',
          password: 'some-password',
        },
        mockFetch as unknown as typeof fetch
      )
    ).rejects.toThrow('Invalid email or password.');

    const calledUrls = mockFetch.mock.calls.map((call) => String(call[0]));
    expect(calledUrls).not.toContain('https://dummyjson.com/auth/login');
  });
});

describe('registerDemoUser', () => {
  it('submits supported user fields to /users/add and excludes confirmPassword', async () => {
    const mockFetch = jest
      .fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>()
      .mockResolvedValueOnce(
        createMockResponse({
          id: 209,
          firstName: 'Ada',
          lastName: 'Lovelace',
          email: 'ada@orbitx.space',
        })
      );

    const result = await registerDemoUser(
      {
        firstName: 'Ada',
        lastName: 'Lovelace',
        address: '123 Orbit Way',
        email: 'ada@orbitx.space',
        dateOfBirth: new Date(1998, 4, 14),
        password: 'password123',
      },
      mockFetch as unknown as typeof fetch
    );

    expect(result.id).toBe(209);
    const requestInit = mockFetch.mock.calls[0][1];
    const parsedBody = JSON.parse(String(requestInit?.body));
    expect(parsedBody.confirmPassword).toBeUndefined();
    expect(parsedBody.birthDate).toBe('1998-05-14');
    expect(parsedBody.address).toEqual({ address: '123 Orbit Way' });
  });
});

