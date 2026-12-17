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

The published `/exec` endpoint already accepts this payload and returns `{ ok: true }`, but the older deploy was missing a reliable Email sheet column and invitee confirmation. Use this single `Code.gs` (do not paste old + new together).

`Code.gs` in this folder:

- Ensures an **Email** header/column and stores `email` on every insert/update
- Emails the invitee a confirmation
- Emails the couple at `NOTIFY_EMAIL` with name / attending / dietary / transportation / updated

## Deploy (keeps the existing site URL)

1. Open the Google Sheet that already receives RSVPs.
2. **Extensions → Apps Script**.
3. Replace the project’s entire `Code.gs` with [`Code.gs`](./Code.gs) from this repo (overwrite; do not concatenate).
4. **Deploy → Manage deployments →** pencil on the active Web app → **New version** → **Deploy**.
   - Leave **Execute as** = *Me* and **Who has access** = *Anyone* (same as today).
   - This keeps the existing `/macros/s/…/exec` URL used in `src/data/site.json`, so no frontend change is required.
5. Submit a test RSVP with your own email. Confirm:
   - A new/updated row includes **Email**.
   - You (invitee) receive `GEOVIC Forever — RSVP received` (or `… updated`).
   - The couple inbox (`NOTIFY_EMAIL`) receives the notification with name / attending / dietary / transportation / updated.

If you create a brand-new deployment instead of a new version, copy the new `/exec` URL into Vercel as `VITE_RSVP_ENDPOINT` (or update `src/data/site.json` `rsvp.endpoint`) and redeploy the site.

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
