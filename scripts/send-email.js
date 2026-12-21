// Sends job application emails from the Excel sheet.
// - Rows with no email ("Not found...") are skipped.
// - Rows already marked "Sent" are skipped.
// - Columns are found by header name, so column order does not matter.
//
// .env file:
//   SMTP_USER=your@gmail.com
//   SMTP_PASS=your gmail app password
//   SEND_EMAILS=true     (set false to preview only)
//
// Usage:  node scripts/send-email.js --dry   (preview only, nothing is sent)
//         node scripts/send-email.js         (sends if SEND_EMAILS=true)

require("dotenv").config();
const fs = require("fs");
const path = require("path");
const ExcelJS = require("exceljs");
const nodemailer = require("nodemailer");

const {
  SMTP_USER,
  SMTP_PASS,
  SEND_EMAILS,
  RESUME_PATH = "D:/script/script/Playwright_Automation/resume/Tamilarasan_QA_Engineer.pdf",
  EXCEL_PATH = "C:/Users/ta064/Downloads/Tamilarasan_LinkedIn_Job_Messages.xlsx",
} = process.env;

// Preview mode if you run with --dry OR set SEND_EMAILS=false in .env
const DRY = process.argv.includes("--dry") || SEND_EMAILS === "false";
const DAILY_LIMIT = Number(process.env.DAILY_LIMIT || 25);
const DELAY_MIN = Number(process.env.DELAY_MIN_SEC || 30);
const DELAY_MAX = Number(process.env.DELAY_MAX_SEC || 60);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (cell) => String(cell.value?.text ?? cell.value ?? "").trim();

// Log of sent emails. This protects you from double-sending even if Excel cannot be saved.
const LOG_PATH = path.join(__dirname, "sent-log.json");
const loadLog = () => {
  try { return new Set(JSON.parse(fs.readFileSync(LOG_PATH, "utf8"))); }
  catch { return new Set(); }
};
const addToLog = (log, email) => {
  log.add(email.toLowerCase());
  fs.writeFileSync(LOG_PATH, JSON.stringify([...log], null, 2));
};

// Saves the Excel file. If it is locked (open in Excel / OneDrive / antivirus), retry a few times.
async function saveExcel(wb, tries = 5) {
  for (let i = 1; i <= tries; i++) {
    try {
      await wb.xlsx.writeFile(EXCEL_PATH);
      return true;
    } catch (err) {
      if (i === tries) {
        console.log(`  (could not save Excel: ${err.code || err.message}. Close the file in Excel. Will retry later.)`);
        return false;
      }
      await sleep(3000);
    }
  }
}

async function main() {
  if (!fs.existsSync(EXCEL_PATH)) throw new Error(`Excel not found: ${EXCEL_PATH}`);
  if (!fs.existsSync(RESUME_PATH)) throw new Error(`Resume not found: ${RESUME_PATH}`);
  if (!DRY && (!SMTP_USER || !SMTP_PASS))
    throw new Error("Set SMTP_USER and SMTP_PASS in the .env file");

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(EXCEL_PATH);
  const ws = wb.worksheets[0];
  const log = loadLog();
  let unsaved = false;

  // Find columns by header name
  const headers = {};
  ws.getRow(1).eachCell((cell, n) => { headers[text(cell)] = n; });
  const need = ["Company", "Email ID", "Email subject", "Email body (attach resume)", "Status", "Date sent"];
  const missing = need.filter((h) => !headers[h]);
  if (missing.length)
    throw new Error(`Missing columns: ${missing.join(", ")}. Found: ${Object.keys(headers).join(" | ")}`);
  const COL = {
    company: headers["Company"],
    email: headers["Email ID"],
    subject: headers["Email subject"],
    body: headers["Email body (attach resume)"],
    status: headers["Status"],
    date: headers["Date sent"],
  };

  const transporter = DRY
    ? null
    : nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      });
  if (transporter) await transporter.verify();

  const attachment = {
    filename: path.basename(RESUME_PATH),
    path: path.resolve(RESUME_PATH),
  };

  console.log(DRY ? "PREVIEW MODE: no emails will be sent\n" : "SENDING MODE\n");
  let sent = 0, skipped = 0, failed = 0;

  for (let r = 2; r <= ws.rowCount; r++) {
    if (sent >= DAILY_LIMIT) {
      console.log(`\nDaily limit (${DAILY_LIMIT}) reached. Run again tomorrow.`);
      break;
    }
    const row = ws.getRow(r);
    const company = text(row.getCell(COL.company));
    const to = text(row.getCell(COL.email));
    const subject = text(row.getCell(COL.subject));
    const body = text(row.getCell(COL.body));
    const status = text(row.getCell(COL.status));

    // Skip: email not found, invalid, no subject/body, or already sent
    if (!EMAIL_RE.test(to) || !subject || !body) { skipped++; continue; }
    if (/^sent/i.test(status)) { skipped++; continue; }
    if (log.has(to.toLowerCase())) {
      // Already sent earlier (found in sent-log.json) but Excel was not updated
      row.getCell(COL.status).value = "Sent";
      unsaved = true;
      skipped++;
      continue;
    }

    if (DRY) {
      console.log(`[DRY] ${company} -> ${to}`);
      sent++;
      continue;
    }

    try {
      await transporter.sendMail({
        from: `"Tamilarasan R" <${SMTP_USER}>`,
        to,
        subject,
        text: body,
        attachments: [attachment],
      });
      addToLog(log, to); // write to log first, before touching Excel
      row.getCell(COL.status).value = "Sent";
      row.getCell(COL.date).value = new Date().toISOString().slice(0, 10);
      sent++;
      console.log(`Sent: ${company} -> ${to}`);
    } catch (err) {
      row.getCell(COL.status).value = `Failed: ${err.message}`.slice(0, 120);
      failed++;
      console.log(`Failed: ${company} -> ${to} (${err.message})`);
    }
    row.commit();
    unsaved = !(await saveExcel(wb)); // save progress after every email

    if (sent < DAILY_LIMIT) {
      const wait = DELAY_MIN + Math.random() * (DELAY_MAX - DELAY_MIN);
      console.log(`  waiting ${Math.round(wait)}s...`);
      await sleep(wait * 1000);
    }
  }

  if (!DRY && unsaved) {
    if (!(await saveExcel(wb, 3))) {
      const backup = EXCEL_PATH.replace(/\.xlsx$/i, "_updated.xlsx");
      await wb.xlsx.writeFile(backup);
      console.log(`\nExcel was locked, so the updated sheet was saved as: ${backup}`);
    }
  }

  console.log(`\nDone. ${DRY ? "Would send" : "Sent"}: ${sent}, skipped: ${skipped}, failed: ${failed}`);
}

main().catch((e) => { console.error("Error:", e.message); process.exit(1); });