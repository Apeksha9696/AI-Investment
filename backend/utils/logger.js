import appConfig from '../config/appConfig.js';

const LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3
};

class Logger {
  constructor() {
    this.logLevel = appConfig.isDevelopment ? LEVELS.DEBUG : LEVELS.INFO;
  }

  _formatMessage(level, message, meta) {
    const timestamp = new Date().toISOString();
    let logStr = `[${timestamp}] [${level}]: ${message}`;
    
    if (meta) {
      if (meta instanceof Error) {
        logStr += `\nStack: ${meta.stack}`;
      } else {
        try {
          logStr += ` | Meta: ${JSON.stringify(meta)}`;
        } catch (e) {
          logStr += ` | Meta: [Unserializable Object]`;
        }
      }
    }
    return logStr;
  }

  _log(levelName, message, meta) {
    const currentLevel = LEVELS[levelName];
    if (currentLevel <= this.logLevel) {
      const formatted = this._formatMessage(levelName, message, meta);
      if (levelName === 'ERROR') {
        console.error(formatted);
      } else if (levelName === 'WARN') {
        console.warn(formatted);
      } else {
        console.log(formatted);
      }
    }
  }

  error(message, errorOrMeta) {
    this._log('ERROR', message, errorOrMeta);
  }

  warn(message, meta) {
    this._log('WARN', message, meta);
  }

  info(message, meta) {
    this._log('INFO', message, meta);
  }

  debug(message, meta) {
    this._log('DEBUG', message, meta);
  }
}

const logger = new Logger();
export default logger;
