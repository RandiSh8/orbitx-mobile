/// <reference types="jest" />
import { loginSchema, registerSchema } from '@/features/auth/validation/authSchemas';

describe('loginSchema', () => {
  it('rejects empty username and empty password', () => {
    const result = loginSchema.safeParse({
      username: '   ',
      password: '',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((issue) => issue.message);
      expect(messages).toContain('Please enter your username.');
      expect(messages).toContain('Please enter your password.');
    }
  });

  it('trims valid username and accepts non-empty demo password', () => {
    const result = loginSchema.safeParse({
      username: '  emilys  ',
      password: 'emilyspass',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.username).toBe('emilys');
    }
  });
});

describe('registerSchema', () => {
  const validBase = {
    firstName: '  Ada ',
    lastName: ' Lovelace ',
    address: '123 Orbit Way',
    username: '  ada_lovelace ',
    email: 'ada@orbitx.space',
    dateOfBirth: new Date(1998, 4, 14),
    password: 'password123',
    confirmPassword: 'password123',
  };

  it('rejects invalid username, mismatched passwords, and future birth dates', () => {
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);

    const result = registerSchema.safeParse({
      ...validBase,
      username: 'ab',
      dateOfBirth: futureDate,
      confirmPassword: 'differentPassword',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((issue) => issue.message);
      expect(messages).toContain('Username must be at least 3 characters.');
      expect(messages).toContain('Date of birth cannot be in the future.');
      expect(messages).toContain('Passwords do not match.');
    }
  });

  it('rejects usernames containing spaces or unsupported characters', () => {
    const result = registerSchema.safeParse({
      ...validBase,
      username: 'ada lovelace!',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((issue) => issue.message);
      expect(messages).toContain(
        'Username can only contain letters, numbers, dots, hyphens, and underscores.'
      );
    }
  });

  it('accepts valid 8-field registration input and trims surrounding whitespace', () => {
    const result = registerSchema.safeParse(validBase);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.firstName).toBe('Ada');
      expect(result.data.lastName).toBe('Lovelace');
      expect(result.data.username).toBe('ada_lovelace');
    }
  });
});
