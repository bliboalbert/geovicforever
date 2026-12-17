# RSVP Google Apps Script

The wedding site POSTs RSVPs to a Google Apps Script web app, which writes rows to a Google Sheet and emails a confirmation to the invitee.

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

The published `/exec` endpoint already accepts this payload and returns `{ ok: true }`, but the deployed script:

1. Does **not** write the invitee `email` into the sheet (so there is no populated Email column).
2. Does **not** send a confirmation email via `MailApp`.

`Code.gs` in this folder fixes both: it ensures an **Email** header/column exists, stores `email` on every insert/update, and sends a confirmation to that address.

## Deploy (keeps the existing site URL)

1. Open the Google Sheet that already receives RSVPs.
2. **Extensions → Apps Script**.
3. Replace the project’s `Code.gs` with the contents of [`Code.gs`](./Code.gs) from this repo.
4. **Deploy → Manage deployments →** pencil on the active Web app → **New version** → **Deploy**.
   - Leave **Execute as** = *Me* and **Who has access** = *Anyone* (same as today).
   - This keeps the existing `/macros/s/…/exec` URL used in `src/data/site.json`, so no frontend change is required.
5. Submit a test RSVP with your own email. Confirm:
   - A new/updated row includes **Email**.
   - You receive `GEOVIC Forever — RSVP received` (or `… updated`).

If you create a brand-new deployment instead of a new version, copy the new `/exec` URL into Vercel as `VITE_RSVP_ENDPOINT` (or update `src/data/site.json` `rsvp.endpoint`) and redeploy the site.

## Optional Script Properties

In Apps Script: **Project Settings → Script properties**

| Property | Effect |
|---|---|
| `SHEET_NAME` | Use a named tab instead of the first sheet |
| `FROM_NAME` | From display name (default `George & Victoria`) |
| `EMAIL_SUBJECT_PREFIX` | Subject prefix (default `GEOVIC Forever`) |
| `DISABLE_CONFIRMATION_EMAIL` | Set to `1` to skip `MailApp` (sheet writes still run) |

No API keys are required. Confirmations send from the Google account that owns the script (`MailApp` daily quota applies; fine for wedding volume).

## Local frontend stub

```bash
VITE_RSVP_STUB=1 npm run dev
```

Skips the network write entirely.
