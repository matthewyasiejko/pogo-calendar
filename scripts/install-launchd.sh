#!/bin/bash
set -euo pipefail

label="com.pogo-calendar.refresh"
project_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
script_path="$project_dir/scripts/refresh-launchd.sh"
template="$project_dir/scripts/com.pogo-calendar.refresh.plist.template"
agents_dir="$HOME/Library/LaunchAgents"
logs_dir="$HOME/Library/Logs/pogo-calendar"
plist="$agents_dir/$label.plist"
temporary_plist="$plist.tmp"
domain="gui/$(id -u)"

xml_escape() {
  printf '%s' "$1" |
    sed -e 's/&/\&amp;/g' \
      -e 's/</\&lt;/g' \
      -e 's/>/\&gt;/g' \
      -e 's/"/\&quot;/g'
}

sed_escape() {
  printf '%s' "$1" | sed 's/[\\&|]/\\&/g'
}

mkdir -p "$agents_dir" "$logs_dir"
script_replacement="$(sed_escape "$(xml_escape "$script_path")")"
log_replacement="$(sed_escape "$(xml_escape "$logs_dir/refresh.log")")"

if launchctl print "$domain/$label" >/dev/null 2>&1; then
  launchctl bootout "$domain" "$plist"
fi

sed \
  -e "s|__REFRESH_SCRIPT__|$script_replacement|g" \
  -e "s|__LOG_PATH__|$log_replacement|g" \
  "$template" > "$temporary_plist"
plutil -lint "$temporary_plist"
mv "$temporary_plist" "$plist"
launchctl enable "$domain/$label"
launchctl bootstrap "$domain" "$plist"
echo "Installed $label. It runs daily at 6:00 AM and when loaded."
