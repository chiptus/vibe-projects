# One sync token for every app on the site

Apps that sync through `@vibe/sync` share one token per browser (`vibe-sync-token` in `localStorage`), starting with yayog-tracker and trilled-r-trainer. We rejected a token per app because each one is an unrecoverable secret the person must keep safe. The server still stores each app's data separately under `sha256(token)/<app>`.

The consequence is that setting, changing or turning off the token in one app does the same for the others in that browser.
