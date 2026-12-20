// Xgo Wi-Fi Security Checker v1000.0 tests — jsdom, 0 JS errors expected
// Run: NODE_PATH=~/workspace/test-v130/node_modules node test.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function check(name, cond) { if (cond) { pass++; console.log("PASS", name); } else { fail++; console.log("FAIL", name); } }
const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const errors = [];
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://localhost/",
  virtualConsole: new (require("jsdom").VirtualConsole)().on("jsdomError", e => { if (e.type !== "not-implemented") errors.push(e); }) });
const { window } = dom, d = window.document;
setTimeout(() => {
  try {
    check("title v1000.0", d.title.includes("Wi-Fi Security Checker") && d.title.includes("v1000.0"));
    check("version shown in page", html.includes("v1000.0"));
    check("no outside branding", !/fluxion/i.test(html));
    check("copyright footer", html.includes("© 2026 Joel Garland / Xgo"));
    check("demo labelled", html.includes("DEMO — NO REAL SCANNING") && html.includes("DEMO DATA ONLY") && html.includes("DEMO SUMMARY"));
    check("no fetch/network calls", !/fetch\(|XMLHttpRequest|WebSocket/.test(html));
    check("9 pages", d.querySelectorAll("section").length === 9);
    check("9 left-rail nav buttons", d.querySelectorAll("#sideNav button").length === 9);
    check("no bottom nav left", !d.getElementById("bottomNav") && !html.includes("bottomNav"));
    check("nav is left vertical scroll rail",
      /nav\{position:fixed;left:0;top:0;bottom:0;width:64px/.test(html) &&
      html.includes("flex-direction:column") && html.includes("overflow-y:auto"));
    check("content shifted right of rail", html.includes("padding-left:64px"));
    check("rail labels in order",
      [...d.querySelectorAll("#sideNav button")].map(b => b.textContent.replace(b.querySelector("span").textContent, "").trim()).join(",") ===
      "Home,Spot fake,Router,Password,Devices,Report,Settings,Help,About");
    check("rail icons + labels", [...d.querySelectorAll("#sideNav button")].every(b => b.querySelector("span") && b.textContent.trim().length > 1));
    check("active rail button highlighted in CSS", html.includes("nav button.active") && html.includes("border-left-color:var(--accent)"));
    check("home active first", d.getElementById("page-home").classList.contains("active"));
    check("5 demo networks", d.querySelectorAll("#demoNets .net").length === 5);
    check("duplicate SSID demo present", (html.match(/HomeWiFi/g) || []).length >= 2);
    check("fake pill present", !!d.querySelector(".pill.fake"));
    check("dashboard present", !!d.getElementById("overallNum") && !!d.getElementById("statRouter"));
    check("overall starts 0%", d.getElementById("overallNum").textContent === "0%");
    check("7 router checks", d.querySelectorAll("#checks input").length === 7);
    check("checklist covers WPA/WPS/firmware/guest/remote",
      /WPA2 or WPA3/.test(html) && /WPS turned off/.test(html) && /firmware/.test(html) &&
      /Guest network/.test(html) && /Remote management/.test(html) && /admin password/.test(html));
    check("score starts 0%", d.getElementById("scoreNum").textContent === "0%");
    d.querySelectorAll("#checks input").forEach(b => { b.checked = true; b.dispatchEvent(new window.Event("change")); });
    check("score 100% when all ticked", d.getElementById("scoreNum").textContent === "100%");
    check("score text 7 of 7", d.getElementById("scoreText").textContent.includes("7 of 7"));
    check("dashboard router stat 100%", d.getElementById("statRouter").textContent === "100%");
    check("overall rises with router done", window.__xgo.overall() === 60);
    // snapshot history
    d.getElementById("saveSnapshotBtn").click();
    check("snapshot saved msg", d.getElementById("snapshotMsg").textContent.includes("Snapshot saved"));
    check("history lists snapshot", d.getElementById("historyList").textContent.includes("Overall 60%"));
    check("summary shows snapshot count", d.getElementById("summaryBox").textContent.includes("Snapshots saved"));
    d.getElementById("resetBtn").click();
    check("reset back to 0%", d.getElementById("scoreNum").textContent === "0%");
    // brand steps + WPA3 guide
    check("brand steps render", d.querySelectorAll("#brandSteps li").length >= 6);
    const brand = d.getElementById("brandSel"); brand.value = "tplink";
    brand.dispatchEvent(new window.Event("change"));
    check("brand steps switch", d.getElementById("brandSteps").textContent.includes("Tether"));
    check("WPA3 transition guide", /WPA3 transition guide/.test(html) && /transition mode/i.test(html));
    // navigation all pages
    ["spot","router","password","devices","report","settings","help","about","home"].forEach(p => {
      window.__xgo.go(p);
      check("nav to " + p, d.getElementById("page-" + p).classList.contains("active"));
    });
    check("evil-twin signs listed", /Duplicate name/.test(html) && /Sudden disconnect/.test(html) && /Open copy/.test(html) && /Wrong login page/.test(html) && /Certificate warning/.test(html));
    // left-rail buttons actually navigate + highlight
    ["spot","router","password","devices","report","settings","help","about","home"].forEach(p => {
      d.querySelector('#sideNav button[data-go="' + p + '"]').click();
      check("rail click to " + p,
        d.getElementById("page-" + p).classList.contains("active") &&
        d.querySelector('#sideNav button[data-go="' + p + '"]').classList.contains("active") &&
        d.querySelectorAll("#sideNav button.active").length === 1);
    });
    check("help steps present", /Disconnect straight away/.test(html) && /Change your real Wi-Fi password/.test(html) && /Scamwatch/.test(html));
    // quiz
    check("quiz has 6 questions", window.__xgo.QUIZ.length === 6);
    check("quiz renders question", d.getElementById("quizQ").textContent.length > 10);
    check("quiz renders 3 options", d.querySelectorAll("#quizOpts .quiz-opt").length === 3);
    const correct = window.__xgo.QUIZ[0].a;
    d.querySelectorAll("#quizOpts .quiz-opt")[correct].click();
    check("quiz correct feedback", d.getElementById("quizFeedback").textContent.includes("Correct"));
    d.getElementById("quizRestart").click();
    check("quiz restart", d.getElementById("quizProgress").textContent.includes("Question 1 of 6"));
    // password checker
    const weak = window.__xgo.passwordScore("password123");
    const strong = window.__xgo.passwordScore("Correct-Horse-Battery-Staple-42!");
    check("weak password scores low", weak.score <= 2);
    check("strong passphrase scores 5", strong.score === 5);
    const pw = d.getElementById("pw");
    pw.value = "Correct-Horse-Battery-Staple-42!";
    pw.dispatchEvent(new window.Event("input"));
    check("pw result shows Excellent", d.getElementById("pwResult").textContent.includes("Excellent"));
    check("dashboard password stat 5/5", d.getElementById("statPassword").textContent === "5/5");
    check("password itself not stored", !(window.localStorage.getItem("xgoWifiPwScore") || "").includes("Correct"));
    d.getElementById("clearBtn").click();
    check("clear empties password", pw.value === "");
    d.getElementById("showBtn").click();
    check("show/hide toggles type", pw.type === "text");
    check("local-only wording", /Local only/.test(html) && /Nothing is sent/.test(html));
    // devices
    d.getElementById("devName").value = "Joel's phone";
    d.getElementById("addDeviceBtn").click();
    check("device added", d.getElementById("deviceList").textContent.includes("Joel's phone"));
    check("dashboard device count 1", d.getElementById("statDevices").textContent === "1");
    d.querySelector("[data-del]").click();
    check("device removed", !d.getElementById("deviceList").textContent.includes("Joel's phone"));
    // report
    window.__xgo.go("report");
    const report = window.__xgo.buildReport();
    check("report has overall + checklist", report.includes("Overall security score") && report.includes("Router checklist:"));
    check("report rendered in page", d.getElementById("reportText").textContent.includes("v1000.0"));
    check("report has copyright", report.includes("© 2026 Joel Garland / Xgo"));
    d.getElementById("refreshReportBtn").click();
    check("refresh report msg", d.getElementById("reportMsg").textContent.includes("refreshed"));
    check("print styles present", html.includes("@media print"));
    // settings
    const accent = d.getElementById("accentSel"); accent.value = "cyan";
    accent.dispatchEvent(new window.Event("change"));
    check("accent setting applies", d.documentElement.style.getPropertyValue("--accent2").includes("35d3ff"));
    const font = d.getElementById("fontSel"); font.value = "17";
    font.dispatchEvent(new window.Event("change"));
    check("font setting applies", d.documentElement.style.getPropertyValue("--fs").includes("17px"));
    d.getElementById("resetSettingsBtn").click();
    check("settings reset", d.getElementById("accentSel").value === "red" && d.getElementById("fontSel").value === "15");
    // clear history
    d.getElementById("clearHistoryBtn").click();
    check("history cleared", d.getElementById("historyList").textContent.includes("No snapshots yet"));
    check("honest limits in about", /does <b>not<\/b> scan/.test(html) && /Defensive only/.test(html));
    check("suggested US$19", html.includes("US$19"));
    check("phone viewport meta", html.includes('name="viewport"'));
    check("no horizontal-scroll fixed widths", !/[^-]width:\s*(4\d\d|[5-9]\d\d)px/.test(html));
    check("0 JS errors", errors.length === 0);
    if (errors.length) console.log(errors);
  } catch (e) { fail++; console.log("FAIL exception", e); }
  console.log("\n" + pass + "/" + (pass + fail) + " pass, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 100);
