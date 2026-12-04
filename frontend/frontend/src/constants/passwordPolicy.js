export const PASSWORD_POLICY = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumber: true,
  requireSpecial: true,
};

export const PASSWORD_POLICY_RULES = [
  { key: "minLength", label: "At least 8 characters" },
  { key: "uppercase", label: "At least one uppercase letter (A-Z)" },
  { key: "lowercase", label: "At least one lowercase letter (a-z)" },
  { key: "number", label: "At least one number (0-9)" },
  { key: "special", label: "At least one special character" },
];
