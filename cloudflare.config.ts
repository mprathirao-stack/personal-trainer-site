// The live site on Cloudflare: an assets-only Worker serving the static files in dist/.
// Deploy: `bun run deploy` (builds, then `cf deploy dist`). No server code runs.
export default {
	worker: {
		name: "personal-trainer-site",
		compatibilityDate: "2026-07-11",
		// Unknown addresses get dist/404.html with a 404 status (the default is an empty 404).
		assets: { notFoundHandling: "404-page" },
		// A Custom Domain on the mprathi.com zone; Cloudflare adds the DNS record.
		domains: ["trainer.mprathi.com"],
	},
};
