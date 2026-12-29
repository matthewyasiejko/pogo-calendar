#!/bin/bash
set -euo pipefail

label="com.pogo-calendar.refresh"
agents_dir="$HOME/Library/LaunchAgents"
plist="$agents_dir/$label.plist"
domain="gui/$(id -u)"

if launchctl print "$domain/$label" >/dev/null 2>&1; then
  launchctl bootout "$domain" "$plist"
fi
launchctl disable "$domain/$label"
rm -f "$plist"
echo "Uninstalled $label. Its log remains in ~/Library/Logs/pogo-calendar/."
