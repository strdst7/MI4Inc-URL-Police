import type { MessageKey, TranslationParams } from "./messages";

const ERROR_KEYS: Record<string, MessageKey> = {
  "Enter a website URL to analyze.": "errorEmptyUrl",
  "That URL is too long. Please use a shorter address.": "errorLongUrl",
  "URLs cannot contain spaces.": "errorSpaces",
  "That does not look like a valid website URL.": "errorInvalidUrl",
  "Only http:// and https:// websites can be analyzed.": "errorProtocol",
  "URLs with embedded credentials are not supported.": "errorCredentials",
  "Only standard web ports 80 and 443 are supported.": "errorPort",
  "The hostname is invalid.": "errorHostname",
  "Local and internal network addresses are not allowed.": "errorLocal",
  "Private network addresses cannot be analyzed.": "errorPrivate",
  "We could not resolve that domain. Check the address and try again.": "errorResolve",
  "That domain did not resolve to an address.": "errorNoAddress",
  "That domain resolves to a private or restricted network address.": "errorPrivateResolve",
  "Redirects to non-HTTP protocols are blocked.": "errorRedirectProtocol",
  "Redirects to non-standard ports are blocked.": "errorRedirectPort",
  "The website took too long to respond. Try again in a moment.": "errorTimeout",
  "We could not connect to that website. Check that it is publicly reachable, or try the sample report.": "errorConnect",
  "That website redirected too many times to analyze safely.": "errorRedirects",
  "Too many redirects were encountered while loading that page.": "errorRedirects",
  "That URL did not return an HTML page. Please enter a web page address.": "errorNotHtml",
  "Too many analyses in a short period. Please wait a minute before trying again.": "errorRateLimit",
  "The analysis could not be completed. Please try again or use the sample report.": "errorGeneric",
  "Analysis failed.": "errorGeneric",
  "Analysis failed. Please try again.": "errorGeneric",
  "Could not load reports.": "loadReportsError",
  "Could not delete report.": "deleteError",
  "Report not found or not owned by this workspace.": "deleteError",
};
export function translateError(error: string, translate: (key: MessageKey, params?: TranslationParams) => string): string {
  const http = /^The website returned HTTP (\d+)\./.exec(error);
  if (http) return translate("errorHttp", { status: http[1] });
  const key = ERROR_KEYS[error];
  return key ? translate(key) : translate("errorGeneric");
}
