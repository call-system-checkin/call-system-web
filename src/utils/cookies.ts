/**
 * Set a cookie with a specified name, value, and expiration in days.
 */
export function setCookie(name: string, value: string, days = 7): void {
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${name}=${value}; expires=${expires}; path=/`;
}

/**
 * Get the value of a cookie by its name.
 */
export function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? match[2] : null;
}

/**
 * Erase a cookie by its name.
 */
export function eraseCookie(name: string): void {
  document.cookie = `${name}=; Max-Age=-99999999; path=/`;
}
