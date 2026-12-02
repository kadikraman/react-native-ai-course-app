# Issue to PR and label-started Agentic CI

Date: 2026-12-02

## Decision

The project has two agentic workflows from the Expo guides:

- **Issue to PR** (`.eas/workflows/issue-to-pr.yml`): when a person adds the `agent` label to an issue, the GitHub Action `.github/workflows/agent-label.yml` starts the workflow. A coding agent changes the code, pushes the branch `agent/issue-<number>` and opens a PR.
- **Agentic CI** (`.eas/workflows/agentic-ci-ios.yml` and `agentic-ci-android.yml`): a coding agent tests a PR on a remote iOS Simulator or Android Emulator and posts a verdict on the PR. Each workflow starts only when a person adds its label to the PR: `agentic-ci-ios` or `agentic-ci-android`.

Choices:

- Agent: Claude Code (`.eas/agents/run-agent.sh`), with the `CLAUDE_CODE_OAUTH_TOKEN` or `ANTHROPIC_API_KEY` variable.
- Device controller: agent-device (`.eas/agents/start-session.sh`).
- Build profile: a new `agent` profile in `eas.json`, with `ios.simulator: true` and `android.buildType: apk`. It uses the `preview` environment, `APP_VARIANT=preview` and the `preview` channel.
- Environment: the jobs use `preview`, with the secrets that it has now.

The files are the same as in the guides, except the trigger and the build profile of the Agentic CI workflows, and `.eas/agents/app-facts.md`.

## Context

The user wants an agent to build what an issue asks for, and a test of the agent's PR on both platforms. Sources: https://docs.expo.dev/agentic-workflows/issue-to-pr/, https://docs.expo.dev/agentic-workflows/agentic-ci/ and https://docs.expo.dev/agentic-workflows/setup/

## Options considered

- Agentic CI on each PR to `main`, as the guide shows: the user wants to start each platform with a label, to control the cost of builds, sessions and model tokens.
- Issue to PR without Agentic CI: the user wants the test.
- `ios.simulator: true` in the `preview` profile, as the guide shows: it stops the preview builds for physical devices that `build-preview-ios.yml` makes. The guide gives a separate profile for this case.
- Codex, Cursor or Grok as the agent: the Claude Code runner limits the tools for each mode.
- Argent as the controller: agent-device is also the tool in `AGENTS.md` for local checks.
- Remove the secrets from `preview`, or a custom `agent` environment: the user chose to keep the secrets in `preview` and accept the risk.

## Why this option

The user chose the agent, the controller, the platforms, the label triggers and the environment. The `agent` profile follows the guide's advice for a `preview` profile that makes device builds.

## Consequences

- **Risk:** the agent reads text from issues and PRs. It can read every variable of the `preview` environment, including `CONVEX_DEPLOY_KEY`, `CONVEX_DEPLOYMENT`, `IDEAS_RATE_LIMIT_SECRET`, `MY_TEST_KEY`, `GITHUB_TOKEN` and `EXPO_TOKEN_SIMULATOR`. The jobs remove `EXPO_TOKEN`, `EXPO_TOKEN_SIMULATOR` and `GITHUB_TOKEN` from the environment of the agent, and the Claude Code runner allows only a short list of tools. Code on a PR branch runs in the Agentic CI `check` job and can read all of these variables. Only people who can add labels can start the agent.
- The agent's tests add real data to the preview Convex deployment.
- To test a PR again after a new commit, remove the label and add it again.
- The Android `agent` builds need an Android keystore for the `agent` profile.
- `.eas/agents/app-facts.md` tells the agent how to pass the first-open name screen. Add facts there when a verdict is wrong because the agent did not know the app.
