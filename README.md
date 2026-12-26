# Home Base for ChatGPT

A standalone, mobile-first launcher and personal organizer. Served from the root of the dedicated `-GPT-Home-Base` GitHub Pages repository, independent from the Claude Home Base.

- Add normal ChatGPT conversation URLs (copy the address of a conversation while signed in); there is no need to create public shared links.
- Add resources, notes, tags, favorites, and custom spaces. Search covers all spaces. Reorder by dragging items on desktop or using Move up/down in an item's options on mobile.
- Data is stored in this browser only (localStorage key `home-base.chatgpt.v1`). The public repository contains no saved personal content. Export/import JSON backups to move between devices. Backups are unencrypted, and clearing site data can remove saved items.
- Open in Android Chrome and use the browser's install/Add to Home screen menu. The app has its own manifest, icon, and scoped service worker for offline organization; actual conversations need connectivity and ChatGPT sign-in.
- This version does not read ChatGPT conversations, connect to the API, or automatically synchronize bookmarks. It leaves the separate Claude Home Base repository untouched.

To test locally: serve the repository with `python -m http.server 8000`, then open `http://localhost:8000/`.
