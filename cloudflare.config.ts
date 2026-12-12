// The live site on Cloudflare: an assets-only Worker serving the static files in dist/.
// Deploy: `bun run deploy` (builds, then `cf deploy dist`). No server code runs.
export default {
	worker: {
		name: "personal-trainer-site",
		compatibilityDate: "2026-07-11",
		// A Custom Domain on the mprathi.com zone; Cloudflare adds the DNS record.
		domains: ["trainer.mprathi.com"],
	},
};
