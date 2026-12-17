// @ts-check
/**
 * @fileoverview Asserts that the OGDLogBaseURL environments compose with the OGDEndpointFile
 * files into the expected absolute urls, that the default OGDLogEndpoint is unchanged from
 * before the base/file split, and that the OGDLogConsts.Echo path swaps the file rather than
 * the base, including on a relative endpoint.
 *
 * The src modules import each other without file extensions, which node's ESM resolver won't
 * do, so bundle this file before running it:
 *
 *   npx esbuild test/endpoint-composition.test.mjs --bundle --platform=node \
 *       --outfile=/tmp/endpoint-composition.cjs && node /tmp/endpoint-composition.cjs
 */
import assert from "node:assert/strict";

import { ComposeOGDEndpoint, OGDEndpointFile, OGDLogBaseURL, OGDLogConsts, OGDLogEndpoint } from "../src/LogConsts";
import { BuildOGDUrl } from "../src/LogUtils";

/** The value of OGDLogEndpoint before the base/file split, which games inherit. */
const EndpointBeforeTheSplit = "https://ogdlogger.fielddaylab.wisc.edu/logger/log.php";

/** The environments OGDLogBaseURL exports. STAGING is not one of them: its host answers 404. */
const Environments = ["TESTING", "PRODUCTION"];

const EndpointFiles = [OGDEndpointFile.LOG, OGDEndpointFile.ECHO];

/** The urls Configuration.cs in the Unity package composes, copied from its LogEndpoint branches. */
const UnityEndpoints = {
    TESTING: {
        "log.php": "https://t-main-t---ogd-api-logger-test-3rlcoyes6a-uc.a.run.app/log.php",
        "echo.php": "https://t-main-t---ogd-api-logger-test-3rlcoyes6a-uc.a.run.app/echo.php"
    },
    PRODUCTION: {
        "log.php": "https://ogdlogger.fielddaylab.wisc.edu/logger/log.php",
        "echo.php": "https://ogdlogger.fielddaylab.wisc.edu/logger/echo.php"
    }
};

let checks = 0;

function check(what, actual, expected) {
    assert.equal(actual, expected, what + "\n  expected: " + expected + "\n  actual:   " + actual);
    checks++;
    console.log("  ok  " + what + "\n        " + actual);
}

console.log("every base x every file composes to the url the Unity package uses:");
for (let e = 0; e < Environments.length; e++) {
    for (let f = 0; f < EndpointFiles.length; f++) {
        check(
            Environments[e] + " + " + EndpointFiles[f],
            ComposeOGDEndpoint(OGDLogBaseURL[Environments[e]], EndpointFiles[f]),
            UnityEndpoints[Environments[e]][EndpointFiles[f]]
        );
    }
}

console.log("\nComposeOGDEndpoint defaults to log.php, like EndpointFile in Configuration.cs:");
for (let e = 0; e < Environments.length; e++) {
    check(
        Environments[e] + " with no file",
        ComposeOGDEndpoint(OGDLogBaseURL[Environments[e]]),
        UnityEndpoints[Environments[e]][OGDEndpointFile.LOG]
    );
}

console.log("\nthe dead STAGING base is not offered as a selectable environment:");
assert.equal(OGDLogBaseURL.STAGING, undefined);
checks++;
console.log("  ok  OGDLogBaseURL.STAGING is undefined");

console.log("\nComposeOGDEndpoint tolerates a base that is missing its trailing slash:");
check(
    "PRODUCTION without the trailing slash",
    ComposeOGDEndpoint("https://ogdlogger.fielddaylab.wisc.edu/logger", OGDEndpointFile.LOG),
    EndpointBeforeTheSplit
);

console.log("\nthe default a game inherits is byte-identical to the pre-change constant:");
check("OGDLogEndpoint", OGDLogEndpoint, EndpointBeforeTheSplit);
check("OGDLogConsts.Endpoint", OGDLogConsts.Endpoint, EndpointBeforeTheSplit);

console.log("\nthe url actually built for a game that configures nothing:");
OGDLogConsts.AppId = "AQUALAB";
check(
    "BuildOGDUrl with the inherited endpoint",
    BuildOGDUrl(),
    EndpointBeforeTheSplit + "?game_id=AQUALAB&schema_version=1.0"
);

console.log("\nEcho swaps the file, keeping whichever base is configured:");
OGDLogConsts.Echo = true;
check(
    "Echo on the inherited production endpoint",
    BuildOGDUrl(),
    "https://ogdlogger.fielddaylab.wisc.edu/logger/echo.php?game_id=AQUALAB&schema_version=1.0"
);

OGDLogConsts.Endpoint = ComposeOGDEndpoint(OGDLogBaseURL.TESTING);
check(
    "Echo on the testing endpoint",
    BuildOGDUrl(),
    UnityEndpoints.TESTING[OGDEndpointFile.ECHO] + "?game_id=AQUALAB&schema_version=1.0"
);

OGDLogConsts.Echo = false;
check(
    "Echo back off on the testing endpoint",
    BuildOGDUrl(),
    UnityEndpoints.TESTING[OGDEndpointFile.LOG] + "?game_id=AQUALAB&schema_version=1.0"
);

console.log("\nEcho on a relative endpoint stays in the current directory, as it did before the split:");
check(
    "an empty base composes a bare filename",
    ComposeOGDEndpoint("", OGDEndpointFile.ECHO),
    "echo.php"
);

OGDLogConsts.Echo = true;
OGDLogConsts.Endpoint = "log.php";
check(
    "Echo on a relative endpoint",
    BuildOGDUrl(),
    "echo.php?game_id=AQUALAB&schema_version=1.0"
);

OGDLogConsts.Endpoint = "logger/log.php";
check(
    "Echo on an endpoint relative to a subdirectory",
    BuildOGDUrl(),
    "logger/echo.php?game_id=AQUALAB&schema_version=1.0"
);

console.log("\nthe named bases are frozen, so a game cannot repoint them for everyone:");
// the bundle esbuild emits is not a module, so the directive is what makes the write throw
assert.throws(() => { "use strict"; OGDLogBaseURL.PRODUCTION = "https://example.com/"; }, TypeError);
checks++;
console.log("  ok  assigning to OGDLogBaseURL.PRODUCTION throws");

console.log("\n" + checks + " checks passed");
