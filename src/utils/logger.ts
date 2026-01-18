type LogLevel = "debug" | "info" | "warn" | "error";

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

/**
 * Lightweight internal logger that respects the SANTACLAW_LOG_LEVEL
 * environment variable. Defaults to 'warn' to minimize noise.
 */
export class Logger {
  private readonly prefix: string;
  private readonly level: number;

  constructor(namespace: string) {
    this.prefix = `[SantaClaw:${namespace}]`;
    const envLevel = (typeof process !== "undefined" && process.env?.SANTACLAW_LOG_LEVEL) || "warn";
    this.level = LOG_LEVELS[envLevel as LogLevel] ?? LOG_LEVELS.warn;
  }

  debug(...args: unknown[]): void {
    if (this.level <= LOG_LEVELS.debug) {
      console.debug(this.prefix, ...args);
    }
  }

  info(...args: unknown[]): void {
    if (this.level <= LOG_LEVELS.info) {
      console.info(this.prefix, ...args);
    }
  }

  warn(...args: unknown[]): void {
    if (this.level <= LOG_LEVELS.warn) {
      console.warn(this.prefix, ...args);
    }
  }

  error(...args: unknown[]): void {
    if (this.level <= LOG_LEVELS.error) {
      console.error(this.prefix, ...args);
    }
  }
}
