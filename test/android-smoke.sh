#!/usr/bin/env bash
# Installs the app on an emulator, rates a title, restarts, and checks that the rating is still there.
set -eu
mkdir -p shots
# Clears the last reading first: when a reading fails, the old one would otherwise be returned again.
screen() { adb shell rm -f /sdcard/ui.xml; adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true; adb shell cat /sdcard/ui.xml 2>/dev/null || true; }
waitfor() { for _ in $(seq 1 30); do screen | grep -q "$1" && return 0; sleep 2; done; echo "never saw: $1"; screen | grep -o 'text="[^"]*"' | head -60; adb logcat -d | grep -E 'com.abhisek.twotickets|FATAL|AndroidRuntime: +at|Exception' | grep -v uiautomator | tail -50; adb exec-out screencap -p > shots/failed.png; exit 1; }
tap() { # centre of the nth node whose text or description matches
  local b; b=$(screen | tr '>' '\n' | grep -E "(text|content-desc)=\"$1\"" | sed -n "${2:-1}p" | grep -oE 'bounds="[^"]*"' | grep -oE '[0-9]+' | tr '\n' ' ')
  set -- $b; adb shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2)); }
start() { adb shell am start -W -n com.abhisek.twotickets/.MainActivity; }
watched() { screen | grep -oE 'ratings \([0-9]+\)' | head -1 | grep -oE '[0-9]+'; }
adb uninstall com.abhisek.twotickets >/dev/null 2>&1 || true
adb install TwoTickets.apk
start
waitfor 'for Abhisek'
waitfor 'ratings (' ; sleep 8       # the packed ratings are in, and the ones on GitHub have arrived
adb exec-out screencap -p > shots/1-start.png
before=$(watched)
size=$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1); w=${size%x*}; h=${size#*x}
adb shell input swipe $((w / 2)) $((h * 3 / 4)) $((w / 2)) $((h / 2)) 600; sleep 2   # bring the first ticket well onto the screen
tap 'Seen it'
waitfor 'How was'
adb exec-out screencap -p > shots/2-rate.png
tap '4 out of 5'
waitfor 'marked as watched'
adb shell am force-stop com.abhisek.twotickets   # closed straight after rating
sleep 2
start
waitfor "ratings ($((before + 1)))"
adb logcat -d | grep -E 'Process: com.abhisek.twotickets|chromium.*Uncaught' && { echo 'errors in the log'; exit 1; } || true
echo "App starts with $before shared ratings, saves another and keeps it after a restart."
