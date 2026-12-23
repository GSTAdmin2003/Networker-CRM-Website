#!/usr/bin/env bash
#
# Deploy / update the marketing site on the Hetzner box (same box as the
# CRM, separate compose project). Mirrors /opt/crm/deploy/deploy-hetzner.sh's
# own shape.
#
#   bash deploy.sh              # pull (ff-only, main), build, restart
#   SKIP_PULL=1 bash deploy.sh  # deploy what is already checked out
#
# Before building, the current commit is saved to .deploy-prev-commit and
# the running image is tagged networker-website-web:prev for rollback (see
# docs/DEPLOY.md). Only touches the networker-website compose project.
#
set -euo pipefail

DEPLOY_DIR="${DEPLOY_DIR:-/opt/networker-website}"
cd "$DEPLOY_DIR"

if [ ! -f .env ]; then
	echo "No .env at ${DEPLOY_DIR}/.env -- copy .env.example and fill it in."
	exit 1
fi

echo "=== Deploying networker-website ==="

if [ "${SKIP_PULL:-0}" != "1" ]; then
	BRANCH="$(git branch --show-current)"
	if [ "$BRANCH" != "main" ]; then
		echo "Refusing to pull: ${DEPLOY_DIR} is on '${BRANCH:-detached HEAD}', not main."
		echo "Check out main first, or use SKIP_PULL=1 to deploy what is checked out."
		exit 1
	fi
	echo "--- Pulling ---"
	PREV_COMMIT="$(git rev-parse HEAD)"
	git pull --ff-only origin main
else
	PREV_COMMIT="$(git rev-parse HEAD)"
fi

echo "--- Saving rollback point ---"
echo "$PREV_COMMIT" > .deploy-prev-commit
echo "previous commit: ${PREV_COMMIT}"
if docker image inspect networker-website-web:latest > /dev/null 2>&1; then
	docker tag networker-website-web:latest networker-website-web:prev
	echo "tagged networker-website-web:latest as :prev"
else
	echo "no networker-website-web:latest image yet; nothing to tag"
fi
echo "now at commit: $(git rev-parse HEAD)"

echo "--- Building ---"
docker compose --env-file .env build

echo "--- Starting ---"
docker compose --env-file .env up -d --remove-orphans

echo "--- Waiting for web to respond ---"
HEALTHY=0
for _ in $(seq 1 20); do
	# node fetch, not wget: the busybox wget in node:alpine failed this probe
	# even while the site was serving. Any HTTP status below 500 counts.
	if docker compose --env-file .env exec -T web node -e \
		"fetch('http://127.0.0.1:3000/',{signal:AbortSignal.timeout(5000)}).then(r=>process.exit(r.status<500?0:1),()=>process.exit(1))" \
		> /dev/null 2>&1; then
		echo "web: responding"
		HEALTHY=1
		break
	fi
	sleep 3
done

docker compose --env-file .env ps

if [ "$HEALTHY" != "1" ]; then
	echo "=== Deploy FAILED: web did not respond within 60s ==="
	echo "Logs:     docker compose --env-file .env logs --tail 100 web"
	echo "Rollback: see docs/DEPLOY.md (previous commit in .deploy-prev-commit)"
	exit 1
fi

cat <<-EOF

	=== Deploy complete ===
	Logs:    docker compose --env-file .env logs -f web
	Status:  docker compose --env-file .env ps
EOF
