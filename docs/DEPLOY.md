# Deploying networkercrm.ge

The marketing site runs on the Hetzner box shared with the CRM, as its own
compose project (`networker-website`) in `/opt/networker-website`. It joins
the CRM's `crm_default` network so the CRM's Caddy can route to it. Never
touch the CRM's compose project (`/opt/crm`) or other stacks on the box.

Canonical domain: **https://networkercrm.ge** (`lib/origin.ts`).
`networker.ge` is an unrelated site.

## Reaching the box

ssh alias `networker-prod`. If the alias is missing from the default ssh
config, pass the config file that defines it with `-F <config>`.

## Deploy

```bash
ssh networker-prod
cd /opt/networker-website
bash deploy.sh
```

`deploy.sh`:

1. refuses unless the checkout is on `main`, then `git pull --ff-only origin main`
   (`SKIP_PULL=1` deploys what is already checked out);
2. writes the previous commit to `.deploy-prev-commit` and tags the current
   image `networker-website-web:latest` as `networker-website-web:prev`;
3. `docker compose --env-file .env build` and `up -d`;
4. waits up to 60s for the container to respond (a `node` fetch of
   `http://127.0.0.1:3000/` inside the container) and exits 1 if it does not.

`.env` (see `.env.example`) is optional: Supabase and CMS variables may be
empty, compose no longer requires them.

## Verify (from anywhere)

```bash
node scripts/seo-check.mjs --base https://networkercrm.ge
```

Spot checks:

- `https://networkercrm.ge/llms.txt` returns 200 text
- `https://networkercrm.ge/og/ka` returns an image
- `https://networkercrm.ge/en/about` returns 200
- `https://networkercrm.ge/sitemap.xml` lists 10 URLs
- `/` has `og:image:alt` in Georgian

## Rollback

```bash
cd /opt/networker-website
git checkout "$(cat .deploy-prev-commit)"
docker tag networker-website-web:prev networker-website-web:latest
SKIP_PULL=1 docker compose --env-file .env up -d --no-build
```

Afterwards return the checkout to `main` (`git checkout main`) once the fix
is merged, before the next `bash deploy.sh`.

## Leads (Book a demo, contact, waitlist)

Form submissions are stored on this box, not in Supabase: append-only JSONL
files on the `networker-website_leads` named volume, mounted at `/data/leads`
in the web container (`LEADS_DIR`, see `lib/leads.ts`).

| File | Written by |
| --- | --- |
| `/data/leads/demo.jsonl` | Book a demo form (`POST /api/demo`) |
| `/data/leads/contact.jsonl` | Contact form (`POST /api/contact`; its details step adds a record with `"type":"update"` and `"ref_id"` = the lead's `id`) |
| `/data/leads/waitlist.jsonl` | Waitlist (`POST /api/waitlist`) |

Every line is one JSON record with `id`, `created_at` (UTC ISO) and `lang`.
The files contain personal data: they are readable only by the container's
`nextjs` user (and root on the box). Read them over ssh only:

```bash
cd /opt/networker-website
docker compose --env-file .env exec web cat /data/leads/demo.jsonl
docker compose --env-file .env exec web tail -n 20 /data/leads/contact.jsonl
docker compose --env-file .env exec web ls -l /data/leads
```

The volume survives rebuilds, `deploy.sh`, rollbacks and `docker compose down`.
**Never run `docker compose down -v`**: it deletes the leads.

Backup (copy to the box, then off it as needed):

```bash
cd /opt/networker-website
mkdir -p backups
docker compose --env-file .env exec -T web tar -C /data -cz leads > "backups/leads-$(date +%F).tar.gz"
chmod 600 backups/leads-*.tar.gz
```

## NEXT_PUBLIC_SITE_URL rule

Leave `NEXT_PUBLIC_SITE_URL` **unset** in `.env`, or set it to exactly
`https://networkercrm.ge`. It drives canonicals, sitemap, robots, OG URLs and
JSON-LD. Never pass it as a build arg pointing at another domain (the
Dockerfile and compose file deliberately do not pass it at all).
