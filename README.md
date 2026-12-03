# Digital Solutions website

The front end of [e4digitalsolutions.com](https://e4digitalsolutions.com). It is a Next.js (App Router) app whose content comes from a headless WordPress CMS through WPGraphQL. The coding standards are in [CLAUDE.md](CLAUDE.md) and [.claude/rules/](.claude/rules/).

## Getting started

The package manager is Yarn. Don't use npm, pnpm or bun.

```bash
yarn install
yarn dev
```

Open [http://localhost:3000](http://localhost:3000).

| Task | Command |
|---|---|
| Dev server | `yarn dev` |
| Lint | `yarn lint` |
| Type check | `yarn tsc --noEmit` |
| Regenerate the GraphQL types | `yarn codegen` (see [GraphQL types](#graphql-types)) |
| Standalone production build | `yarn build:standalone` |
| Run the standalone build locally | `node .next/standalone/server.js` |

> **NOTE:** The standalone server listens on port 3000 on all network addresses by default, the same as in the container. Run `yarn build:standalone` first if the code changed: the server runs the last build.

## Environment variables

Server-only secrets go in `.env.local` locally and in `/opt/digital-solutions-website/.env` on the server. Both are kept out of git and out of the Docker image. When a variable is added, list its name (never its value) here, and keep a backup of the values in a password manager: they exist only in those two files.

| Variable | Where | Used by |
|---|---|---|
| `CODEGEN_CMS_USER_NAME` | `.env.local` only | `yarn codegen` |
| `CODEGEN_CMS_APPLICATION_PASSWORD` | `.env.local` only | `yarn codegen` |
| `REVALIDATION_SECRET` | `/opt/digital-solutions-website/.env` on the server, and optionally `.env.local` for local tests | `app/api/revalidate/route.ts` |

The app needs only `REVALIDATION_SECRET`, and only for the refresh webhook. The WPGraphQL endpoint, `https://api.e4digitalsolutions.com/graphql`, is public and is the `SERVER_URL` constant in `app/utils/constants.tsx`.

## GraphQL types

`yarn codegen` reads the CMS's GraphQL schema and generates TypeScript types: the schema types in `types/__generated__/graphql.ts`, and a `*.generated.ts` file next to each query file under `app/`. The generated files are committed. Never edit them by hand: change the query and run `yarn codegen` again, then `yarn tsc --noEmit`.

Public introspection is turned off on the CMS, so Codegen reads the schema as a logged-in WordPress user. Set it up once:

1. In WordPress (`https://api.e4digitalsolutions.com/wp-admin`), create a user with the **Subscriber** role for Codegen only.
2. Logged in as an administrator, open **Users → that user → Application Passwords**, enter a name such as `codegen` and click **Add New Application Password**. Copy the password: WordPress shows it only once.
3. Add these lines to `.env.local` in the project root:
   ```ini
   CODEGEN_CMS_USER_NAME=<cms_user_name>
   CODEGEN_CMS_APPLICATION_PASSWORD="<cms_application_password>"
   ```
   Make sure to replace `<cms_user_name>` with the Subscriber's user name, and `<cms_application_password>` with the Application Password from step 2. Keep the quotes: the password contains spaces.

Then run it in the project root:

```bash
yarn codegen
```

`codegen.ts` loads `.env.local` itself and stops with an error naming the two variables if either is missing. It never prints their values.

> **CAUTION:** The CMS bans an IP address for 24 hours after 3 failed logins, and a request with a wrong Application Password counts as one. If `yarn codegen` fails with `401` or `403`, check the user name and password before running it again.

## Deploying

The app runs in a Docker container on an Ubuntu server, behind an Apache reverse proxy that handles HTTPS. The container listens on `127.0.0.1:3000` only. Images are stored in GitHub Container Registry (GHCR) as `ghcr.io/edwinb24/digital-solutions-website`, tagged with the short commit SHA and `latest`. The package is public, like this repository, so the server pulls it without a login. The image contains only the committed `.next/standalone` folder, never a `.env` file.

The live version is the `prod` branch. Work is merged into `main` through pull requests, and merging into `main` never deploys. A release is a pull request from `main` into `prod`.

### Release a new version

Task pull requests into `main` carry source changes only. A release builds the app **once**, from the latest `main`, so the build always matches the code being released.

Run steps 1 to 4 on your computer, in Git Bash, in the project root.

1. Start a build branch from the latest `main`:
   ```bash
   git checkout main && git pull --ff-only origin main && git checkout -b release/build-<release_date>
   ```
   Make sure to replace `<release_date>` with today's date, for example `2026-11-28`.
2. Build the standalone app:
   ```bash
   yarn build:standalone
   ```
3. Test the build: start `node server.js` from `.next/standalone`, then run `yarn test:e2e` (it reuses the server on port 3000). Stop the server, then delete `.next/standalone/.next/server/route-cache/` if the run created it.
4. Commit **only the `.next/standalone` folder**, push the branch and open a pull request into `main`:
   ```bash
   git add -A .next/standalone
   git commit -m "Standalone build for the <release_date> release"
   git push -u origin release/build-<release_date>
   ```
   Make sure to replace `<release_date>` with the same date as in step 1. `-A` also stages the build files that the new build deleted.

   > **CAUTION:** The image is made from the committed `.next/standalone` folder. Without a new build, the previous build goes to production again.

5. Merge the build pull request into `main`. If another pull request was merged into `main` after step 1, the build is out of date: start again at step 1.
6. Open a release pull request from `main` into `prod`. On GitHub, go to **Pull requests → New pull request**, set **base** to `prod` and **compare** to `main`. Or run:
   ```bash
   gh pr create --base prod --head main --title "Release <release_date>" --body "Release main to prod"
   ```
   Make sure to replace `<release_date>` with today's date, for example `2026-11-28`.
7. Merge it with **Create a merge commit**. Don't squash or rebase it: that rewrites the commits, so `prod` drifts away from `main` and the next release pull request shows old changes again or conflicts.
8. On GitHub, open **Actions → Deploy to production** and wait for the run to finish. It builds the image, pushes it to GHCR and replaces the container on the server. The last line of the "Deploy on the server" step shows `Deployed ghcr.io/edwinb24/digital-solutions-website:<short_sha>`. The tag is the short SHA of the release's merge commit on `prod`.

The workflow runs only when `.next/standalone/**`, `Dockerfile`, `.dockerignore` or `.github/workflows/deploy.yml` change, so a change to only `README.md` doesn't deploy. A release that changes the CMS plugin also starts **Deploy the CMS content model** (see [CMS content model](#cms-content-model)). To run it again without a new commit, use **Run workflow** on the same page and choose `prod`. A run started from any other branch skips the deploy job.

> **NOTE:** The build runs on Windows, but the container runs Linux. Don't add packages with native binaries (such as `sharp`) to the runtime code: the Windows binary would be copied into the Linux image. This is why `next.config.ts` sets `images: {unoptimized: true}`.

### Deploy manually (without GitHub Actions)

Use this only when GitHub Actions isn't available. You build and push the image from your computer, then replace the container on the server yourself.

#### One-time setup on your computer

1. Install [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/).
2. On GitHub, go to profile picture → **Settings → Developer settings → Personal access tokens → Tokens (classic)**, and make a classic token with only the `write:packages` scope. GHCR doesn't accept fine-grained tokens.
3. Start Docker Desktop. In Git Bash, log in to GHCR and paste the token at the `Password:` prompt:
   ```bash
   docker login ghcr.io -u edwinb24
   ```
   You must see `Login Succeeded`. The token expires on the date you chose: make a new one and log in again when it does.

#### Your computer

Run these in Git Bash, in the project root.

1. Start Docker Desktop and wait until it shows **Engine running**.
2. Do steps 1 to 4 of [Release a new version](#release-a-new-version), so that `prod` holds what you deploy. If GitHub Actions comes back later, it deploys the same commit again, which is harmless. Then check out the latest `prod`:
   ```bash
   git checkout prod
   git pull --ff-only origin prod
   ```
   Switch back with `git checkout main` when you're done.
3. Save the short SHA of the `prod` commit:
   ```bash
   sha=$(git rev-parse --short HEAD)
   echo $sha
   ```
   Record the value, because you need it on the server.

   > **NOTE:** Do this after the commit. Otherwise the tag points to the previous commit. A new terminal doesn't have the `sha` variable, so set it again there.

4. Build the image with two tags. Don't forget the `.` at the end:
   ```bash
   docker build --platform linux/amd64 --label org.opencontainers.image.source=https://github.com/edwinb24/digital-solutions-website -t ghcr.io/edwinb24/digital-solutions-website:$sha -t ghcr.io/edwinb24/digital-solutions-website:latest .
   ```
5. Make sure that both tags exist and have the same IMAGE ID:
   ```bash
   docker images ghcr.io/edwinb24/digital-solutions-website
   ```
6. Push both tags:
   ```bash
   docker push ghcr.io/edwinb24/digital-solutions-website:$sha
   docker push ghcr.io/edwinb24/digital-solutions-website:latest
   ```

#### The server

1. Connect to the server with SSH as your own user, not root. Your user is in the `docker` group, so run `docker` without `sudo`.
2. Record the tag that runs now, in case you must roll back:
   ```bash
   docker ps --format '{{.Image}}'
   ```
3. Set the SHA from step 3 on your computer, and pull the image:
   ```bash
   sha=<sha>
   docker pull ghcr.io/edwinb24/digital-solutions-website:$sha
   ```
   Make sure to replace `<sha>` with the short SHA you recorded.
4. Replace the container. The site is down from `docker rm` until `docker run` finishes, usually a few seconds:
   ```bash
   docker rm -f digital-solutions-website
   docker run -d --name digital-solutions-website --restart unless-stopped -p 127.0.0.1:3000:3000 --env-file /opt/digital-solutions-website/.env ghcr.io/edwinb24/digital-solutions-website:$sha
   ```
5. Delete images that no container uses and that have no tag:
   ```bash
   docker image prune -f
   ```
6. Do the steps in [Verify production](#verify-production).

> **WARNING:** Don't run `docker` with `sudo`. You don't need it, and the commands are meant to run as your own user. Always keep `127.0.0.1:` in the `-p` option. Without it, port 3000 is open to the internet and visitors can bypass Apache and HTTPS.

### Roll back to an earlier version

Use this when the live version doesn't work. There are two ways.

#### Option A: re-run an earlier deploy in GitHub Actions

1. On GitHub, open **Actions → Deploy to production**.
2. Open the run of the last commit that worked, and click **Re-run all jobs**. The workflow packages that commit's `.next/standalone` again and deploys it with its own SHA tag. It also moves the `latest` tag back to that commit.
3. Do the steps in [Verify production](#verify-production).

> **CAUTION:** After a re-run, `prod` still points to the bad commit, and the next release deploys from `prod` again. Fix the problem first, or revert the bad commit on a task branch (`git revert <bad_sha>`) and release the fix through `main` into `prod`. Replace `<bad_sha>` with the SHA of the commit that broke production.

#### Option B: on the server

Use this if GitHub Actions isn't available. Nothing is rebuilt: GHCR keeps every image.

1. Find the short SHA of the last version that worked. Use the tag you recorded in step 2 of the server part of [Deploy manually](#deploy-manually-without-github-actions), `git log --oneline origin/prod`, or the package page at <https://github.com/edwinb24?tab=packages> → **digital-solutions-website**.
2. Connect to the server with SSH as your own user, not root.
3. Start the version that worked:
   ```bash
   sha=<last_good_sha>
   docker pull ghcr.io/edwinb24/digital-solutions-website:$sha
   docker rm -f digital-solutions-website
   docker run -d --name digital-solutions-website --restart unless-stopped -p 127.0.0.1:3000:3000 --env-file /opt/digital-solutions-website/.env ghcr.io/edwinb24/digital-solutions-website:$sha
   ```
   Make sure to replace `<last_good_sha>` with the short SHA from step 1.
4. Do the steps in [Verify production](#verify-production).

> **CAUTION:** A rollback on the server changes only the server. `prod` and the `latest` tag still point to the bad commit. Fix the problem, or revert the bad commit on a task branch (`git revert <bad_sha>`) and release the fix through `main` into `prod`, before the next release. Replace `<bad_sha>` with the SHA of the commit that broke production.

### Verify production

On the server, as your own user:

1. Make sure that the container shows `Up` with the SHA you expect:
   ```bash
   docker ps --format '{{.Names}} {{.Image}} {{.Status}}'
   ```
2. Make sure that the app returns `200`:
   ```bash
   curl -I http://127.0.0.1:3000
   ```
3. Make sure that the logs show `Ready` and no errors:
   ```bash
   docker logs digital-solutions-website
   ```
   A new container's log is short, so check it right after the deploy.

   > **NOTE:** Lines like `Error: The Server Reference ID did not match the expected format` come from internet scanners that send fake server-action requests. Next.js rejects them. They don't mean the deploy failed.
4. Open <https://e4digitalsolutions.com> in a browser.

### Common errors

| Where | Error | Fix |
|---|---|---|
| GitHub Actions | `.next/standalone/server.js is missing` or `.next/standalone/.next/static is missing` | The standalone build isn't committed. Run `yarn build:standalone`, then `git add -A .next/standalone`, commit and push |
| GitHub Actions | `The SSH_HOST repository secret is missing or empty` (or `SSH_USER`), or `usage: ssh ...` | A repository secret is missing or empty. Set it in **Settings → Secrets and variables → Actions → Repository secrets**, then use **Run workflow** |
| Your computer | `failed to connect to the docker API` | Start Docker Desktop and wait for **Engine running** |
| Your computer | `bash: =: command not found` | You used PowerShell syntax in Git Bash. Use `sha=$(git rev-parse --short HEAD)` |
| Your computer | `tag does not exist` on `docker push` | The build didn't make that tag. Check `echo $sha`, then run `docker build` again |
| Your computer | `denied` or `unauthorized` on `docker push` | Your `write:packages` token has expired or isn't logged in. Make a new one and run `docker login ghcr.io -u edwinb24` again |
| The server | `denied` or `unauthorized` on `docker pull` | The package is public, so no login is needed. An old login may be getting in the way: run `docker logout ghcr.io` and pull again. If it still fails, check that the package page still shows **Public** |
| The server | `syntax error near unexpected token 'newline'` | You typed a placeholder such as `<sha>`. Use the real value |
| The server | `.env: permission denied` | Your user can't read `/opt/digital-solutions-website/.env`. Don't run `docker` with `sudo`. Check the file with `ls -l`: it must belong to the `docker` group with mode `640`, and your user must be in that group |
| The server | `container name "/digital-solutions-website" is already in use` | Run `docker rm -f digital-solutions-website`, then `docker run` again |

### Maintenance

- **GHCR tokens:** the server needs none while the package is public. Only your computer's `write:packages` token, used for manual deploys, expires. If the package is ever made private, the deploy user on the server must log in to GHCR with a `read:packages` token, and deploys fail when that token expires.
- **Docker updates:** Docker comes from Docker's own apt repository, which automatic security updates don't cover. Update it now and then with `sudo apt-get update && sudo apt-get install --only-upgrade docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin`. The container restarts by itself afterwards.
- **Container logs** are capped at 30 MB per container (Docker's `json-file` driver, 3 files of 10 MB).
- **Old images:** `docker image prune -f` removes only untagged images, so every release leaves its SHA-tagged image on the server. Now and then, list them with `docker images ghcr.io/edwinb24/digital-solutions-website` and remove old ones with `docker rmi ghcr.io/edwinb24/digital-solutions-website:<old_sha>`. Keep the current one and the one before it for a quick rollback. Replace `<old_sha>` with the tag of an image you no longer need.

## CMS content model

The CMS's post types and ACF field groups are code: the WordPress plugin in [`cms/e4-content-model/`](cms/e4-content-model/e4-content-model.php). The rules for changing it are in [database-rules.md](.claude/rules/database/database-rules.md), section 6. Post types and field groups are never changed in WordPress admin. Only content is entered there.

### How a change reaches the CMS

1. A task pull request changes the plugin and [`cms/check-content-model.graphql`](cms/check-content-model.graphql), and is merged into `main` like any other change.
2. A release (the pull request from `main` into `prod`) carries it to `prod`.
3. GitHub Actions runs **Deploy the CMS content model** (`.github/workflows/deploy-cms.yml`). It runs only when the plugin, the check query or the workflow changes, and separately from **Deploy to production**. It:
   - checks the plugin with `php -l` and stops if the plugin folder has a subfolder
   - checks that the server folder belongs to the deploy user, with the group `www-data` and mode `2750`
   - saves the current plugin in the deploy user's home folder (`~/e4-content-model-previous`)
   - copies the plugin with `rsync`, then checks that every file has the group `www-data` and mode `640`
   - runs the check query against the live CMS

   If the copy or a check fails, it puts the saved plugin back and the run fails.
4. Run `yarn codegen` and commit the regenerated types.

The change is live as soon as the run finishes. The plugin stays active, so no WordPress admin step is needed. The workflow uses the same repository secrets as **Deploy to production** (`SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`, `SSH_KNOWN_HOSTS` and the optional `SSH_PORT`), so it needs no new secret.

### One-time setup

**Phase 1: Before the first release with the plugin**

- **1.1** You, on the E4 server as your own user, create the plugin folder. It belongs to the deploy user, and WordPress (`www-data`) can read it but can't change it.

   **Run in the E4 server's shell, as your own user.**

   ```bash
   sudo install -d -o <deploy_user> -g www-data -m 2750 /var/www/api.e4digitalsolutions/wp-content/plugins/e4-content-model
   ls -ld /var/www/api.e4digitalsolutions/wp-content/plugins/e4-content-model
   ```

   Make sure to replace `<deploy_user>` with the deploy user's name, the value of the `SSH_USER` repository secret. The `ls` line must start with `drwxr-s---` and show that user and `www-data`.

**Phase 2: Release and activate**

- **2.1** You, on GitHub, merge the release pull request from `main` into `prod`.
- **2.2** You or Claude, on GitHub, open **Actions → Deploy the CMS content model** and check that the run passes. On this first run the plugin isn't active yet, so the check query still tests the imported definitions. Step 2.4 is the real test of the plugin.
- **2.3** You, in WordPress admin → **Plugins**, activate **E4 Content Model**. WordPress allows it only while ACF, WPGraphQL and WPGraphQL for ACF are active.
- **2.4** Claude, on the developer's PC, runs the check query and `yarn codegen`. The description of `serviceOrder` must read "Ascending sort position of the service, from 1". Only the plugin has that text, so it shows that the plugin's definitions are live.

**Phase 3: Remove the imported definitions**

The post types and field groups that were imported in WordPress have the same names and keys as the plugin's. Remove them, so that each one is defined only once.

- **3.1** You, on the E4 server as your own user, take a database backup.

   **Run in the E4 server's shell, as your own user.**

   ```bash
   sudo -u www-data wp --path=/var/www/api.e4digitalsolutions db export /tmp/<backup_file_name>.sql
   ```

   Make sure to replace `<backup_file_name>` with a dated name, such as `pre-content-model-plugin-2026-12-01`. Move the file out of `/tmp` afterwards.
- **3.2** You, in WordPress admin → **ACF → Post Types**, move **Services** and **Approach Steps** to the trash, then delete them permanently from the trash view.
- **3.3** You, in WordPress admin → **ACF → Field Groups**, do the same for **Home Page Fields**, **Service Fields** and **Approach Step Fields**.
- **3.4** Claude, on the developer's PC, runs the check query again. It must pass. The posts and saved values stay, because they are linked to the post type slugs, field keys and field names, which the plugin keeps.

### Refresh on content changes

The plugin calls the site's webhook, `https://e4digitalsolutions.com/api/revalidate`, after a `page`, `service` or `approach_step` is saved, trashed, restored or deleted. The route handler `app/api/revalidate/route.ts` checks the secret header `x-revalidation-secret` and marks the cached home page content as stale. The next visits get fresh content. Without the webhook, the hourly `cacheLife` still refreshes the page.

The plugin sends nothing while `E4_REVALIDATION_SECRET` is missing from `wp-config.php`. The route returns 401 while `REVALIDATION_SECRET` is missing from the server.

**One-time setup**

- **1.1** You, on your PC, generate one secret.

   ```bash
   openssl rand -hex 32
   ```

   Keep the output in your password manager. Steps 1.2 and 1.3 use it as `<revalidation_secret>`.
- **1.2** You, on the E4 server as your own user, add the secret to the server environment file. Use an editor, so the secret doesn't go into the shell history.

   **Run in the E4 server's shell, as your own user.**

   ```bash
   nano /opt/digital-solutions-website/.env
   ```

   Add this line at the end of the file, then save with Ctrl+O and close with Ctrl+X:

   ```ini
   REVALIDATION_SECRET=<revalidation_secret>
   ```

   Make sure to replace `<revalidation_secret>` with the secret from step 1.1.
- **1.3** You, on the E4 server as your own user, add the same secret to `wp-config.php`, above the line `/* That's all, stop editing! Happy publishing. */`:

   ```php
   define( 'E4_REVALIDATION_SECRET', '<revalidation_secret>' );
   ```

   Make sure to replace `<revalidation_secret>` with the secret from step 1.1. This is a server edit that you do, because Claude never reads or changes `wp-config.php`.
- **1.4** You, on the E4 server, make the container read the new value. It does this when the next deploy recreates it. To do it sooner, recreate the container with the `docker run` command from [Deploy manually](#deploy-manually-without-github-actions).
- **1.5** You, in WordPress admin, edit a service and save it. Reload the live home page after a few seconds. The change must show.

### Roll back the plugin

- **A failed deploy** restores the previous plugin by itself.
- **A deploy that passed but is wrong:** revert the commit on a task branch (`git revert <bad_sha>`) and release the fix. To go back faster, open the run of the last good commit in **Actions → Deploy the CMS content model** and click **Re-run all jobs**: it copies that commit's plugin again. Replace `<bad_sha>` with the SHA of the commit that broke the CMS.
- **The CMS shows a critical error:** deactivate **E4 Content Model** in WordPress admin → **Plugins** (WordPress offers a recovery-mode link for this). The post types and fields leave the schema until the plugin is active again. The saved content stays.

### Common errors

| Error in the run | Fix |
|---|---|
| `... e4-content-model is missing. Do the one-time setup ...` | Do step 1.1 of [One-time setup](#one-time-setup) |
| `... It must belong to the deploy user, with the group www-data and mode 2750` | On the server, as your own user: `sudo chown <deploy_user>:www-data <plugin_folder> && sudo chmod 2750 <plugin_folder>`. Replace `<deploy_user>` as in step 1.1, and `<plugin_folder>` with the folder from step 1.1 |
| `... may hold only files, no subfolders or links` | Move the code from the subfolder into `e4-content-model.php` |
| `These plugin files aren't plain files with the group www-data and mode 640: ...` | `rsync` keeps the mode of a file that already exists, so a wrong mode stays until someone fixes it. On the server, as your own user: `sudo chgrp www-data <plugin_file> && sudo chmod 640 <plugin_file>`. Replace `<plugin_file>` with each path from the error. Then use **Re-run all jobs** |
| `The check query failed: ...` | The new plugin broke a field group or a post type. The run restored the previous plugin. Fix the plugin, or the check query if the change was intended |
| `Permission denied (publickey)` or `Host key verification failed` | A repository secret is wrong. See [Common errors](#common-errors) of the site deploy |
