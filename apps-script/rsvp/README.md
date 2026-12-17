# RSVP Google Apps Script

The wedding site POSTs RSVPs to a Google Apps Script web app, which writes rows to a Google Sheet and sends two emails via `MailApp`:

1. **Invitee confirmation** → the address in `data.email`
2. **Couple notification** → `NOTIFY_EMAIL` in `Code.gs` (same pattern as the previous live script; not exposed on the website)

Frontend payload (unchanged):

```json
{
  "replyId": "<uuid>",
  "name": "…",
  "email": "…",
  "attending": "yes|no",
  "dietary": "…",
  "transportation": "yes|no|"
}
```

## Why replace the live script

The published `/exec` endpoint already accepts this payload and returns `{ ok: true }` when access is public, but the older deploy was missing a reliable Email sheet column and invitee confirmation. Use this single `Code.gs` (do not paste old + new together).

`Code.gs` in this folder:

- Ensures an **Email** header/column and stores `email` on every insert/update
- Emails the invitee a confirmation
- Emails the couple at `NOTIFY_EMAIL` with name / attending / dietary / transportation / updated
- Exposes a public `doGet` health check (`version: 2`) so you can verify the deploy without submitting an RSVP

## Deploy (keeps the existing site URL) — required for production

If guests see **“We could not save your reply. Please check your connection…”** while online, the `/exec` web app is almost always **not public** (Google returns 401 / a sign-in redirect; the browser reports that as CORS). Fix with a correct redeploy:

1. Open the Google Sheet that already receives RSVPs.
2. **Extensions → Apps Script**.
3. **Select all** in `Code.gs` and **delete**, then paste **only** [`Code.gs`](./Code.gs) from this repo (overwrite; never concatenate an older script above/below it).
4. Click **Save**.
5. **Deploy → Manage deployments →** pencil on the **existing** Web app → **New version** → **Deploy**.
   - **Execute as** = *Me*
   - **Who has access** = *Anyone* (not “Only myself”, not “Anyone with a Google account”)
   - Approve any **MailApp / Sheets** permission prompts (required after adding invitee email)
   - Prefer editing the existing deployment so the `/macros/s/…/exec` URL in `src/data/site.json` stays the same
6. **Smoke test (do this in a private/incognito window, logged out of Google):**
   - Open the same `/exec` URL the site uses
   - You must see JSON similar to: `{"ok":true,"service":"geovic-rsvp","version":2}`
   - If you get a Google **sign-in** page, access is still wrong — repeat step 5
7. Submit a test RSVP with your own email from [geovicforever.com/#rsvp](https://www.geovicforever.com/#rsvp). Confirm:
   - A new/updated row includes **Email**
   - You (invitee) receive `GEOVIC Forever — RSVP received` (or `… updated`)
   - The couple inbox (`NOTIFY_EMAIL`) receives the notification

If you create a **brand-new** deployment instead of a new version, copy the new `/exec` URL into Vercel as `VITE_RSVP_ENDPOINT` (or update `src/data/site.json` `rsvp.endpoint`) and redeploy the site.

### Troubleshooting the live “connection” error

| Symptom | Meaning | Fix |
|---|---|---|
| Incognito GET `/exec` → Google login | Web app not `Anyone` | Redeploy with **Who has access: Anyone** |
| POST `/exec` → HTTP 401 HTML | Same / deployment missing | Edit existing web app → New version → Anyone |
| Browser console: CORS / `net::ERR_FAILED` on `/exec` | Auth error page has no CORS headers | Same as above (not a site or Wi‑Fi bug) |
| GET works (`version: 2`) but form still fails | Rare client/network issue | Hard-refresh; confirm `site.json` endpoint matches the deployment URL |

No Vercel env vars are required for the default setup.

## Optional Script Properties

In Apps Script: **Project Settings → Script properties**

| Property | Effect |
|---|---|
| `SHEET_NAME` | Use a named tab instead of the first sheet |
| `FROM_NAME` | From display name (default `George & Victoria`) |
| `EMAIL_SUBJECT_PREFIX` | Subject prefix (default `GEOVIC Forever`) |
| `NOTIFY_EMAIL` | Override couple notification address (default is the `NOTIFY_EMAIL` constant in `Code.gs`) |
| `DISABLE_CONFIRMATION_EMAIL` | Set to `1` to skip both MailApp sends (sheet writes still run) |

No API keys are required. Mail sends from the Google account that owns the script (`MailApp` daily quota applies; fine for wedding volume).

## Local frontend stub

```bash
VITE_RSVP_STUB=1 npm run dev
```

Skips the network write entirely.
