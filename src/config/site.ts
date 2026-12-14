/** Site-wide settings that are not translations. */

/**
 * Our own server (Cloudflare Worker, D:\app-server, settings apps\gst): its https://….workers.dev address,
 * no trailing slash. Not a secret: it holds no key. Fill it in after the first deploy.
 */
const SERVER_URL = "https://billing-tools.docvue.workers.dev";

export const SERVER = {
  /**
   * Takes the feedback form (`/report`, mailed to support) and the anonymous daily usage count
   * (`/usage`). PUBLIC_SERVER_URL overrides it (tests point it at a mock). Empty: the feedback
   * form shows FB-01 and no count is sent.
   */
  url: ((import.meta.env.PUBLIC_SERVER_URL as string | undefined) || SERVER_URL).replace(
    /\/+$/,
    "",
  ),
} as const;
