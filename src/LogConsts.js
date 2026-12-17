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
 * @typedef {string} OGDSchemaVersion
 */
export const OGDSchemaVersion = {
    V0_1: "0.1",
    V1_0: "1.0"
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
 * The logging server environments, from the LogEndpoint branches of Configuration.cs. Each ends
 * in a "/", so an OGDEndpointFile can be appended to it.
 * Unity's OGD_STAGING_ENDPOINT base is left out: it answers 404, measured 2026-12-17.
 * @typedef {string} OGDLogBaseURL
 */
export const OGDLogBaseURL = {
    TESTING: "https://t-main-t---ogd-api-logger-test-3rlcoyes6a-uc.a.run.app/",
    PRODUCTION: "https://ogdlogger.fielddaylab.wisc.edu/logger/"
};

Object.freeze(OGDLogBaseURL);

/**
 * The file requested from an OGDLogBaseURL, from EndpointFile in Configuration.cs.
 * @typedef {string} OGDEndpointFile
 */
export const OGDEndpointFile = {
    LOG: "log.php",
    ECHO: "echo.php"
};

Object.freeze(OGDEndpointFile);

/**
 * Joins a base url to the file to request, as Configuration.cs composes LogEndpoint.
 *
 * @param {OGDLogBaseURL|string} baseURL - a base url, with or without its trailing "/". Empty
 * composes a relative url, leaving the request in the current directory.
 * @param {OGDEndpointFile|string} [endpointFile] - the file to request, log.php by default
 * @returns {string} the url of the endpoint, without a query string
 */
export function ComposeOGDEndpoint(baseURL, endpointFile = OGDEndpointFile.LOG) {
    return baseURL === "" || baseURL.endsWith("/") ? baseURL + endpointFile : baseURL + "/" + endpointFile;
}

/**
 * Strips the file off an endpoint url, leaving the base it sits in, so the neighbouring
 * OGDEndpointFile can be requested instead.
 *
 * @param {string} endpoint - the url of an endpoint file, without a query string
 * @returns {string} the base it sits in, ending in "/", or "" for a bare filename
 */
export function OGDEndpointBase(endpoint) {
    return endpoint.replace(/[^/]*$/, "");
}

/**
 * The endpoint events are sent to unless a game calls OGDLogger.setEndpoint. Games inherit this,
 * so its value is deliberately unchanged from before the base/file split.
 */
export const OGDLogEndpoint = ComposeOGDEndpoint(OGDLogBaseURL.PRODUCTION, OGDEndpointFile.LOG);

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
