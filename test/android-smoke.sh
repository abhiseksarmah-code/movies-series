#!/usr/bin/env bash
# Installs the app on an emulator, rates a title, restarts, and checks that the rating is still there.
set -eu
mkdir -p shots
# Clears the last reading first: when a reading fails, the old one would otherwise be returned again.
screen() { adb shell rm -f /sdcard/ui.xml; adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true; adb shell cat /sdcard/ui.xml 2>/dev/null || true; }
waitfor() { for _ in $(seq 1 30); do screen | grep -q "$1" && return 0; sleep 2; done; echo "never saw: $1"; screen | grep -o 'text="[^"]*"' | head -60; adb logcat -d | grep -iE 'chromium|AndroidRuntime' | tail -40; adb exec-out screencap -p > shots/failed.png; exit 1; }
tap() { # centre of the nth node whose text or description matches
  local b; b=$(screen | tr '>' '\n' | grep -E "(text|content-desc)=\"$1\"" | sed -n "${2:-1}p" | grep -oE 'bounds="[^"]*"' | grep -oE '[0-9]+' | tr '\n' ' ')
  set -- $b; adb shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2)); }
adb install -r TwoTickets.apk
adb shell am start -W -n com.abhisek.twotickets/.MainActivity
waitfor 'Rate what you have seen'
waitfor 'Box Office'
adb exec-out screencap -p > shots/1-start.png
waitfor 'Breaking Bad'
tap '4 out of 5' 2         # the first row of stars belongs to the box for typing a title, the second to Breaking Bad
waitfor 'Breaking Bad is marked as watched, 4 out of 5'
adb exec-out screencap -p > shots/2-rated.png
adb shell am force-stop com.abhisek.twotickets
adb shell am start -W -n com.abhisek.twotickets/.MainActivity
waitfor 'Stranger Things'
after=$(screen)            # a rated title is no longer offered for rating
echo "$after" | grep -q 'Stranger Things' || { echo 'could not read the screen'; exit 1; }
if echo "$after" | grep -q 'Breaking Bad'; then echo 'the rating was lost'; echo "$after" | grep -o 'text="[^"]*Breaking[^"]*"'; exit 1; fi
adb exec-out screencap -p > shots/3-after-restart.png
adb logcat -d | grep -E 'AndroidRuntime.*FATAL|chromium.*(Uncaught|ERROR:CONSOLE)' && { echo 'errors in the log'; exit 1; } || true
echo 'App starts, saves a rating and keeps it after a restart.'
