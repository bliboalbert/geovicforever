/**
 * GEOVIC Forever — RSVP web app (version 2)
 *
 * CRITICAL — production RSVP fails with a browser CORS / “check your connection”
 * error when this web app is not public. Deploy requirements:
 *   - Overwrite Code.gs entirely (never paste old + new together)
 *   - Deploy → Manage deployments → edit the EXISTING Web app → New version
 *   - Execute as: Me
 *   - Who has access: Anyone   ← must NOT be “Only myself” or “Anyone with Google account”
 *   - Approve MailApp / Sheets permissions when Google prompts
 *
 * Smoke test (must pass before guests can RSVP):
 *   Open the /exec URL in a private/incognito window while logged OUT of Google.
 *   You must see JSON like {"ok":true,"service":"geovic-rsvp","version":2}
 *   A Google sign-in page means access is wrong — redeploy with Anyone.
 *
 * Expects JSON POST body (text/plain or application/json):
 *   { replyId, name, email, attending, dietary, transportation }
 *
 * Returns: { ok: true, updated: boolean } or { ok: false, error?: string }
 *
 * Emails:
 *   1) Invitee confirmation → data.email
 *   2) Couple notification → NOTIFY_EMAIL (same pattern as the previous live script)
 */

// Couple notification inbox (Apps Script only — not exposed on the website).
var NOTIFY_EMAIL = 'bessahvictoria72@gmail.com'

var HEADER_ALIASES = {
  timestamp: ['timestamp', 'submitted', 'submitted at', 'created'],
  replyId: ['reply id', 'replyid', 'reply_id', 'id'],
  name: ['name', 'guest', 'guest name'],
  email: ['email', 'e-mail', 'guest email', 'email address'],
  attending: ['attending', 'join', 'rsvp', 'will attend'],
  dietary: ['dietary', 'diet', 'allergies', 'dietary restrictions'],
  transportation: ['transportation', 'transport', 'ride', 'needs ride'],
  lastUpdated: ['last updated', 'updated', 'updated at'],
}

var CANONICAL_HEADERS = [
  'Timestamp',
  'Reply ID',
  'Name',
  'Email',
  'Attending',
  'Dietary',
  'Transportation',
  'Last Updated',
]

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents
    if (!raw) {
      return json_({ ok: false, error: 'empty body' })
    }

    var data = JSON.parse(raw)
    var replyId = String(data.replyId || '').trim()
    var name = String(data.name || '').trim()
    var email = String(data.email || data.guestEmail || data.Email || '').trim()
    var attending = String(data.attending || '').trim().toLowerCase()
    var dietary = String(data.dietary || '').trim()
    var transportation = String(data.transportation || '').trim().toLowerCase()

    if (!replyId || !name || (attending !== 'yes' && attending !== 'no')) {
      return json_({ ok: false, error: 'invalid payload' })
    }
    if (!isValidEmail_(email)) {
      return json_({ ok: false, error: 'invalid email' })
    }
    if (attending === 'yes' && transportation !== 'yes' && transportation !== 'no') {
      transportation = ''
    }
    if (attending === 'no') {
      transportation = ''
    }

    var sheet = getSheet_()
    var columns = ensureHeaders_(sheet)
    var now = new Date()
    var rowValues = buildRow_(columns, {
      timestamp: now,
      replyId: replyId,
      name: name,
      email: email,
      attending: attending,
      dietary: dietary,
      transportation: transportation,
      lastUpdated: now,
    })

    var existingRow = findRowByReplyId_(sheet, columns.replyId, replyId)
    var updated = false
    if (existingRow > 0) {
      // Keep original Timestamp on updates when that column exists.
      if (columns.timestamp > 0) {
        rowValues[columns.timestamp - 1] = sheet.getRange(existingRow, columns.timestamp).getValue()
      }
      sheet.getRange(existingRow, 1, 1, rowValues.length).setValues([rowValues])
      updated = true
    } else {
      sheet.appendRow(rowValues)
    }

    var mail = { invitee: false, couple: false }
    try {
      mail = sendEmails_({
        name: name,
        email: email,
        attending: attending,
        dietary: dietary,
        transportation: transportation,
        updated: updated,
      })
    } catch (mailErr) {
      // Sheet write already succeeded; do not fail the RSVP if MailApp is blocked/quota'd.
      mail = {
        invitee: false,
        couple: false,
        reason: String(mailErr && mailErr.message ? mailErr.message : mailErr),
      }
    }

    return json_({
      ok: true,
      updated: updated,
      emailed: !!(mail.invitee || mail.couple),
      emailedInvitee: !!mail.invitee,
      emailedCouple: !!mail.couple,
    })
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) })
  }
}

function doGet() {
  // Public health check used after deploy. If this redirects to Google login for
  // anonymous visitors, Who has access is not "Anyone" and the site RSVP form
  // will fail with a CORS / connection-style error.
  return json_({
    ok: true,
    service: 'geovic-rsvp',
    version: 2,
  })
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet()
  if (!ss) {
    throw new Error('Bind this script to the RSVP Google Sheet (Extensions → Apps Script).')
  }
  var preferred = PropertiesService.getScriptProperties().getProperty('SHEET_NAME')
  if (preferred) {
    var named = ss.getSheetByName(preferred)
    if (!named) {
      throw new Error('Sheet not found: ' + preferred)
    }
    return named
  }
  return ss.getSheets()[0]
}

/**
 * Ensure canonical headers exist (especially Email). Returns 1-based column map.
 * Migrates older sheets that lack an Email column by inserting one after Name.
 */
function ensureHeaders_(sheet) {
  var lastCol = Math.max(sheet.getLastColumn(), CANONICAL_HEADERS.length)
  var headerRange = sheet.getRange(1, 1, 1, lastCol)
  var headers = headerRange.getValues()[0].map(function (h) {
    return String(h || '').trim()
  })

  if (!headers.some(function (h) {
    return h
  })) {
    sheet.getRange(1, 1, 1, CANONICAL_HEADERS.length).setValues([CANONICAL_HEADERS])
    return columnMap_(CANONICAL_HEADERS)
  }

  var map = columnMap_(headers)
  if (!map.email) {
    var insertAt = map.name ? map.name + 1 : headers.length + 1
    sheet.insertColumnAfter(insertAt - 1)
    sheet.getRange(1, insertAt).setValue('Email')
    headers = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), insertAt)).getValues()[0].map(
      function (h) {
        return String(h || '').trim()
      },
    )
    map = columnMap_(headers)
  }

  // Add any missing trailing canonical columns without reshuffling existing ones.
  CANONICAL_HEADERS.forEach(function (label) {
    var key = canonicalKey_(label)
    if (key && !map[key]) {
      var col = sheet.getLastColumn() + 1
      sheet.getRange(1, col).setValue(label)
      map[key] = col
    }
  })

  return map
}

function columnMap_(headers) {
  var map = {}
  headers.forEach(function (header, index) {
    var normalized = String(header || '')
      .trim()
      .toLowerCase()
    if (!normalized) return
    Object.keys(HEADER_ALIASES).forEach(function (key) {
      if (HEADER_ALIASES[key].indexOf(normalized) !== -1 && !map[key]) {
        map[key] = index + 1
      }
    })
  })
  return map
}

function canonicalKey_(label) {
  var normalized = String(label).trim().toLowerCase()
  var found = null
  Object.keys(HEADER_ALIASES).forEach(function (key) {
    if (HEADER_ALIASES[key].indexOf(normalized) !== -1) found = key
  })
  return found
}

function buildRow_(columns, values) {
  var width = 0
  Object.keys(columns).forEach(function (key) {
    if (columns[key] > width) width = columns[key]
  })
  var row = []
  for (var i = 0; i < width; i++) row.push('')
  setCell_(row, columns.timestamp, values.timestamp)
  setCell_(row, columns.replyId, values.replyId)
  setCell_(row, columns.name, values.name)
  setCell_(row, columns.email, values.email)
  setCell_(row, columns.attending, values.attending)
  setCell_(row, columns.dietary, values.dietary)
  setCell_(row, columns.transportation, values.transportation)
  setCell_(row, columns.lastUpdated, values.lastUpdated)
  return row
}

function setCell_(row, col, value) {
  if (!col) return
  row[col - 1] = value
}

function findRowByReplyId_(sheet, replyIdCol, replyId) {
  if (!replyIdCol) return 0
  var lastRow = sheet.getLastRow()
  if (lastRow < 2) return 0
  var values = sheet.getRange(2, replyIdCol, lastRow, replyIdCol).getValues()
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]).trim() === replyId) return i + 2
  }
  return 0
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function sendEmails_(data) {
  var props = PropertiesService.getScriptProperties()
  var result = { invitee: false, couple: false }
  if (props.getProperty('DISABLE_CONFIRMATION_EMAIL') === '1') {
    result.reason = 'disabled'
    return result
  }

  var fromName = props.getProperty('FROM_NAME') || 'George & Victoria'
  var subjectPrefix = props.getProperty('EMAIL_SUBJECT_PREFIX') || 'GEOVIC Forever'
  var attendingGuest =
    data.attending === 'yes' ? 'Yes, you will be there' : "You can't make it"
  var attendingCouple = data.attending === 'yes' ? 'Yes' : 'No'
  var rideLabel =
    data.transportation === 'yes' ? 'Yes' : data.transportation === 'no' ? 'No' : 'Not specified'
  var notifyTo = String(props.getProperty('NOTIFY_EMAIL') || NOTIFY_EMAIL || '').trim()

  // 1) Invitee confirmation
  var inviteeLines = [
    'Dear ' + data.name + ',',
    '',
    data.updated
      ? 'We received your updated RSVP for George & Victoria’s wedding.'
      : 'Thank you for your RSVP for George & Victoria’s wedding.',
    '',
    'Your reply:',
    '• Attending: ' + attendingGuest,
  ]
  if (data.dietary) {
    inviteeLines.push('• Dietary notes: ' + data.dietary)
  }
  if (data.attending === 'yes') {
    inviteeLines.push('• Transportation to the reception: ' + rideLabel)
  }
  inviteeLines.push(
    '',
    'If anything changes, you can submit the form again from the same browser and we will update your reply.',
    '',
    'With love,',
    fromName,
  )

  MailApp.sendEmail({
    to: data.email,
    subject: subjectPrefix + (data.updated ? ' — RSVP updated' : ' — RSVP received'),
    name: fromName,
    body: inviteeLines.join('\n'),
  })
  result.invitee = true

  // 2) Couple notification (same pattern as the previous live script)
  if (notifyTo && isValidEmail_(notifyTo)) {
    var coupleLines = [
      data.updated ? 'Updated RSVP' : 'New RSVP',
      '',
      'Name: ' + data.name,
      'Email: ' + data.email,
      'Attending: ' + attendingCouple,
      'Dietary: ' + (data.dietary || '(none)'),
      'Transportation: ' + (data.attending === 'yes' ? rideLabel : 'n/a'),
      'Updated: ' + (data.updated ? 'yes' : 'no'),
    ]

    MailApp.sendEmail({
      to: notifyTo,
      subject:
        subjectPrefix +
        (data.updated ? ' — RSVP updated: ' : ' — RSVP: ') +
        data.name,
      name: fromName,
      body: coupleLines.join('\n'),
    })
    result.couple = true
  }

  return result
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  )
}
