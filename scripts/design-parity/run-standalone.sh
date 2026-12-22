#!/usr/bin/env bash
set -euo pipefail

base="db7a591879137440dc524465acdd45b1d20a167c"
preview="2bab60f5f8bd18cabbbf3c5ea8d2cab37fe760a9"
test "$(git rev-parse "$base^{commit}")" = "$base"
test "$(git rev-parse "$preview^{commit}")" = "$preview"
test "$PARITY_EVENT_BASE_REF" = "s0"
test "$PARITY_EVENT_BASE" = "$base"
git merge-base --is-ancestor "$base" "$preview"
git merge-base --is-ancestor "$preview" HEAD

# The tested preview must not be stale relative to any product diff on this PR.
changed="$(git diff --name-only --no-renames "$preview" HEAD)"
while IFS= read -r path; do
  case "$path" in
    ''|.github/workflows/docs-design-parity.yml|scripts/design-parity/*) ;;
    *) printf 'Product change outside the pinned preview: %s\n' "$path" >&2; exit 1 ;;
  esac
done <<< "$changed"
printf 'Exact application inputs: base=%s preview=%s\n' "$base" "$preview"

if [[ "${1-}" == "--check-pins" ]]; then
  exit 0
fi

work="$(mktemp -d "$RUNNER_TEMP/repohive-design-parity.XXXXXX")"
containers=()
finish() {
  local status=$?
  for container in "${containers[@]}"; do
    docker stop --time 3 "$container" >/dev/null 2>&1 || true
  done
  exit "$status"
}
trap finish EXIT

# Use the preview's strict Docker recipe for both source archives. The only
# harness substitution pins all three Node FROM clauses to one pulled digest.
git show "$preview:Dockerfile" > "$work/preview.Dockerfile"
grep -qxF 'RUN pnpm install --frozen-lockfile' "$work/preview.Dockerfile"
test "$(grep -c '^FROM node:22-alpine AS ' "$work/preview.Dockerfile")" = "3"
docker pull node:22-alpine
node_image="$(docker image inspect node:22-alpine --format '{{index .RepoDigests 0}}')"
[[ "$node_image" =~ ^([[:alnum:]_.-]+/)*node@sha256:[a-f0-9]{64}$ ]]
printf 'Shared Node image: %s\n' "$node_image"
sed "s|^FROM node:22-alpine AS |FROM $node_image AS |" \
  "$work/preview.Dockerfile" > "$work/Dockerfile"

for variant in base preview; do
  mkdir "$work/$variant"
  if [[ "$variant" = base ]]; then sha="$base"; else sha="$preview"; fi
  git archive "$sha" | tar -x -C "$work/$variant"
  docker buildx build --load --file "$work/Dockerfile" \
    --tag "repohive-docs-parity-$variant:ci" "$work/$variant"
done

base_container="$(docker run --rm -d --publish 127.0.0.1::3000 repohive-docs-parity-base:ci)"
containers+=("$base_container")
preview_container="$(docker run --rm -d --publish 127.0.0.1::3000 repohive-docs-parity-preview:ci)"
containers+=("$preview_container")
node scripts/design-parity/parity.mjs \
  "http://$(docker port "$base_container" 3000/tcp)" \
  "http://$(docker port "$preview_container" 3000/tcp)"
