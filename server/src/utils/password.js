export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

export const PASSWORD_REQUIREMENTS_MESSAGE =
  "Password must be at least 8 characters long and contain at least 1 uppercase letter, 1 lowercase letter, and 1 number";

/**
 * Validate the shared account password strength policy.
 * @param {string} password Plain-text password.
 * @returns {boolean}
 */
export const isValidPassword = (password) =>
  typeof password === "string" && PASSWORD_REGEX.test(password);
