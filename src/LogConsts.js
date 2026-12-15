// @ts-check
/**
 * @fileoverview these objects store logging relevant session information to be referenced later by the OGDLogger and LogUtils
 *
 * @version 1.1.0
 */
import * as LogUtil from "./LogUtils";

/**
 * @typedef SessionConsts
 * @property {string} SessionId - Unique session identifier
 * @property {string} [UserId] - The player's unique personal identifier
 * @property {object} [UserData] - Additional data associated with the UserId.
 * @property {string} [InstanceId] - Identifier for this game instance. The standard defaults it to the session id.
 */

/**
 * @type {SessionConsts}
 */
export const SessionConsts = {
    SessionId: LogUtil.UUIDint(),
    UserId: null,
    UserData: null,
    InstanceId: null
};

Object.seal(SessionConsts);

/**
 * Version of the OpenGameData event schema to emit, as sent on the wire.
 *
 * These values are the literal `schema_version` strings log.php matches on, so they are
 * what goes on the wire verbatim. log.php selects the 1.0 schema only on `case "1.0-alpha":`
 * (ogd-api-logger/src/log.php); any other value falls through to the 0.1 schema, and for a
 * game in that file's LOGGER_GAMES list, on to the old LOGGER schema. The Unity package
 * sends "1.0-alpha" for the same reason.
 *
 * @typedef {string} OGDSchemaVersion
 */
export const OGDSchemaVersion = {
    V0_1: "0.1",
    V1_0: "1.0-alpha"
};

Object.freeze(OGDSchemaVersion);

/**
 * @typedef OGDLogConsts
 * @property {string} AppId - Identifier for the app. Should match the name of the game in the database.
 * @property {string} AppVersion - The current version of the app.
 * @property {string} [AppBranch] - The current branch of the app. Sent as condition under OGDSchemaVersion.V1_0.
 * @property {string|number} ClientLogVersion - The version of the app's logging events, set by the OGDLogger constructor
 * @property {string} SchemaVersion - Event schema version this logger emits
 * @property {string} Endpoint - The log.php that events are sent to
 * @property {boolean} Echo - Sends events to the echo.php next to Endpoint instead
 */

export const OGDLogVersion = "opengamedata";

/**
 * Base URL of the OpenGameData logging API, without a trailing slash.
 * The live API, on Cloud Run, which reads the 1.0 event schema.
 */
export const OGDLogBaseURL = "https://logger.api.opengamedata.io";

/**
 * Base URL of the retired logger host. It does not read the 1.0 event schema
 * (a v1.0-shaped event gets an error there), and is kept only so a game that
 * has to reach it can, via `setEndpoint(LegacyOGDLogEndpoint)`.
 */
export const LegacyOGDLogBaseURL = "https://ogdlogger.fielddaylab.wisc.edu/logger";

/**
 * The files the API serves, appended to a base URL.
 * @enum {string}
 */
export const OGDLogFile = {
    Log: "log.php",
    Echo: "echo.php"
};

Object.freeze(OGDLogFile);

/**
 * Joins a base URL and one of the OGDLogFile endpoints into a full URL.
 * @param {string} baseURL - base URL, with or without a trailing slash
 * @param {string} [file] - the file to request, defaults to OGDLogFile.Log
 * @returns {string}
 */
export function BuildOGDLogEndpoint(baseURL, file = OGDLogFile.Log) {
    return baseURL.replace(/\/+$/, "") + "/" + file;
}

/**
 * The default log.php events are sent to.
 */
export const OGDLogEndpoint = BuildOGDLogEndpoint(OGDLogBaseURL);

/**
 * The retired host's log.php, for a game that still has to reach it.
 */
export const LegacyOGDLogEndpoint = BuildOGDLogEndpoint(LegacyOGDLogBaseURL);

/**
 * @type {OGDLogConsts}
 */
export const OGDLogConsts = {
    AppId: "UNTITLED_GAME",
    AppVersion: "0.0.0",
    AppBranch: null,
    ClientLogVersion: null,
    SchemaVersion: OGDSchemaVersion.V1_0,
    Endpoint: OGDLogEndpoint,
    Echo: false
};

Object.seal(OGDLogConsts);
