/** API key prefix issued by the SantaClaw dashboard */
export const API_KEY_PREFIX = "sc_";

/** Session ID prefix for auto-generated identifiers */
export const SESSION_ID_PREFIX = "ses_";

/** Length of the random segment in generated session IDs */
export const SESSION_ID_RANDOM_LENGTH = 12;

/** Default number of turns to buffer before flushing */
export const DEFAULT_BATCH_SIZE = 1;

/** Default interval between automatic flushes (ms) */
export const DEFAULT_FLUSH_INTERVAL = 5000;

/** HTTP header name for API key authentication */
export const API_KEY_HEADER = "X-API-Key";

/** Content-Type header value for JSON payloads */
export const CONTENT_TYPE_JSON = "application/json";

/** SDK version string injected at build time */
export const SDK_VERSION = "0.1.0";

/** Maximum payload size in bytes before truncation (256KB) */
export const MAX_PAYLOAD_SIZE = 262144;

/** Character set used for random ID generation */
export const ID_CHARSET = "abcdefghijklmnopqrstuvwxyz0123456789";
