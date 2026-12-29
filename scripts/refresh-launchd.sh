#!/bin/bash
set -euo pipefail

project_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
nvm_dir="${NVM_DIR:-$HOME/.nvm}"

if [[ ! -s "$nvm_dir/nvm.sh" ]]; then
  echo "Could not find nvm at $nvm_dir/nvm.sh" >&2
  exit 1
fi

# shellcheck source=/dev/null
. "$nvm_dir/nvm.sh"
cd "$project_dir"
nvm use --silent
npm run refresh
