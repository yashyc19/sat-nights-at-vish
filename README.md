# Sat Nights at Vish — invite site

Static site (HTML + CSS + JS, no build step). Light/dark mode, phone + desktop.

## Run it locally

Any static server works. From this folder:

```bash
npx serve .            # then open the URL it prints (usually http://localhost:3000)
# or
npx http-server -p 8000
```

(Or in VS Code: install "Live Server" → right-click `index.html` → *Open with Live Server*.
Opening `index.html` by double-click also works for looking around, but use a server
when testing RSVP, since browsers treat `file://` pages differently.)

Handy URL flags: `?theme=dark` / `?theme=light` force a theme.

## Edit the details

Top of `script.js` → `CONFIG`: start time, pre time (`pre.time`, e.g. `'7 PM'`), Maps link,
and `rsvpEndpoint`.

## RSVP backend (Google Sheet + Apps Script, free, no server)

GitHub Pages only serves static files, so RSVPs need somewhere to go. This uses a Google Sheet.

1. Create a new Google Sheet (name it "Vish RSVPs").
2. **Extensions → Apps Script**. Delete the sample code, paste in `apps-script/Code.gs`, save.
3. **Project Settings (gear) → Script properties → Add property**
   `ADDRESS` = Vish's full address. (Kept here so it never appears in the public repo; it is
   only returned to people who RSVP anything other than "Can't make it".)
4. **Deploy → New deployment → type: Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   Authorize when asked (Google shows an "unverified app" screen for your own script:
   *Advanced → Go to … (unsafe)* is expected).
5. Copy the **Web app URL** (ends in `/exec`) into `CONFIG.rsvpEndpoint` in `script.js`.
6. After any later edit to `Code.gs`: **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**
   (the URL stays the same).

Responses appear live in the sheet's `RSVPs` tab. Re-RSVPing with the same name updates that row.

## Deploy on GitHub Pages

```bash
git add . && git commit -m "Sat Nights at Vish invite"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

Repo → **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `(root)`**.
Site goes live at `https://<you>.github.io/<repo>/` in about a minute. All asset paths are
relative, so the sub-path works with no changes. Fonts are self-hosted in `fonts/`.
