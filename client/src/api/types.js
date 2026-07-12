// ----------------------------------------
// User Types
// ----------------------------------------

export const Role = {
  ADMIN: "ADMIN",
  FLEET_MANAGER: "FLEET_MANAGER",
  DRIVER: "DRIVER",
  SAFETY_OFFICER: "SAFETY_OFFICER",
  FINANCIAL_ANALYST: "FINANCIAL_ANALYST",
};

/**
 * @typedef {Object} User
 * @property {number} id
 * @property {string} fullName
 * @property {string} email
 * @property {string} role
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} AuthResponse
 * @property {User} user
 * @property {string} token
 */

/**
 * @typedef {Object} ApiResponse
 * @property {number} statusCode
 * @property {string} message
 * @property {boolean} success
 * @property {*} data
 */

/**
 * @typedef {Object} ApiError
 * @property {number} statusCode
 * @property {string} message
 * @property {boolean} success
 * @property {Array<{field: string, message: string}>} errors
 */
