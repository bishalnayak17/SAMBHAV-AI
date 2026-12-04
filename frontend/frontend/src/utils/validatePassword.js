import { PASSWORD_POLICY } from "../constants/passwordPolicy";

const UPPERCASE_REGEX = /[A-Z]/;
const LOWERCASE_REGEX = /[a-z]/;
const NUMBER_REGEX = /[0-9]/;
const SPECIAL_REGEX = /[^A-Za-z0-9]/;

export const validatePassword = (password = "") => {
  const value = String(password);

  const checks = {
    minLength: value.length >= PASSWORD_POLICY.minLength,
    uppercase: PASSWORD_POLICY.requireUppercase ? UPPERCASE_REGEX.test(value) : true,
    lowercase: PASSWORD_POLICY.requireLowercase ? LOWERCASE_REGEX.test(value) : true,
    number: PASSWORD_POLICY.requireNumber ? NUMBER_REGEX.test(value) : true,
    special: PASSWORD_POLICY.requireSpecial ? SPECIAL_REGEX.test(value) : true,
  };

  return {
    checks,
    isValid: Object.values(checks).every(Boolean),
  };
};
