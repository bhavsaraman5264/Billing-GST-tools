/** Site-wide settings that are not translations. */

export const FEEDBACK = {
  endpoint: "https://api.web3forms.com/submit",
  /**
   * Public Web3Forms access key (safe to ship: it only lets people send you email).
   * Get one free at web3forms.com, then set PUBLIC_WEB3FORMS_KEY in .env and in Vercel.
   */
  accessKey: (import.meta.env.PUBLIC_WEB3FORMS_KEY as string | undefined) ?? "",
} as const;
