/**
 * Unwrap the server's standard `{ data: ... }` response envelope while
 * remaining compatible with endpoints returning a raw payload.
 *
 * @param {object|null|undefined} response Axios response or raw payload.
 * @param {*} [fallback=null] Value returned when no usable payload exists.
 * @returns {*} Unwrapped payload or fallback.
 */
export const unwrapApiData = (response, fallback = null) => {
  if (response == null) return fallback;
  const hasResponseData =
    typeof response === "object" &&
    Object.prototype.hasOwnProperty.call(response, "data");
  const payload = hasResponseData ? response.data : response;
  if (payload == null) return fallback;

  if (
    typeof payload === "object" &&
    !Array.isArray(payload) &&
    Object.prototype.hasOwnProperty.call(payload, "data")
  ) {
    return payload.data ?? fallback;
  }
  return payload;
};

/**
 * Extract a user-safe API error message from an Axios or native error.
 *
 * @param {unknown} error Caught request error.
 * @param {string} [fallback="Request failed"] Fallback message.
 * @returns {string} API message, generic error message, or fallback.
 */
export const getApiErrorMessage = (error, fallback = "Request failed") => {
  const apiMessage =
    error && typeof error === "object" && "response" in error
      ? error.response?.data?.message || error.response?.data?.error
      : undefined;
  if (typeof apiMessage === "string" && apiMessage.trim()) {
    return apiMessage;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};
