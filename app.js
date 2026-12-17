/* Lakeside Glow Med Spa front-desk demo — 100% static, client-side Demo Mode.
   Ported from demo/server.py. No network calls, no backend, no API keys.
   Each browser keeps its own state in localStorage (falls back to memory if storage is blocked). */
(function () {
'use strict';

// ------------------------------------------------------------------ data
var CONFIG = window.DEMO_CONFIG || {};
var CLIENT_ROWS = window.DEMO_CLIENTS || [];
var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
var MAX_INQUIRIES = 100;
var STORE_KEY = 'lakesideGlowStaticDemo.v1';

var DAY_ALIASES = {
  monday: ['monday', 'mondays', 'mon'],
  tuesday: ['tuesday', 'tuesdays', 'tue', 'tues'],
  wednesday: ['wednesday', 'wednesdays', 'wed'],
  thursday: ['thursday', 'thursdays', 'thu', 'thur', 'thurs'],
  friday: ['friday', 'fridays', 'fri'],
  saturday: ['saturday', 'saturdays', 'sat'],
  sunday: ['sunday', 'sundays', 'sun']
};
var STATUS_KEYS = { 'Not contacted': 'new', 'Contacted': 'contacted', 'Replied': 'replied', 'Booked': 'booked', 'Not eligible': 'skip' };
var SIM_REPLIES = {
  1: ['Booked', 'Yes! Perfect timing. Just booked for next Thursday.'],
  2: ['Replied', 'Thanks for checking in! Probably after the new year, I\u2019ll book then.'],
  3: ['Booked', 'Oh good call, booked a touch-up consult for Saturday.'],
  4: ['Contacted', null],
  5: ['Booked', 'Was literally just thinking about this. Booked!']
};
// Keep the apostrophe identical to server.py ("I'll").
SIM_REPLIES[2][1] = "Thanks for checking in! Probably after the new year, I'll book then.";

function pad2(n) { return (n < 10 ? '0' : '') + n; }
function moneyPy(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
function pyRound(x) { // Python round(): halves go to even
  var f = Math.floor(x), d = x - f;
  if (Math.abs(d - 0.5) < 1e-9) return (f % 2 === 0) ? f : f + 1;
  return Math.round(x);
}
function parseDate(s) {
  s = String(s || '').trim();
  var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s), y, mo, d;
  if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; }
  else {
    m = /^(\d{1,2})\/(\d{1,2})\/(\d{4}|\d{2})$/.exec(s);
    if (!m) return null;
    mo = +m[1]; d = +m[2]; y = +m[3]; if (m[3].length === 2) y += 2000;
  }
  var dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}
function todayUTC() { var n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())); }
function prettyDate(d) { return MONTHS[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear(); }
function formatSent(dt) {
  var h24 = dt.getHours(), ampm = h24 < 12 ? 'AM' : 'PM', h = h24 % 12 || 12;
  return 'Sent ' + MONTHS[dt.getMonth()] + ' ' + pad2(dt.getDate()) + ', ' + pad2(h) + ':' + pad2(dt.getMinutes()) + ' ' + ampm + ' \u00b7 simulated (demo, nothing actually sent)';
}
function isoSeconds(dt) {
  return dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate()) + 'T' + pad2(dt.getHours()) + ':' + pad2(dt.getMinutes()) + ':' + pad2(dt.getSeconds());
}
function modeInfo() { return { name: 'demo', label: 'Demo Mode \u2014 no API key needed', model: null }; }

// ------------------------------------------------------------------ FAQ replies
function tokens(s) { return String(s).toLowerCase().match(/[a-z0-9']+/g) || []; }
function matchFaqs(question) {
  var t = {}; tokens(question).forEach(function (w) { t[w] = true; });
  var tlist = Object.keys(t);
  var ql = question.toLowerCase();
  var scored = [];
  (CONFIG.faqs || []).forEach(function (faq, idx) {
    var score = 0;
    (faq.keywords || []).forEach(function (kw) {
      kw = kw.toLowerCase();
      if (kw.indexOf(' ') >= 0 || kw.indexOf('-') >= 0 || kw.indexOf("'") >= 0) {
        if (ql.indexOf(kw) >= 0) score += 3;
      } else if (t[kw] || (kw.length > 4 && tlist.some(function (w) { return w.indexOf(kw) === 0; }))) {
        score += 2;
      }
    });
    if (score) scored.push({ score: score, faq: faq, idx: idx });
  });
  scored.sort(function (a, b) { return (b.score - a.score) || (a.idx - b.idx); });
  return scored.slice(0, 2).map(function (x) { return x.faq; });
}
function mentionedDays(question) {
  var t = {}; tokens(question).forEach(function (w) { t[w] = true; });
  return Object.keys(DAY_ALIASES).filter(function (d) { return DAY_ALIASES[d].some(function (a) { return t[a]; }); });
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function demoReply(name, question) {
  var c = CONFIG;
  var nm = String(name || '').trim();
  var first = nm ? nm.split(' ')[0] : 'there';
  var short = c.clinic_short_name || c.clinic_name || '';
  var hours = c.hours || {};
  var days = mentionedDays(question);
  var faqs = matchFaqs(question);
  if (days.length) faqs = faqs.filter(function (f) { return f.id !== 'hours'; });
  var parts = faqs.map(function (f) { return f.answer; });
  var ql = question.toLowerCase();
  var slot = ['afternoon', 'morning', 'evening', 'lunch'].filter(function (w) { return ql.indexOf(w) >= 0; })[0] || null;
  days.slice(0, 2).forEach(function (d) {
    var h = hours[d] || '', dn = cap(d);
    if (!h || h.toLowerCase() === 'closed') {
      var openDays = Object.keys(hours).filter(function (k) { return hours[k] && hours[k].toLowerCase() !== 'closed'; }).map(function (k) { return cap(k) + ' ' + hours[k]; });
      var alt = openDays.length ? openDays[openDays.length - 1] : '';
      parts.push("We're closed on " + dn + 's' + (alt ? (', but ' + alt + ' is a great option.') : '.'));
    } else {
      var when = slot ? (dn + ' ' + slot + 's') : (dn + ' spots');
      parts.push("Yes, we're open " + dn + 's ' + h + '. ' + when + ' tend to go quickly, and the booking link shows live openings so you can grab one right away.');
    }
  });
  var handoff = !parts.length;
  if (handoff) {
    parts.push("Great question! I want to get you an exact answer, so I've flagged this for " + (c.owner_name || 'our team') + ", who'll follow up with you personally today.");
  }
  var reply = 'Hi ' + first + '! Thanks for reaching out to ' + short + '. ' + parts.join(' ');
  reply += ' You can book here: ' + (c.booking_url || '') + '\n\n\u2014 ' + (c.signoff || short);
  return { reply: reply, handoff: handoff };
}

// ------------------------------------------------------------------ reactivation
function setStatus(c, s) { c.status = s; c.status_key = STATUS_KEYS[s]; }
function truthy(v) { return ['yes', 'y', 'true', '1'].indexOf(String(v || '').trim().toLowerCase()) >= 0; }
function loadClients() {
  var minDays = parseInt(CONFIG.min_days_since_visit == null ? 120 : CONFIG.min_days_since_visit, 10);
  var today = todayUTC();
  return CLIENT_ROWS.map(function (row, i) {
    var last = parseDate(row['Last Visit Date'] || row['Last_Visit']);
    var days = last ? Math.round((today - last) / 86400000) : 0;
    var opted = truthy(row['Opted In'] || row['Opted_In']);
    var c = {
      id: i + 1,
      first_name: String(row['First Name'] || '').trim(),
      contact: String(row['Contact'] || row['Phone/Email'] || '').trim(),
      service: String(row['Service Type'] || '').trim(),
      last_visit: last ? last.toISOString().slice(0, 10) : '',
      last_visit_pretty: last ? prettyDate(last) : 'unknown',
      days_since: days,
      months_since: last ? pyRound(days / 30.44) : 0,
      opted_in: opted,
      eligible: !!(opted && last && days >= minDays),
      message: null,
      send_status: null,
      reply: null
    };
    setStatus(c, c.eligible ? 'Not contacted' : 'Not eligible');
    return c;
  });
}
function composeMessage(c) {
  var tpls = {}, src = CONFIG.reactivation_templates || {};
  Object.keys(src).forEach(function (k) { tpls[k.toLowerCase()] = src[k]; });
  var tpl = tpls[c.service.toLowerCase()] || tpls['default'] || "Hi {first_name}! We'd love to see you again: {booking_url} {opt_out}";
  var vals = {
    first_name: c.first_name, months: c.months_since, service: c.service,
    clinic: CONFIG.clinic_name || '', clinic_short: CONFIG.clinic_short_name || CONFIG.clinic_name || '',
    booking_url: CONFIG.booking_url || '', owner_name: CONFIG.owner_name || '',
    opt_out: CONFIG.opt_out_text || 'Reply STOP to opt out.'
  };
  return tpl.replace(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g, function (m, k) { return (k in vals) ? String(vals[k]) : m; }).trim();
}
function markSent(c) {
  if (!c.message) c.message = composeMessage(c);
  if (c.status === 'Not contacted') setStatus(c, 'Contacted');
  if (!c.send_status) c.send_status = formatSent(new Date());
}
function freshState() { return { v: 1, inquiries: [], clients: loadClients(), simulated: null, next_inquiry_id: 1 }; }

function scoreboard(state) {
  var avg = Number(CONFIG.avg_visit_value == null ? 450 : CONFIG.avg_visit_value);
  var fee = Number(CONFIG.pilot_fee == null ? 1000 : CONFIG.pilot_fee);
  var real = state.inquiries.filter(function (q) { return q.response_seconds < 120; });
  var sim = state.simulated || { inquiries: 0, avg_seconds: 0 };
  var answered = real.length + sim.inquiries;
  var total = real.reduce(function (a, q) { return a + q.response_seconds; }, 0) + sim.inquiries * sim.avg_seconds;
  var contacted = state.clients.filter(function (c) { return ['Contacted', 'Replied', 'Booked'].indexOf(c.status) >= 0; }).length;
  var replied = state.clients.filter(function (c) { return !!c.reply; }).length;
  var booked = state.clients.filter(function (c) { return c.status === 'Booked'; }).length;
  var revenue = booked * avg;
  var needed = avg ? Math.ceil(fee / avg) : 0;
  return {
    inquiries_answered: answered,
    avg_response_seconds: answered ? Math.round(total / answered * 100) / 100 : null,
    past_clients_contacted: contacted,
    replies: replied,
    clients_rebooked: booked,
    avg_visit_value: avg,
    estimated_revenue: revenue,
    break_even: {
      pilot_fee: fee, clients_needed: needed, clients_booked: booked, revenue: revenue,
      paid_for: revenue >= fee,
      progress_pct: fee ? Math.min(100, Math.round(revenue / fee * 100)) : 100,
      label: needed + ' returning clients \u00b7 ' + moneyPy(needed * avg) + ' covers the ' + moneyPy(fee) + ' pilot'
    }
  };
}
function publicState(state) {
  var keys = ['clinic_name', 'clinic_short_name', 'town', 'booking_url', 'owner_name', 'phone', 'avg_visit_value', 'pilot_fee', 'typical_response_label'];
  var clinic = {}; keys.forEach(function (k) { clinic[k] = CONFIG[k] == null ? null : CONFIG[k]; });
  return {
    clinic: clinic,
    presets: CONFIG.inquiry_presets || [],
    mode: modeInfo(),
    clients: state.clients,
    inquiries: state.inquiries.slice().reverse().slice(0, 20),
    simulated: state.simulated,
    scoreboard: scoreboard(state),
    notice: 'All names, phones, emails and dollar figures are example demo data. Nothing is actually sent.'
  };
}

// ------------------------------------------------------------------ per-browser storage
var memState = null, storageOK = true;
function validState(s) {
  return s && s.v === 1 && Array.isArray(s.inquiries) && Array.isArray(s.clients) && s.clients.length === CLIENT_ROWS.length && typeof s.next_inquiry_id === 'number';
}
function loadState() {
  if (memState && !storageOK) return memState;
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (raw) { var s = JSON.parse(raw); if (validState(s)) { memState = s; return s; } }
  } catch (e) { storageOK = false; if (memState) return memState; }
  var fresh = freshState();
  saveState(fresh);
  return fresh;
}
function saveState(s) {
  memState = s;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); storageOK = true; } catch (e) { storageOK = false; }
}

function ApiError(msg) { this.message = msg; }

var ENGINE = {
  state: function () { return { ok: true, state: publicState(loadState()) }; },
  inquiry: function (body) {
    body = body || {};
    var t0 = performance.now();
    var name = String(body.name || '').trim().slice(0, 60);
    var contact = String(body.contact || '').trim().slice(0, 80);
    var question = String(body.question || '').trim().slice(0, 600);
    if (!question) throw new ApiError('Please include a question.');
    var st = loadState();
    var r = demoReply(name, question);
    var info = modeInfo();
    var secs = Math.round((performance.now() - t0) * 1000) / 1000;
    var inq = {
      id: st.next_inquiry_id, name: name, contact: contact, question: question,
      reply: r.reply, mode: info.name, mode_label: info.label, handed_to_owner: r.handoff,
      response_seconds: secs, received_at: isoSeconds(new Date())
    };
    st.next_inquiry_id += 1;
    st.inquiries.push(inq);
    if (st.inquiries.length > MAX_INQUIRIES) st.inquiries = st.inquiries.slice(-MAX_INQUIRIES);
    saveState(st);
    return { ok: true, inquiry: inq, state: publicState(st) };
  },
  preview: function () {
    var st = loadState(), n = 0;
    st.clients.forEach(function (c) { if (c.eligible) { c.message = c.message || composeMessage(c); n += 1; } });
    saveState(st);
    return { ok: true, previewed: n, messages: st.clients.filter(function (c) { return c.eligible; }).map(function (c) { return { id: c.id, first_name: c.first_name, message: c.message }; }), state: publicState(st) };
  },
  send: function () {
    var st = loadState(), n = 0;
    st.clients.forEach(function (c) { if (c.eligible && c.status === 'Not contacted') { markSent(c); n += 1; } });
    saveState(st);
    return { ok: true, sent: n, state: publicState(st) };
  },
  book: function (body) {
    body = body || {};
    var cid = parseInt(body.id, 10);
    if (isNaN(cid)) throw new ApiError('Missing client id.');
    var booked = body.booked !== false;
    var st = loadState();
    var c = st.clients.filter(function (x) { return x.id === cid; })[0];
    if (!c) throw new ApiError('No client with that id.');
    if (!c.eligible) throw new ApiError('That client is not opted in / not eligible.');
    if (booked) { markSent(c); setStatus(c, 'Booked'); }
    else setStatus(c, c.reply ? 'Replied' : 'Contacted');
    saveState(st);
    return { ok: true, client: c, state: publicState(st) };
  },
  simulate: function () {
    var st = loadState();
    st.clients.forEach(function (c) {
      if (!c.eligible) return;
      markSent(c);
      var sr = SIM_REPLIES[c.id] || ['Contacted', null];
      c.reply = sr[1];
      setStatus(c, sr[0]);
    });
    st.simulated = { inquiries: 14, avg_seconds: 1.6 };
    saveState(st);
    return { ok: true, state: publicState(st) };
  },
  reset: function () {
    var st = freshState();
    memState = st;
    try { localStorage.removeItem(STORE_KEY); } catch (e) { storageOK = false; }
    saveState(st);
    return { ok: true, state: publicState(st) };
  }
};
var ROUTES = {
  '/api/state': ENGINE.state,
  '/api/inquiry': ENGINE.inquiry,
  '/api/reactivation/preview': ENGINE.preview,
  '/api/reactivation/send': ENGINE.send,
  '/api/reactivation/book': ENGINE.book,
  '/api/reactivation/simulate': ENGINE.simulate,
  '/api/reset': ENGINE.reset
};

// Keep tabs of the same browser in sync (still isolated from other visitors' browsers).
window.addEventListener('storage', function (e) {
  if (e.key === STORE_KEY || e.key === null) { try { S = publicState(loadState()); render(); } catch (err) {} }
});

// ------------------------------------------------------------------ UI (same as demo/index.html, network layer replaced)
var S = null, busy = false, presetsDone = false;
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function money(n){ return '$' + Math.round(n).toLocaleString('en-US'); }
function linkify(s){ return esc(s).replace(/(https?:\/\/[^\s<]*[^\s<.,!?;:)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>'); }
function fmt(s){ return s < 0.1 ? '<0.1 sec' : (s < 60 ? s.toFixed(1) + ' sec' : Math.round(s / 60) + ' min'); }
// Local stand-in for the old fetch('/api/...') calls. Runs entirely in this browser.
function api(path, body){
  return new Promise(function(resolve, reject){
    setTimeout(function(){
      try {
        var fn = ROUTES[path];
        if (!fn) throw new ApiError('Not found');
        resolve(fn(body));
      } catch (e) { reject(e); }
    }, 0);
  });
}
function toast(msg){ var t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toast.t); toast.t = setTimeout(function(){ t.classList.add('hidden'); }, 2800); }
function bump(id, val){ var e = $(id); val = String(val); if (e.textContent !== val){ e.textContent = val; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } }

function render(){
  var c = S.clinic, sb = S.scoreboard, be = sb.break_even;
  if (c.clinic_name === 'Lakeside Glow Med Spa') $('clinic').innerHTML = 'Lakeside Glow<br><em>Med Spa</em>';
  else $('clinic').textContent = c.clinic_name;
  $('town').textContent = c.town;
  document.title = c.clinic_name + ' · Front Desk Demo';
  $('mode-label').textContent = S.mode.label;
  $('mode').className = 'pill' + (S.mode.name === 'live' ? ' live' : '');
  $('typ').textContent = c.typical_response_label || '4+ hrs';
  bump('s-ans', sb.inquiries_answered);
  bump('s-con', sb.past_clients_contacted);
  bump('s-book', sb.clients_rebooked);
  bump('s-rev', money(sb.estimated_revenue));
  $('be-bar').style.width = be.progress_pct + '%';
  $('be-label').textContent = be.label;
  $('be-status').textContent = be.paid_for ? 'Pilot paid for \u2713' : (be.clients_booked + ' of ' + be.clients_needed + ' returning clients');
  $('be-status').className = be.paid_for ? 'ok' : '';
  $('sim-note').textContent = S.simulated ? ('Includes ' + S.simulated.inquiries + ' simulated website inquiries from a typical month (avg reply ' + S.simulated.avg_seconds + ' sec). Revenue = rebooked clients \u00d7 ' + money(sb.avg_visit_value) + ' avg visit.') : ('Revenue = rebooked clients \u00d7 ' + money(sb.avg_visit_value) + ' avg visit.');
  renderPresets(); renderClients(); renderLog();
}
function renderPresets(){
  if (presetsDone) return; presetsDone = true;
  var h = '';
  S.presets.forEach(function(p, i){ h += '<button class="chip" type="button" data-i="' + i + '">\u201c' + esc(p.question) + '\u201d</button>'; });
  $('presets').innerHTML = h;
}
function renderClients(){
  var h = '';
  S.clients.forEach(function(c){
    h += '<div class="client"><div class="crow"><div>' +
      '<div class="cname">' + esc(c.first_name) + ' <span class="ex">example</span></div>' +
      '<div class="cmeta">' + esc(c.service) + ' \u00b7 last visit ' + esc(c.last_visit_pretty) + ' \u00b7 ' + c.months_since + ' mo ago</div>' +
      '<div class="cmeta">' + esc(c.contact) + (c.opted_in ? ' \u00b7 opted in \u2713' : ' \u00b7 not opted in') + '</div>' +
      '</div><span class="st st-' + c.status_key + '">' + esc(c.status) + '</span></div>';
    if (c.message) h += '<div class="msg"><div class="msg-h">' + (c.send_status ? esc(c.send_status) : 'Draft \u00b7 waiting on owner approval') + '</div>' + linkify(c.message) + '</div>';
    if (c.reply) h += '<div class="msg reply"><div class="msg-h">Client reply (simulated)</div>' + esc(c.reply) + '</div>';
    if (c.eligible) {
      var isB = c.status === 'Booked';
      h += '<div class="cact"><button class="btn soft small" type="button" data-book="' + c.id + '" data-val="' + (isB ? '0' : '1') + '">' + (isB ? 'Undo booking' : 'Mark booked') + '</button></div>';
    }
    h += '</div>';
  });
  $('clients').innerHTML = h;
}
function renderLog(){
  var list = S.inquiries || [];
  $('log-wrap').classList.toggle('hidden', !list.length);
  var h = '';
  list.slice(0, 5).forEach(function(q){ h += '<div class="logrow"><div><b>' + esc(q.name || 'Website visitor') + '</b> \u00b7 ' + esc(q.question) + '</div><span>' + fmt(q.response_seconds) + '</span></div>'; });
  $('log').innerHTML = h;
}
function load(){
  api('/api/state').then(function(st){ S = st.state; render(); }).catch(function(){
    $('clinic').textContent = 'Couldn\u2019t load the demo';
    toast('This demo couldn\u2019t load. Refresh to try again.');
  });
}
function sendInquiry(name, contact, q){
  if (busy) return;
  if (!q || !q.trim()) { toast('Type a question first'); return; }
  busy = true; $('send-btn').disabled = true;
  $('reply-wrap').classList.remove('hidden');
  $('q-bubble').textContent = q;
  $('reply').innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
  $('reply-meta').textContent = '';
  var t0 = performance.now();
  var tick = setInterval(function(){ $('rt').textContent = ((performance.now() - t0) / 1000).toFixed(1) + ' sec'; }, 50);
  api('/api/inquiry', { name: name, contact: contact, question: q }).then(function(r){
    clearInterval(tick);
    $('rt').textContent = fmt((performance.now() - t0) / 1000);
    $('reply').innerHTML = linkify(r.inquiry.reply);
    $('reply-meta').textContent = 'To: ' + (r.inquiry.name || 'Website visitor') + (r.inquiry.contact ? ' \u00b7 ' + r.inquiry.contact : '') + ' \u00b7 ' + r.inquiry.mode_label + (r.inquiry.handed_to_owner ? ' \u00b7 flagged for owner' : '') + ' \u00b7 logged to scoreboard';
    S = r.state; render();
  }).catch(function(e){
    clearInterval(tick);
    $('reply').textContent = 'Something went wrong: ' + e.message;
  }).then(function(){ busy = false; $('send-btn').disabled = false; });
}
function act(path, body, msg){
  api(path, body || {}).then(function(r){ S = r.state; render(); if (msg) toast(typeof msg === 'function' ? msg(r) : msg); }).catch(function(e){ toast(e.message); });
}
$('inq-form').addEventListener('submit', function(e){ e.preventDefault(); sendInquiry($('f-name').value, $('f-contact').value, $('f-q').value); });
$('presets').addEventListener('click', function(e){
  var b = e.target.closest('.chip'); if (!b || !S) return;
  var p = S.presets[+b.getAttribute('data-i')];
  $('f-name').value = p.name; $('f-contact').value = p.contact; $('f-q').value = p.question;
  sendInquiry(p.name, p.contact, p.question);
});
$('preview').addEventListener('click', function(){ act('/api/reactivation/preview', {}, function(r){ return r.previewed + ' personalized messages drafted for owner approval'; }); });
$('send-wave').addEventListener('click', function(){ act('/api/reactivation/send', {}, function(r){ return r.sent ? (r.sent + ' check-ins sent (simulated)') : 'Everyone eligible has already been contacted'; }); });
$('simulate').addEventListener('click', function(){ act('/api/reactivation/simulate', {}, 'Showing a realistic first 30 days'); });
$('clients').addEventListener('click', function(e){
  var b = e.target.closest('[data-book]'); if (!b) return;
  act('/api/reactivation/book', { id: +b.getAttribute('data-book'), booked: b.getAttribute('data-val') === '1' });
});
$('reset').addEventListener('click', function(){
  $('reply-wrap').classList.add('hidden'); $('inq-form').reset();
  act('/api/reset', {}, 'Demo reset, ready for the next walk-in');
});
load();
})();
