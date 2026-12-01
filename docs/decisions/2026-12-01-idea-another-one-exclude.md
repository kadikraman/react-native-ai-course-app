# Give me another one sends the current idea ID

Date: 2026-12-01
Plan: [002 Idea jar](../plans/002-idea-jar.md)

## Decision

Each idea has a stable ID. "Give me another one" calls `/api/ideas` with `exclude=<id of the idea on screen>`, and the route picks at random from the other ideas for that topic. The server keeps no state. If no other idea exists, the route returns the excluded one.

## Context

The user asked that "Give me another one" gets a different idea for the same topic.

## Options considered

- The server remembers which ideas each person saw: the route runs on a stateless runtime (Cloudflare Workers on EAS Hosting), so this needs a database for a small gain.
- A shuffled cycle with no repeat until every idea was shown: the user asked only for a different idea, and the app would need to store the cycle.
- A random pick with no exclude: the same idea can come back two times in a row.

## Why this option

- It meets the request with one query parameter and no storage.
- The route stays stateless, so it works the same on the dev server and on EAS Hosting.
