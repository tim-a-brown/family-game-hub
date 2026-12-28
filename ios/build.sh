#!/bin/bash
# The Game Night app for iPhone and iPad. Run on a Mac with Xcode, from anywhere in the repo's clone.
#   ios/build.sh check                 builds it for the simulator (no signing)
#   ios/build.sh test                  two simulators play a game of Connect Four over the app's own link
#   ios/build.sh devices               the iPhones and iPads this Mac can reach, with their ids
#   ios/build.sh install TEAM ID...    builds it signed for that Apple team and puts it on those devices. This registers
#                                      each one with the team. Tim's say-so first, and his personal team only.
set -euo pipefail
cd "$(dirname "$0")"
APP=xyz.timbrown.gamenight; OUT=build
python3 web.py
build() { xcodebuild -project GameNight.xcodeproj -scheme GameNight -derivedDataPath "$OUT" -quiet "$@"; }
case "${1:-check}" in
  check) build -configuration Debug -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build; echo "Built for the simulator" ;;
  test)
    build -configuration Debug -destination 'generic/platform=iOS Simulator' build
    bin="$OUT/Build/Products/Debug-iphonesimulator/GameNight.app"
    # the newest iPhone and iPad kinds this Mac has, as two simulators of our own (removed afterwards)
    rt=$(xcrun simctl list runtimes -j | python3 -c 'import json,sys; print([r["identifier"] for r in json.load(sys.stdin)["runtimes"] if r["isAvailable"] and "iOS" in r["name"]][-1])')
    kind() { xcrun simctl list runtimes -j | python3 -c 'import json,sys; r=[r for r in json.load(sys.stdin)["runtimes"] if r["identifier"]==sys.argv[1]][0]; print([d["identifier"] for d in r["supportedDeviceTypes"] if d["name"].startswith(sys.argv[2])][-1])' "$rt" "$1"; }
    A=$(xcrun simctl create "GN test A" "$(kind iPhone)" "$rt"); B=$(xcrun simctl create "GN test B" "$(kind iPad)" "$rt")
    trap 'xcrun simctl delete "$A" "$B" >/dev/null 2>&1 || true' EXIT
    for d in $A $B; do xcrun simctl boot "$d"; done
    for d in $A $B; do xcrun simctl bootstatus "$d" >/dev/null; xcrun simctl install "$d" "$bin"; done
    run() { xcrun simctl launch --console-pty "$1" $APP -page /games/connectfour.html -script "$PWD/test.js" -who "$2" > "$OUT/test-$2.log" 2>&1 & }
    run "$A" A; run "$B" B
    for i in $(seq 1 60); do sleep 2; [ "$(cat "$OUT"/test-[AB].log | grep -c '"status"\|TEST error')" -ge 2 ] && break; done
    xcrun simctl io "$A" screenshot "$OUT/test-A.png" >/dev/null 2>&1; xcrun simctl io "$B" screenshot "$OUT/test-B.png" >/dev/null 2>&1
    grep -h TEST "$OUT"/test-[AB].log || { echo "Nothing came back"; tail -20 "$OUT"/test-[AB].log; exit 1; }
    ! grep -q "TEST error" "$OUT"/test-[AB].log ;;
  devices) xcrun devicectl list devices ;;
  install)
    team=${2:?the Apple team id}; shift 2; [ $# -gt 0 ] || { echo "Which devices? (ios/build.sh devices)"; exit 1; }
    for d in "$@"; do build -configuration Release -destination "id=$d" -allowProvisioningUpdates -allowProvisioningDeviceRegistration DEVELOPMENT_TEAM="$team" build; done
    for d in "$@"; do xcrun devicectl device install app --device "$d" "$OUT/Build/Products/Release-iphoneos/GameNight.app"; done ;;
  *) sed -n '2,8p' build.sh; exit 1 ;;
esac
