#!/usr/bin/env bash
# Installs the app on an emulator, rates a title, restarts, and checks that the rating is still there.
set -eu
mkdir -p shots
screen() { adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true; adb shell cat /sdcard/ui.xml; }
waitfor() { for _ in $(seq 1 30); do screen | grep -q "$1" && return 0; sleep 2; done; echo "never saw: $1"; screen | grep -o 'text="[^"]*"' | head -60; adb logcat -d | grep -iE 'chromium|AndroidRuntime' | tail -40; adb exec-out screencap -p > shots/failed.png; exit 1; }
tap() { # centre of the first node whose text or description matches
  local b; b=$(screen | tr '>' '\n' | grep -E "(text|content-desc)=\"$1\"" | head -1 | grep -oE 'bounds="[^"]*"' | grep -oE '[0-9]+' | tr '\n' ' ')
  set -- $b; adb shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2)); }
adb install -r TwoTickets.apk
adb shell am start -W -n com.abhisek.twotickets/.MainActivity
waitfor 'Rate what you have seen'
waitfor 'Box Office'
adb exec-out screencap -p > shots/1-start.png
tap '5 out of 5'          # the form's own stars, with no title typed: asks for one
waitfor 'Type a title first'
adb shell input keyevent KEYCODE_ESCAPE || true
adb shell input swipe 500 1500 500 900 400; sleep 1
tap '4 out of 5'
waitfor 'marked as watched'
adb exec-out screencap -p > shots/2-rated.png
adb shell am force-stop com.abhisek.twotickets
adb shell am start -W -n com.abhisek.twotickets/.MainActivity
waitfor 'Rate 2 more\|Rate two more'
adb exec-out screencap -p > shots/3-after-restart.png
adb logcat -d | grep -E 'AndroidRuntime.*FATAL|chromium.*(Uncaught|ERROR:CONSOLE)' && { echo 'errors in the log'; exit 1; } || true
echo 'App starts, saves a rating and keeps it after a restart.'
