export interface PasswordChecks {
  minLength: boolean;
  maxBytes: boolean;
  lowercase: boolean;
  uppercase: boolean;
  digit: boolean;
  special: boolean;
}

export function evaluatePassword(password: string): PasswordChecks {
  const bytes = new TextEncoder().encode(password).length;
  return {
    minLength: password.length >= 10,
    maxBytes: bytes <= 72,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    digit: /\d/.test(password),
    special: /[^a-zA-Z0-9]/.test(password),
  };
}

export function isPasswordStrong(password: string): boolean {
  const c = evaluatePassword(password);
  return c.minLength && c.maxBytes && c.lowercase && c.uppercase && c.digit && c.special;
}

export function validateUsername(username: string): string | null {
  const trimmed = username.trim();
  if (trimmed.length < 3) return "Username must be at least 3 characters.";
  if (trimmed.length > 32) return "Username must be at most 32 characters.";
  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return "Username may only contain letters, numbers, underscores, and hyphens.";
  }
  return null;
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return "Email is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return "Please enter a valid email address (e.g. name@gmail.com).";
  }
  return null;
}
