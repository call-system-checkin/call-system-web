/**
 * Parse and handle errors from Axios or other sources.
 * @param error - The error object to parse.
 * @returns A user-friendly error message.
 */
export function parseError(error: unknown): string {
  if (error instanceof Error) {
    type ErrorWithResponse = Error & {
      response?: {
        status?: number;
        data?: { message?: string };
      };
      code?: string;
    };
    const err = error as ErrorWithResponse;
    const response = err.response;
    const status = response?.status || null;
    const errorMessage = response?.data?.message || null;
    const errorCode = err.code || null;

    if (status === 409) {
      return "An account with this email already exists";
    } else if (errorMessage) {
      return errorMessage;
    } else if (errorCode === "ERR_NETWORK") {
      return "Unable to connect to server. Please check if the backend is running and CORS is enabled.";
    } else if (errorCode === "ECONNREFUSED" || errorCode === "ERR_CONNECTION_REFUSED") {
      return "Connection refused. Backend server might not be running.";
    } else {
      return `Request failed: ${error.message || "Unknown error"}`;
    }
  }

  return "An unexpected error occurred";
}
   