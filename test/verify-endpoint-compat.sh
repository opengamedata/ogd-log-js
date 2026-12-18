#!/usr/bin/env bash
# Backwards-compatibility probe for ogd-log-js#39, reproducible from a clean clone.
#
#   bash verify-endpoint-compat.sh [<baseline-sha> <branch-sha>]
#
# Bundles the same probe against pre-change main and against the branch head in two
# throwaway worktrees and diffs the output. Prints IDENTICAL when the default wire
# behaviour is unchanged. Needs node, npm and git; touches nothing in the repo.
set -euo pipefail

BASE=${1:-dfabfe6e9ed3d46559188d5193bc0a74944fcd0f}
HEAD_SHA=${2:-$(git rev-parse HEAD)}
WORK=$(mktemp -d)

# Unregister each worktree as well as deleting the directory: removing $WORK alone would leave
# stale registrations in the caller's repository if npm, esbuild or node failed under `set -e`.
# Only this script's own worktrees are touched — never `git worktree prune`, which is
# repository-wide and would drop registrations for unrelated worktrees on unmounted storage.
cleanup() {
    for wt in "$WORK"/wt-* "$WORK/tools"; do
        [ -d "$wt" ] && git worktree remove --force "$wt" 2>/dev/null || true
    done
    rm -rf "$WORK"
}
trap cleanup EXIT

cat > "$WORK/probe.mjs" <<'EOF'
import { OGDLogConsts, OGDLogEndpoint } from "../src/LogConsts";
import { BuildOGDUrl } from "../src/LogUtils";

OGDLogConsts.AppId = "AQUALAB";
console.log(JSON.stringify({
    OGDLogEndpoint: OGDLogEndpoint,
    Endpoint: OGDLogConsts.Endpoint,
    SchemaVersion: OGDLogConsts.SchemaVersion,
    url: BuildOGDUrl()
}));

OGDLogConsts.Echo = true;
console.log(JSON.stringify({ echoOn: BuildOGDUrl() }));

OGDLogConsts.Echo = false;
OGDLogConsts.Endpoint = "log.php";
console.log(JSON.stringify({ relativeLog: BuildOGDUrl() }));

OGDLogConsts.Echo = true;
console.log(JSON.stringify({ relativeEcho: BuildOGDUrl() }));
EOF

# esbuild comes from the branch's devDependencies; install it once, outside both worktrees
git worktree add -q --detach "$WORK/tools" "$HEAD_SHA"
( cd "$WORK/tools" && npm ci --ignore-scripts --silent )
ESBUILD="$WORK/tools/node_modules/.bin/esbuild"

for sha in "$BASE" "$HEAD_SHA"; do
    wt="$WORK/wt-$sha"
    git worktree add -q --detach "$wt" "$sha"
    mkdir -p "$wt/test"                       # dfabfe6 has no test/ directory
    cp "$WORK/probe.mjs" "$wt/test/probe.mjs"
    ( cd "$wt" && "$ESBUILD" test/probe.mjs --bundle --platform=node \
        --outfile="$WORK/$sha.cjs" --log-level=error )
    node "$WORK/$sha.cjs" > "$WORK/$sha.txt"
    git worktree remove --force "$wt"
done
git worktree remove --force "$WORK/tools"

echo "--- BASELINE ($BASE) ---"; cat "$WORK/$BASE.txt"
echo "--- BRANCH ($HEAD_SHA) ---"; cat "$WORK/$HEAD_SHA.txt"
echo "--- DIFF ---"
if diff -u "$WORK/$BASE.txt" "$WORK/$HEAD_SHA.txt"; then
    echo "IDENTICAL: no change on the wire by default"
else
    echo "DIFFERS: the default behaviour changed"
    exit 1
fi
