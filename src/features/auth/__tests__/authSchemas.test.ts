/// <reference types="jest" />
import { loginSchema, registerSchema } from '@/features/auth/validation/authSchemas';

describe('loginSchema', () => {
  it('rejects invalid email and empty password', () => {
    const result = loginSchema.safeParse({
      email: 'not-an-email',
      password: '',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((issue) => issue.message);
      expect(messages).toContain('Please enter a valid email address.');
      expect(messages).toContain('Please enter your password.');
    }
  });

  it('accepts valid email and non-empty demo password without arbitrary length limit', () => {
    const result = loginSchema.safeParse({
      email: '  emily.johnson@x.dummyjson.com  ',
      password: '123',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe('emily.johnson@x.dummyjson.com');
    }
  });
});

describe('registerSchema', () => {
  const validBase = {
    firstName: '  Ada ',
    lastName: ' Lovelace ',
    address: '123 Orbit Way',
    email: 'ada@orbitx.space',
    dateOfBirth: new Date(1998, 4, 14),
    password: 'password123',
    confirmPassword: 'password123',
  };

  it('rejects mismatched passwords and future birth dates', () => {
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);

    const result = registerSchema.safeParse({
      ...validBase,
      dateOfBirth: futureDate,
      confirmPassword: 'differentPassword',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((issue) => issue.message);
      expect(messages).toContain('Date of birth cannot be in the future.');
      expect(messages).toContain('Passwords do not match.');
    }
  });

  it('accepts valid registration input and trims surrounding name whitespace', () => {
    const result = registerSchema.safeParse(validBase);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.firstName).toBe('Ada');
      expect(result.data.lastName).toBe('Lovelace');
    }
  });
});

