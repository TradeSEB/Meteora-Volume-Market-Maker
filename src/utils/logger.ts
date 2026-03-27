type LogLevel = "INFO" | "WARN" | "ERROR";

const line = (level: LogLevel, message: string): string => {
  return `[${new Date().toISOString()}] [${level}] ${message}`;
};

export const logger = {
  info: (message: string): void => {
    console.log(line("INFO", message));
  },
  warn: (message: string): void => {
    console.warn(line("WARN", message));
  },
  error: (message: string): void => {
    console.error(line("ERROR", message));
  }
};
