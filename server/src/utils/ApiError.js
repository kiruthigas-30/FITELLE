class ApiError extends Error {
  /**
   * @param {number} status HTTP status code
   * @param {string} message Message shown to the user
   * @param {{field: string, message: string}[]} [errors] Field-level errors
   */
  constructor(status, message, errors = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

module.exports = ApiError;
