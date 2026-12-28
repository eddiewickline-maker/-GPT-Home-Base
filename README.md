# The Study — Home Base for ChatGPT

A standalone, mobile-first launcher and personal organizer with an Eastern Oregon homestead theme. The Open link launches chatgpt.com in a separate browsing context. The Western artwork, locally hosted Cormorant Garamond fonts (SIL OFL; see assets/OFL-Cormorant.txt), and interface assets are cached for offline use. The theme keeps the same browser-storage key and installed-app identity. Served from the root of the dedicated `-GPT-Home-Base` GitHub Pages repository, independent from the Claude Home Base.

- Save normal ChatGPT conversation or project URLs from the browser address bar while signed in. ChatGPT URLs ending in `/project` are recognized automatically, including links with a trailing slash, query, or fragment. Projects have a folder icon; no public shared links or changes to project permissions are needed. Existing saved project URLs are recognized without losing their other details.
- Add resources, notes, tags, favorites, and custom spaces. Search covers all spaces. Reorder by dragging items on desktop or using Move up/down in an item's options on mobile.
- The writing tools include a direct Scriptorium shortcut and a Notebook view of your existing notes. New notes support a small Markdown formatting toolbar (italic, bold, heading, bullets), preview, copy Markdown, and download `.md` for Scriptorium or ChatGPT. Save explicitly; notes are included in the usual backup. Old plain notes remain unchanged unless formatted.
- Data is stored in this browser only (localStorage key `home-base.chatgpt.v1`). The public repository contains no saved personal content. Export/import JSON backups to move between devices. Backups are unencrypted, and clearing site data can remove saved items.
- Open in Android Chrome and use the browser's install/Add to Home screen menu. The app has its own manifest, icon, and scoped service worker for offline organization; actual conversations need connectivity and ChatGPT sign-in.
- This version does not read ChatGPT conversations, connect to the API, or automatically synchronize bookmarks. It leaves the separate Claude Home Base repository untouched.

To test locally: serve the repository with `python -m http.server 8000`, then open `http://localhost:8000/`.

Regression tests: `node --test tests/project-links.test.cjs`.


## Ghost Deck visual release

The Ghost Deck theme uses the approved illustrated triptych, green CRT, amber and teal controls, and a pixel-ghost launcher icon. It retains the same GitHub Pages path, manifest ID, service-worker scope, and home-base.chatgpt.v1 local-storage key. Existing collections are not migrated or replaced by the theme. Spaces appear in a single list below the writing shortcuts on mobile and beside the entries on wider screens.

## Phosphor edition

Green terminal text, real distressed oxblood and blue-steel frame textures and a slowly pulsing LED in the triptych. The LED animation is an 18-second cycle and is disabled for reduced-motion preferences. The app identity and local data schema remain unchanged.

The arcade coin slot in the top-right header links directly to the official ChatGPT Settings → Usage page. It opens in a new tab; no credentials, usage values, or account tokens are collected by Ghost Deck.


### Daily tools console

Ghost Deck includes a local-only CRT daily-tools panel. Configure the three HTTPS artifact addresses through CONFIG. Daily rosary and Field app open their saved links in a separate tab; the purchase tracker opens from its own link. Tap the spendable readout to enter or clear a manually copied USD amount. The display shows when it was entered and does not claim live access to the purchase tracker. These settings and the optional snapshot are stored separately in `ghost-deck.daily-tools.v1` on the current browser and are not included in the bookmark backup. No data is sent to any service by the console itself.


## Sending a private ChatGPT or Claude thread to Recent Connections

Copy the signed-in conversation address from the browser address bar. Ask ChatGPT or Claude to send a message to Dixie with a short title and the private URL alone as its message. The inbox is shared with Claude. Do not include the conversation text, credentials or a public share URL.

For an explicit request to send a thread, use the connected Dixie transmission tool with kind `message`, project `Recent Connections`, the thread title as title and only the verified private HTTPS thread address as message. Ask for the address if unavailable. Never guess it. ChatGPT accepts chatgpt.com/c/ and project /g/…/c/ paths. Claude accepts claude.ai/chat/. Each requires a thread UUID and a matching platform stamp from Dixie. Omit tracking parameters and fragments.

Press PING to unlock the relay. Leave “Keep unlocked on this device” unchecked for session-only access. Recent Connections combines local Android shares and private relay threads by time, with green indicators for ChatGPT and amber for Claude. Saved shortcuts fill empty rows. The deck checks again when it becomes visible and every 30 seconds while visible. Lock hides relay rows without deleting transmissions from Dixie. This does not sync ChatGPT history.


### Optional automatic reconnect

On a trusted browser, check “Keep unlocked on this device” before unlocking. After a successful inbox response, the deck encrypts the relay credential with Web Crypto AES-GCM and stores the ciphertext and a non-exportable CryptoKey in IndexedDB. This is separate from deck backups. The decision credential is never saved by this feature. A temporary outage preserves the saved credential. A rejected key (401) removes it.

Close leaves the relay unlocked. PING → Lock clears the saved credential and locks other open deck tabs in this browser profile. Clearing site storage or changing profiles can require another unlock. Lock is local and does not revoke the key on other devices.

Automatic unlock means anyone using this browser profile can read the inbox. Scripts running on the same origin, including other projects on the same GitHub Pages hostname, can also use the stored key to recover the credential. Use session-only access on shared devices or if you don't trust all apps on this origin.


## Share from Chrome on Android

Install Ghost Deck through Chrome. On the original conversation or page, use Chrome’s menu → Share → Ghost Deck. The POST share target uses the in-scope service worker to hand data to the deck via temporary session storage. It does not require the relay. Use the browser menu instead of creating a public conversation snapshot.

New links are saved to General (or the first space if General was removed). Sharing an existing thread again updates its position and keeps its custom title, notes, favorite status and space. Local saves are part of device backups and remain visible after locking Dixie. They are accessible to this browser profile, not synced to other devices. Private chat links still require the provider login.
