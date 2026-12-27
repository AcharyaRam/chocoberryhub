/**
 * The launch switch. Leave it empty until the website has its own address.
 * While empty, search engines are asked to stay away, so a preview can never
 * end up in Google. Fill it in, such as "https://example.com", with no slash
 * at the end, and the Google listing, site map and sharing links all follow.
 */
export const siteUrl: string = "";

export const launched = siteUrl !== "";

/** For links that must be complete, in every setting. */
export const baseUrl = siteUrl || "http://localhost:3000";
