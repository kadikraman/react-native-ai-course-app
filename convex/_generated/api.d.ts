/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as crons from "../crons.js";
import type * as households from "../households.js";
import type * as ideas from "../ideas.js";
import type * as lib_access from "../lib/access.js";
import type * as lib_formats from "../lib/formats.js";
import type * as members from "../members.js";
import type * as rateLimits from "../rateLimits.js";
import type * as shoppingItems from "../shoppingItems.js";
import type * as wheels from "../wheels.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  crons: typeof crons;
  households: typeof households;
  ideas: typeof ideas;
  "lib/access": typeof lib_access;
  "lib/formats": typeof lib_formats;
  members: typeof members;
  rateLimits: typeof rateLimits;
  shoppingItems: typeof shoppingItems;
  wheels: typeof wheels;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  rateLimiter: import("@convex-dev/rate-limiter/_generated/component.js").ComponentApi<"rateLimiter">;
};
