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

> **NOTE:** The standalone server listens on port 3000 on all network addresses by default, the same as in the container. The server runs the last build, which only a release makes. To see code changes, use `yarn dev`.

## Environment variables

Server-only secrets go in `.env.local` locally and in `/opt/digital-solutions-website/.env` on the server. Both are kept out of git and out of the Docker image. When a variable is added, list its name (never its value) here, and keep a backup of the values in a password manager: they exist only in those two files.

No variable is required, for the app or for `yarn codegen`.

| Variable | Required | Purpose |
|---|---|---|
| `GRAPHQL_URL` | No | WPGraphQL endpoint of the CMS. The default is `https://api.e4digitalsolutions.com/graphql`, which is public. |

The app reads it in the `SERVER_URL` constant in `app/utils/constants.tsx`. `yarn codegen` reads it from the shell only, not from `.env.local`.

## GraphQL types

`yarn codegen` reads the CMS's GraphQL schema and generates TypeScript types: the schema types in `types/__generated__/graphql.ts`, and a `*.generated.ts` file next to each query file under `app/`. The generated files are committed. Never edit them by hand: change the query and run `yarn codegen` again, then `yarn tsc --noEmit`.

Public introspection is on in the CMS, so Codegen reads the schema without a login: it needs no WordPress account and no `.env.local`. The setting is **GraphQL → Settings → WPGraphQL General Settings → Let logged-out visitors read the schema (introspection)** in WordPress (`https://api.e4digitalsolutions.com/wp-admin`). If it is turned off, `yarn codegen` fails.

Run it in the project root:

```bash
yarn codegen
```

## Content edits

An edit in WordPress shows on the site **after about a minute, plus one visit**. It needs no release and no other step.

**About page:** the first list in the page text shows as the line of values at the top of the page, and the heading directly above it is the name of that list for screen readers. Each item starts with a bold title. `ABOUT_VALUE_LABELS` in `app/utils/constants.tsx` holds the code label of each title, such as `Security.tsx` for "Security first". An item with a new title shows that title without a code label, so add a label there when a value gets another title.

The server saves each page and refreshes it from the CMS at most every 60 seconds:

1. For 60 seconds, every visit gets the saved page.
2. The first visit after that still gets the saved page, and the server fetches the new content in the background.
3. The next visit shows the edit.

To check an edit, wait a minute, open the page, then reload it after a few seconds.

- **WordPress is down:** visitors keep the last good page, and the server tries again on later visits.
- **Right after a release:** the first visit can show the content from the time of the build. The refresh then works as above.

The time is `revalidate` in `app/layout.tsx`. The rules for it are in [backend-rules.md](.claude/rules/backend/backend-rules.md), section 4.

## Home page chessboard

The chessboard behind the home page banner is half an unfinished line drawing and half a finished wooden board. The wood is a 3D scene that was rendered in Blender. The board turns up to 30 degrees to each side when the mouse moves left or right, and the border between the drawing and the wood moves too: the board is all wood when the mouse is at the left edge, and all drawing when it is at the right edge. Moving the mouse up or down and scrolling do nothing.

| Files in `public/chess-board/` | Number | Size | What they hold |
|---|---|---|---|
| `color/view-01.avif` to `view-31.avif` | 31 | 3456 × 1152 | The board in color, one view for every 2 degrees. View 1 is for the mouse at the right edge, view 31 for the left edge |
| `shapes.bin` | 1 | 573 KB | Light 3D shapes of the pieces, the board and the table, in the same places as in the pictures, the lines of the drawing, and how early each corner and line becomes wood. `readBoardShapes` in `app/utils/chessBoardHandler.ts` reads it |
| `desktop.avif` | 1 | 3456 × 1152 | The still board for screens above 850px: the drawing and the wood as they look with the mouse in the middle |
| `mobile.avif` | 1 | 1080 × 1350 | The still board for screens up to 850px |

- **Still picture first:** the page shows `desktop.avif` until the shapes and the middle view (`view-16.avif`) are ready. `SharedChessScene.tsx` preloads these two files, so the board can move a fraction of a second after the page's code starts. Visitors with a touch screen, a screen up to 850px, reduced motion or a browser without WebGL 2 see only a still picture. Their browser doesn't download the views and the shapes, which are 6 MB in total.
- **Other views while the board moves:** the other 30 views load in the background, first those on the side of the mouse, `CHESS_BOARD_PICTURES_AT_ONCE` at a time. While the board moves, a picture goes to the graphics card in four strips (`stripCount`), one for each screen refresh, so the movement stays smooth. The board turns toward a place at most `CHESS_BOARD_LEADING_VIEWS` views beyond the loaded ones. If a picture fails to load, the board turns only as far as the loaded views.
- **Movement:** `SharedChessSceneCanvas.tsx` follows the mouse with GSAP. `CHESS_BOARD_MOVEMENT` in `app/utils/constants.tsx` holds the times in seconds: longer times make the board slower and softer.
- **Graphics failures:** when the browser loses the graphics card, the still picture shows again and the movement starts again. After `CHESS_BOARD_RESTART_LIMIT` new starts, the still picture stays.
- **Views between the pictures:** for every screen refresh, the graphics card draws the shapes at the exact angle and covers them with the two nearest pictures, so the outlines are sharp at every angle. The color of a place that both pictures hide comes from another loaded view, or from the same surface beside it when no loaded view shows the place. `app/utils/boardGraphicsHandler.ts` prepares the graphics card, and the shaders are in `app/utils/constants.tsx`.
- **Drawing and wood:** `findBoardBorder` in `app/utils/chessBoardHandler.ts` finds the border for a mouse position, and `CHESS_BOARD_BORDER_REACH` says how far it moves. For every screen refresh, the graphics card draws the wood first, then the dark shapes of the drawing, then its lines. A corner or a line that the border passes glows, and then becomes wood.
- **Code notes:** `CHESS_BOARD_NOTES` holds the notes beside four pieces: the place, the text of the draft and the finished text. `SharedChessSceneNotes.tsx` shows them. A note changes its text when its whole piece is wood: `finishedBorder` is the place of the border at that moment, so it changes when the piece moves or gets other shapes. The line of a note gets shorter when the piece comes near the edge of the window, and a note without any room hides. On a very wide window, a note stays inside the banner when its piece reaches the upper or lower edge. The note after one with `hasReplacement` shows only when that one has no room: this is how the rook's note changes sides.
- **Color filter:** the layer on top of the picture is `.homeBannerBackdrop` in `HomeBanner.module.css`. It also keeps the text readable, so check the text contrast after a change.
- **New pictures:** keep the same file names, and make `shapes.bin`, `desktop.avif` and `mobile.avif` again from the same scene, because they must match the pictures. A change to the drawing code also needs a new `desktop.avif` and `mobile.avif`. If the number or the size of the views changes, update the `CHESS_BOARD_` constants and `CHESS_BOARD_SCENE`. Its `camera` describes the Blender camera, so it changes with that camera. The Blender scene is not in this repository.
- **Chess pieces on other pages:** the top of the services, approach and insight pages shows one piece with the same effect: a rook, a knight and a bishop, seen from the side and from close by. `SharedPageHero` gets the piece as `chessScene`, from `ROOK_SCENE`, `KNIGHT_SCENE` or `BISHOP_SCENE` in `app/utils/constants.tsx`. Each folder in `public/chess-pieces/` holds 31 views of 768 × 1200 with a see-through background, `shapes.bin` and the still picture `still.avif`: 1 to 2 MB for each piece. These scenes have no board and no table. `ROOK_NOTES`, `KNIGHT_NOTES` and `BISHOP_NOTES` hold three or four notes about the topics of each page. The notes stand in one column on the right of the piece, and the lowest one finishes first, because the wood starts at the foot. They stay in place while the piece turns: only their lines follow its outline. `CHESS_PIECE_NOTE_LIMITS` says how far from the middle of the piece the column stands. A page without room for the column (narrower than about 1250px, without the scrollbar) hides the notes. `.pageHeroScenePiece` in `SharedPageHero.module.css` sets the size of the piece. Screens up to 850px show no piece and download nothing.

## Deploying

The app runs in a Docker container on an Ubuntu server, behind an Apache reverse proxy that handles HTTPS. The container listens on `127.0.0.1:3000` only. Images are stored in GitHub Container Registry (GHCR) as `ghcr.io/edwinb24/digital-solutions-website`, tagged with the short commit SHA and `latest`. The package is public, like this repository, so the server pulls it without a login. The image contains only the committed `.next/standalone` folder, never a `.env` file.

The live version is the `prod` branch. Work is merged into `main` through pull requests, and merging into `main` never deploys. A release is a pull request from a release branch (`main` plus a new build) into `prod`.

### Release a new version

Task pull requests into `main` carry source changes only. A release builds the app **once**, from the latest `main`, so the build always matches the code being released.

Run steps 1 to 5 on your computer, in Git Bash, in the project root.

1. Start a release branch from the latest `main`, and merge `prod` into it so that the release pull request has no conflict:
   ```bash
   git fetch origin && git checkout -b release/<release_date> --no-track origin/main && git merge --no-edit origin/prod
   git diff --quiet origin/main HEAD -- ':/' ':(top,exclude).next/standalone' && echo CLEAN
   ```
   Make sure to replace `<release_date>` with today's date, for example `2026-12-03`. The last command must print `CLEAN`. If it doesn't, or the merge has a conflict, `prod` has a change that `main` doesn't have: put that change into `main` with a task pull request first, then start again.
2. Build the standalone app:
   ```bash
   yarn build:standalone
   ```
3. Test the build: start `node server.js` from `.next/standalone`, then run `yarn test:e2e` (it reuses the server on port 3000). Stop the server, then delete `.next/standalone/.next/server/route-cache/` if the run created it.
4. Commit **only the `.next/standalone` folder** and push the branch:
   ```bash
   git add -A .next/standalone
   git commit -m "Standalone build for the <release_date> release"
   git push -u origin release/<release_date>
   ```
   Make sure to replace `<release_date>` with the same date as in step 1. `-A` also stages the build files that the new build deleted. The build goes into `prod` only, so `main` keeps an older `.next/standalone`.

   > **CAUTION:** The deploy uses the committed `.next/standalone` folder as it is. Without a new build, the old build goes to production again.

5. Open the release pull request from the release branch into `prod`:
   ```bash
   gh pr create --base prod --head release/<release_date> --title "Release <release_date>" --body "Release main to prod"
   ```
   Make sure to replace `<release_date>` with the same date as in step 1. On GitHub, the comparison `main...release/<release_date>` must show only `.next/standalone`.
6. Merge it with **Create a merge commit**. Don't squash or rebase it: that rewrites the commits, so `prod` drifts away from `main` and the next release pull request shows old changes again or conflicts.
7. On GitHub, open **Actions → Deploy to production** and wait for the run to finish. It builds the image, pushes it to GHCR and replaces the container on the server. The last line of the "Deploy on the server" step shows `Deployed ghcr.io/edwinb24/digital-solutions-website:<short_sha>`. The tag is the short SHA of the release's merge commit on `prod`.

The workflow runs only when `.next/standalone/**`, `Dockerfile`, `.dockerignore` or `.github/workflows/deploy.yml` change, so a change to only `README.md` doesn't deploy. A release that changes the CMS plugin code also starts **Deploy the CMS content model** (see [CMS content model](#cms-content-model)). To run it again without a new commit, use **Run workflow** on the same page and choose `prod`. A run started from any other branch skips the deploy job.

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
2. Do steps 1 to 6 of [Release a new version](#release-a-new-version), so that `prod` holds what you deploy. If GitHub Actions comes back later, it deploys the same commit again, which is harmless. Then check out the latest `prod`:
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
| GitHub Actions | `.next/standalone/server.js is missing` or `.next/standalone/.next/static is missing` | The release has no complete standalone build. Make a new release, with its one build on the release branch ([Release a new version](#release-a-new-version)) |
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

The CMS's post types and ACF field groups are ACF JSON files in `cms/acf-json/` (user decision, 2026-12-25). The WordPress plugin in [`cms/e4-content-model/`](cms/e4-content-model/e4-content-model.php) gives them to ACF. They reach the CMS only with a release. The approval and the checks after the release are in [database-rules.md](.claude/rules/database/database-rules.md), sections 1 and 6.

### How a plugin or ACF JSON change reaches the CMS

1. A task pull request changes the plugin or `cms/acf-json/` and is merged into `main` like any other change.
2. A release (the release pull request into `prod`) carries it to `prod`.
3. GitHub Actions runs **Deploy the CMS content model** (`.github/workflows/deploy-cms.yml`). It runs only when the plugin, the ACF JSON, the check query or the workflow changes, and separately from **Deploy to production**. It:
   - puts the ACF JSON files next to the plugin and stops if one is not valid JSON
   - checks the plugin with `php -l` and stops if the plugin folder has a subfolder
   - checks with [`cms/check-plugin-hooks.php`](cms/check-plugin-hooks.php) that every hook calls a function that exists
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

- **2.1** You, on GitHub, merge the release pull request into `prod`.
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
| `The hook '...' calls ..., which does not exist` | The run stopped before it copied anything. Correct the callback name in `e4-content-model.php` |
| `jq: parse error: ...` | A file in `cms/acf-json/` is not valid JSON. The run stopped before it copied anything. Correct the file |
| `The check query failed: ...` | The new plugin or a file in `cms/acf-json/` broke a field group or a post type. The run restored the previous plugin. Fix that file, or the check query if the change was intended |
| `Permission denied (publickey)` or `Host key verification failed` | A repository secret is wrong. See [Common errors](#common-errors) of the site deploy |
