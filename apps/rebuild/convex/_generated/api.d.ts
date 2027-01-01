/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as athletes from "../athletes.js";
import type * as auth from "../auth.js";
import type * as brevoEmail from "../brevoEmail.js";
import type * as brevoEmailAction from "../brevoEmailAction.js";
import type * as files from "../files.js";
import type * as http from "../http.js";
import type * as lib_authorization from "../lib/authorization.js";
import type * as lib_holidayState from "../lib/holidayState.js";
import type * as lib_qrUrl from "../lib/qrUrl.js";
import type * as lib_referenceVolume from "../lib/referenceVolume.js";
import type * as lib_schedule from "../lib/schedule.js";
import type * as lib_seasonEvents from "../lib/seasonEvents.js";
import type * as lib_seasonOptions from "../lib/seasonOptions.js";
import type * as lib_trainingPlanning from "../lib/trainingPlanning.js";
import type * as lib_validation from "../lib/validation.js";
import type * as lib_verifyResources from "../lib/verifyResources.js";
import type * as mailTemplate from "../mailTemplate.js";
import type * as organizations from "../organizations.js";
import type * as records from "../records.js";
import type * as schedule from "../schedule.js";
import type * as shortLinks from "../shortLinks.js";
import type * as signatureActions from "../signatureActions.js";
import type * as signatures from "../signatures.js";
import type * as training from "../training.js";
import type * as users from "../users.js";
import type * as workspace from "../workspace.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  athletes: typeof athletes;
  auth: typeof auth;
  brevoEmail: typeof brevoEmail;
  brevoEmailAction: typeof brevoEmailAction;
  files: typeof files;
  http: typeof http;
  "lib/authorization": typeof lib_authorization;
  "lib/holidayState": typeof lib_holidayState;
  "lib/qrUrl": typeof lib_qrUrl;
  "lib/referenceVolume": typeof lib_referenceVolume;
  "lib/schedule": typeof lib_schedule;
  "lib/seasonEvents": typeof lib_seasonEvents;
  "lib/seasonOptions": typeof lib_seasonOptions;
  "lib/trainingPlanning": typeof lib_trainingPlanning;
  "lib/validation": typeof lib_validation;
  "lib/verifyResources": typeof lib_verifyResources;
  mailTemplate: typeof mailTemplate;
  organizations: typeof organizations;
  records: typeof records;
  schedule: typeof schedule;
  shortLinks: typeof shortLinks;
  signatureActions: typeof signatureActions;
  signatures: typeof signatures;
  training: typeof training;
  users: typeof users;
  workspace: typeof workspace;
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
  auth: import("@convex-dev/auth/_generated/component.js").ComponentApi<"auth">;
  authEmail: import("@convex-dev/auth/components/email/_generated/component.js").ComponentApi<"authEmail">;
  authPassword: import("@convex-dev/auth/components/password/_generated/component.js").ComponentApi<"authPassword">;
  resend: import("@convex-dev/resend/_generated/component.js").ComponentApi<"resend">;
};
