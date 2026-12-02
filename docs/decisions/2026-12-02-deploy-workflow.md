# Deploy with an EAS workflow on each push to main

Date: 2026-12-02

## Decision

`.eas/workflows/deploy.yml` runs on each push to `main`. It has 2 jobs, in this order:

1. `deploy_convex`: a custom job in the `production` EAS environment. It checks out the project, installs the node modules and runs `npx convex deploy`. The command uses `CONVEX_DEPLOY_KEY` from the `production` EAS environment.
2. `deploy_web`: the pre-packaged `deploy` job, with `needs: [deploy_convex]`, `environment: production` and `prod: true`. It exports the web app and the API routes and deploys them to Expo Hosting as production.

## Context

The user wants the Convex functions and then the web app deployed to production on each push to `main`. Before this, deploys ran by hand with the commands in the `AGENTS.md` "Deploying" section. Sources: https://docs.expo.dev/eas/hosting/workflows/ and https://docs.expo.dev/eas/workflows/pre-packaged-jobs/#deploy

## Options considered

- One custom job that runs `npx convex deploy`, `npx expo export --platform web` and `eas deploy --prod` as steps: it repeats what the pre-packaged `deploy` job does.
- `npx convex deploy --cmd 'npx expo export --platform web'`: Convex then sets the Convex URL for the export. The `production` EAS environment already has `EXPO_PUBLIC_CONVEX_URL`, so this is not necessary, and the pre-packaged job could not be used.
- Convex and web in parallel: the web app could go live before the Convex functions that it calls.

## Why this option

The pre-packaged `deploy` job is what the Expo Hosting guide shows. `needs` makes sure the web app deploys only after the Convex deploy succeeds.

## Consequences

- Each push to `main` uses EAS Workflows minutes.
- If `npx convex deploy` fails, the web app does not deploy.
- `CONVEX_DEPLOY_KEY` in the `production` EAS environment must be a production deploy key.
- `eas workflow:validate` checks the file, but a real run on EAS is the only full test.
