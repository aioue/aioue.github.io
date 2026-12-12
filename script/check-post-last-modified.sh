#!/usr/bin/env bash
# Fail if a post's last content commit is after its publish date but front matter lacks
# last_modified_at, or if last_modified_at is older than that commit.
# A content commit is any commit to the post except the one that added it and commits whose
# changed lines are all description: or last_modified_at: front matter (summaries and backfills).
# When editing post body text, bump last_modified_at to today before commit (see AGENTS.md).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
shopt -s nullglob

fail=0

# Print the date (YYYY-MM-DD) of the newest commit that changed the post's content.
last_content_commit() {
  local path="$1" hash date status changed
  while read -r hash date; do
    status="$(git show --format= --name-status "$hash" -- "$path" | cut -c1)"
    [[ "$status" == "A" ]] && continue
    changed="$(git show --format= --unified=0 "$hash" -- "$path" \
      | grep -E '^[+-]' | grep -vE '^(\+\+\+|---) ' \
      | grep -vE '^[+-](description|last_modified_at):' || true)"
    if [[ -n "$changed" ]]; then
      echo "$date"
      return
    fi
  done < <(git log --format='%H %cs' -- "$path")
}

for path in _posts/*.md; do
  [[ -f "$path" ]] || continue
  pub="$(python3 - "$path" <<'PY'
import re, sys
text = open(sys.argv[1]).read()
m = re.search(r"^date:\s*'([^']+)'", text, re.M)
print(m.group(1)[:10] if m else sys.argv[1].split("/")[-1][:10])
PY
)"
  last="$(last_content_commit "$path")"
  [[ -n "$last" ]] || continue

  lm_line="$(grep -E '^last_modified_at:' "$path" 2>/dev/null || true)"
  if [[ "$last" > "$pub" ]]; then
    if [[ -z "$lm_line" ]]; then
      echo "ERROR: $path published $pub but last content commit $last; add last_modified_at to front matter" >&2
      fail=1
      continue
    fi
    lm="${lm_line#last_modified_at: }"
    lm="${lm//\'/}"
    lm="${lm//\"/}"
    if [[ "$lm" < "$last" ]]; then
      echo "ERROR: $path last_modified_at $lm is older than last content commit $last; bump it" >&2
      fail=1
    fi
  fi
done

exit "$fail"
