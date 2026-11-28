/**
 * Authentication for Vertex AI.
 *
 * Each request resolves its project, location and Google credentials from, in order:
 *   1. the `vertex` entry in Pi's auth.json, which Pi hands to the provider with every request
 *      (`key`: a Google credentials file's contents; `env`: GOOGLE_CLOUD_PROJECT, GOOGLE_CLOUD_LOCATION,
 *      GOOGLE_APPLICATION_CREDENTIALS),
 *   2. the config file (~/.pi/agent/settings/pi-vertex.json),
 *   3. the process environment,
 *   4. for the project only, the `project_id` inside the credentials; for the location, the model's region.
 * With no credentials in 1-3, Google's Application Default Credentials file is used.
 */

import { existsSync } from "fs";
import { join } from "path";
import { homedir } from "os";
import type { GoogleAuth } from "google-auth-library";
import type { AuthConfig } from "./types.js";
import { loadConfig, getConfigPath } from "./config.js";

const DEFAULT_ADC_PATH = join(homedir(), ".config", "gcloud", "application_default_credentials.json");
const SCOPES = ["https://www.googleapis.com/auth/cloud-platform"];

/**
 * What Pi resolved for this request from the provider's auth.json entry: the stored `key`, after Pi ran its
 * `!command` or expanded its `$NAME` references, and the entry's `env`. Without an entry, `apiKey` is the
 * project id (the provider's registered `$GOOGLE_CLOUD_PROJECT` placeholder) and `env` is absent.
 */
export interface RequestAuth {
  apiKey?: string;
  env?: Record<string, string>;
}

/** A request's project and location, and the options that give google-auth-library its credentials. */
export interface VertexAuth extends AuthConfig {
  googleAuthOptions: {
    scopes: string[];
    /** A credentials file's parsed contents, from the auth.json key. */
    credentials?: Record<string, unknown>;
    /** A credentials file's path. Absent with `credentials`, and when the default ADC file is used. */
    keyFilename?: string;
  };
}

/**
 * The Google credentials object a stored key holds, or undefined when the key is not credentials at all
 * (the project-id placeholder, or no key). A key that starts like JSON but is not a credentials object throws.
 */
export function inlineCredentials(apiKey: string | undefined): Record<string, unknown> | undefined {
  const text = apiKey?.trim();
  if (!text?.startsWith("{")) return undefined;
  const problem = (what: string) =>
    new Error(`The vertex key in Pi's auth.json ${what}. It must be the full contents of a Google credentials JSON file.`);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw problem("starts like JSON but does not parse");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw problem("is not a JSON object");
  if (typeof (parsed as Record<string, unknown>).type !== "string") throw problem('has no "type" field');
  return parsed as Record<string, unknown>;
}

/**
 * Resolve project ID from the config file or the process environment.
 * This is what is known when the extension loads; a request may also carry one from auth.json.
 */
export function resolveProjectId(): string | undefined {
  const config = loadConfig();
  return config.googleCloudProject || process.env.GOOGLE_CLOUD_PROJECT || process.env.GCLOUD_PROJECT;
}

/**
 * Resolve everything a request needs to authenticate. `defaultLocation` is the model's region.
 * Throws with the ways to fix it when no project or no credentials can be found.
 */
export function resolveVertexAuth(request: RequestAuth | undefined, defaultLocation: string = "us-central1"): VertexAuth {
  const config = loadConfig();
  const env = request?.env ?? {};
  const credentials = inlineCredentials(request?.apiKey);

  const projectId =
    env.GOOGLE_CLOUD_PROJECT ||
    env.GCLOUD_PROJECT ||
    resolveProjectId() ||
    (typeof credentials?.project_id === "string" ? credentials.project_id : undefined);
  if (!projectId) {
    throw new Error(
      "Vertex AI requires a project ID.\n" +
      '  Pi auth.json: set "env": { "GOOGLE_CLOUD_PROJECT": "..." } on the vertex entry, or use a service account key (it names its project)\n' +
      `  Config file: set "googleCloudProject" in ${getConfigPath()}\n` +
      "  Env var: export GOOGLE_CLOUD_PROJECT=your-project-id"
    );
  }

  const location =
    env.GOOGLE_CLOUD_LOCATION ||
    env.CLOUD_ML_REGION ||
    config.googleCloudLocation ||
    process.env.GOOGLE_CLOUD_LOCATION ||
    process.env.CLOUD_ML_REGION ||
    defaultLocation;

  if (credentials) return { projectId, location, googleAuthOptions: { scopes: SCOPES, credentials } };

  const keyFilename =
    env.GOOGLE_APPLICATION_CREDENTIALS ||
    config.googleApplicationCredentials ||
    process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!existsSync(keyFilename ?? DEFAULT_ADC_PATH)) {
    throw new Error(
      "Vertex AI requires Google credentials" + (keyFilename ? ` (no file at ${keyFilename})` : "") + ".\n" +
      '  Pi auth.json: set the vertex entry\'s "key" to a credentials file\'s contents (a "!command" may print them)\n' +
      `  Config file: set "googleApplicationCredentials" in ${getConfigPath()}\n` +
      "  Or run: gcloud auth application-default login"
    );
  }
  return { projectId, location, googleAuthOptions: { scopes: SCOPES, ...(keyFilename ? { keyFilename } : {}) } };
}

/** google-auth-library's client for a request's credentials. */
export async function googleAuthFor(auth: VertexAuth): Promise<GoogleAuth> {
  const { GoogleAuth } = await import("google-auth-library");
  return new GoogleAuth(auth.googleAuthOptions);
}

/** An access token for HTTP requests made with a request's credentials. */
export async function getAccessToken(auth: VertexAuth): Promise<string> {
  const client = await (await googleAuthFor(auth)).getClient();
  const token = await client.getAccessToken();
  if (!token.token) {
    throw new Error("Failed to get a Google access token for Vertex AI");
  }
  return token.token;
}

/**
 * Build the base URL for Vertex AI endpoints
 */
export function buildBaseUrl(projectId: string, location: string): string {
  // Global endpoint uses aiplatform.googleapis.com without region prefix
  if (location === "global") {
    return `https://aiplatform.googleapis.com/v1/projects/${projectId}/locations/global`;
  }
  return `https://${location}-aiplatform.googleapis.com/v1/projects/${projectId}/locations/${location}`;
}
