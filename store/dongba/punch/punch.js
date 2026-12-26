/* 雲端店長｜打卡頁　© 2026 Annmi 著作權所有。未經書面同意，不得重製、修改、散布或轉售。 */
(function () {
  'use strict';
  var EXEC = 'https://script.google.com/macros/s/AKfycbwVkKcZacAk9qkYR9qvlN8J_wcBbKF78V10WwPTmJr51-PATxjhPAOMtF8Qt310ZcplJA/exec';
  var TAG = { late: ['遲到', 'w'], early: ['提早上工', 'w'], ot: ['加班', 'w'], stay: ['逗留', 'm'], noshift: ['沒排班', 'm'], leftEarly: ['提早下班', 'w'], manual: ['補登', 'm'], noin: ['沒打上班', 'w'], loc: ['定位', 'w'] };
  var WD = '日一二三四五六';
  var S = { token: null, pv: null, tab: 'punch', off: 0, pos: null, posErr: '', posAt: 0, busy: false, date: '', ym: '' };

  function $(s, el) { return (el || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function md(d) { return +d.slice(5, 7) + '/' + +d.slice(8, 10); }
  function wd(d) { return WD[new Date(d + 'T00:00:00+08:00').getUTCDay()]; }
  function rid() { var a = new Uint8Array(16); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function toast(msg, err) { var t = $('#toast'); t.textContent = msg; t.className = 'toast' + (err ? ' err' : ''); t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(function () { t.hidden = true; }, err ? 5000 : 2600); }
  function serverNow() { return new Date(Date.now() + S.off); }
  function tpe(d) { return new Date(d.getTime() + 8 * 3600e3).toISOString(); } // 台灣時間字串

  async function call(action, payload, write) {
    var body = { web: 1, token: S.token || '', action: action, payload: payload || {} };
    if (write) body.rid = rid();
    if (navigator.onLine === false) return { ok: false, error: '現在沒有網路，連上網路再試一次' };
    for (var i = 0; i < (write ? 1 : 2); i++) {
      var ac = new AbortController(), tm = setTimeout(function () { ac.abort(); }, 30000);
      try {
        var r = await fetch(EXEC, { method: 'POST', body: JSON.stringify(body), credentials: 'omit', referrerPolicy: 'no-referrer', signal: ac.signal });
        clearTimeout(tm); var j = await r.json(); if (j && typeof j === 'object') return j;
      } catch (e) { clearTimeout(tm); }
    }
    return { ok: false, error: write ? '網路不穩，不確定有沒有打到卡。請等畫面更新後看一下，沒有的話再按一次' : '連不上，請檢查網路再試一次' };
  }
  function take(r) {
    if (r && r.relogin) { S.token = null; ls('punch_tok', null); loginScreen('登入已過期，請重新登入'); return false; }
    if (!r || !r.ok) { toast((r && r.error) || '發生錯誤', true); return false; }
    if (r.pv) { S.pv = r.pv; var sv = Date.parse(r.pv.now.replace(' ', 'T') + '+08:00'); if (isFinite(sv)) S.off = sv - Date.now(); if (!S.date) S.date = r.pv.today; if (!S.ym) S.ym = r.pv.ym; }
    return true;
  }
  async function refresh(silent) {
    if (!S.token) return;
    var r = await call('punchView', { date: S.date, ym: S.ym });
    if (take(r)) render(); else if (!silent && !S.pv) loginScreen();
  }

  /* ---------- 定位 ---------- */
  function watchPos() {
    if (!navigator.geolocation) { S.posErr = 'nogeo'; return; }
    try {
      navigator.geolocation.watchPosition(function (p) { S.pos = p.coords; S.posAt = Date.now(); S.posErr = ''; locLine(); },
        function (e) { S.posErr = e.code === 1 ? 'denied' : 'fail'; locLine(); }, { enableHighAccuracy: true, maximumAge: 30000, timeout: 20000 });
    } catch (e) { S.posErr = 'fail'; }
  }
  function getPos() {
    return new Promise(function (res) {
      if (S.pos && Date.now() - S.posAt < 60000) return res(S.pos);
      if (!navigator.geolocation) return res(null);
      navigator.geolocation.getCurrentPosition(function (p) { S.pos = p.coords; S.posAt = Date.now(); S.posErr = ''; res(p.coords); },
        function (e) { S.posErr = e.code === 1 ? 'denied' : 'fail'; res(null); }, { enableHighAccuracy: true, maximumAge: 30000, timeout: 12000 });
    });
  }
  function locText() {
    var v = S.pv; if (!v || !v.hasLoc) return '';
    if (S.posErr === 'denied') return ['warn', '定位沒有打開，打卡會送主管確認。可以到手機設定允許這個網頁使用位置'];
    if (S.posErr) return ['warn', '抓不到定位，打卡會送主管確認'];
    if (!S.pos) return ['', '定位中…'];
    return ['ok', '已抓到定位（誤差約 ' + Math.round(S.pos.accuracy) + ' 公尺）'];
  }
  function locLine() { var el = $('#loc'); if (!el) return; var t = locText(); el.className = 'loc ' + (t[0] || ''); el.textContent = t[1] || ''; }

  /* ---------- 登入 ---------- */
  function loginScreen(msg) {
    $('#root').innerHTML = '<div class="wrap"><header class="top"><div class="brand"><a class="back" href="../">‹ 雲端店長</a>打卡</div></header><div class="card"><h3>請先登入</h3><div class="muted">跟雲端店長用一樣的姓名和密碼</div>' +
      '<label>姓名</label><input id="lgName" autocomplete="username"><label>密碼</label><input id="lgPw" type="password" autocomplete="current-password">' +
      '<label class="inl"><input type="checkbox" id="lgRem" checked>記住這支手機（30 天）</label><button class="pri-sm" id="lgGo" style="width:100%;padding:12px;margin-top:6px">登入</button>' +
      (msg ? '<div class="err-text">' + esc(msg) + '</div>' : '') + '</div></div>';
    $('#lgGo').onclick = async function () {
      var b = this; b.disabled = true; b.textContent = '登入中…';
      var r = await call('login', { name: $('#lgName').value.trim(), password: $('#lgPw').value, remember: $('#lgRem').checked });
      b.disabled = false; b.textContent = '登入';
      if (!r.ok) return loginScreen(r.error || '登入失敗');
      S.token = r.token; if ($('#lgRem') && $('#lgRem').checked !== false) ls('punch_tok', r.token);
      refresh();
    };
  }

  /* ---------- 畫面 ---------- */
  function tags(r, admin) {
    var h = '';
    (r.f || []).forEach(function (f) { if (f === 'loc' || f === 'ot' || f === 'early') return; var t = TAG[f]; if (t) h += '<span class="tag ' + t[1] + '">' + t[0] + '</span>'; });
    if (r.o) { var nm = r.k === 'in' ? '提早上工' : '加班', st = { pending: admin ? '待核准' : '待確認', ok: '已核准', no: '未核准' }[r.o.s] || '';
      h += '<span class="tag ' + (r.o.s === 'ok' ? 'o' : r.o.s === 'no' ? 'm' : 'w') + '">' + nm + (admin && r.o.m !== undefined ? ' ' + r.o.m + ' 分' + (r.o.s !== 'no' && S.pv.cfg && S.pv.cfg.otMode === 'custom' && r.k === 'out' && r.o.m < 15 && r.o.h === 0 ? '・未達 15 分' : '') + (r.o.h ? '＝' + r.o.h + ' 時' : '') : '') + st + '</span>'; }
    if (r.lc === 'pending') h += '<span class="tag w">定位待確認</span>'; else if (r.lc === 'no') h += '<span class="tag b">定位未通過</span>';
    if (r.fixed || (admin && r.ed && r.ed.length)) h += '<span class="tag m">' + (r.f.indexOf('manual') >= 0 ? '' : '已修改') + '</span>';
    if (r.cf === 'wait') h += '<span class="tag w">等員工確認</span>'; else if (r.cf === 'ask') h += '<span class="tag b">員工有疑問</span>'; else if (r.cf === 'ok' && admin) h += '<span class="tag o">員工已確認</span>';
    if (r.x) h += '<span class="tag m">測試</span>';
    if (r.v) h += '<span class="tag m">已刪除</span>';
    return h.replace('<span class="tag m"></span>', '');
  }
  function render() {
    var v = S.pv; if (!v) return;
    var me = v.me, pend = (v.pending || []).length;
    var tabs = [['punch', '打卡']];
    if (me.isAdmin) tabs.push(['day', '每日紀錄'], ['pending', '待處理' + (pend ? '<span class="badge">' + pend + '</span>' : '')], ['month', '月統計']);
    if (me.isOwner) tabs.push(['cfg', '設定']);
    var h = '<div class="wrap"><header class="top"><div class="brand"><a class="back" href="../">‹ 雲端店長</a>打卡</div><div class="who">' + esc(me.name) + '・' + esc(v.title) + '</div></header>';
    if (tabs.length > 1) h += '<nav class="tabs">' + tabs.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (S.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</nav>';
    h += ({ punch: vPunch, day: vDay, pending: vPending, month: vMonth, cfg: vCfg }[S.tab] || vPunch)(v);
    h += '</div>';
    $('#root').innerHTML = h;
    Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'), function (b) { b.onclick = function () { S.tab = b.dataset.tab; render(); window.scrollTo(0, 0); }; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-act]'), function (b) { b.onclick = function (e) { e.preventDefault(); ACT[b.dataset.act](b.dataset, b); }; });
    bindAfter();
    tick(); locLine();
  }
  function vPunch(v) {
    var h = '';
    var testing = !v.open;
    if (testing && !v.me.isOwner) h += '<div class="banner">打卡從 ' + md(v.start) + '（' + wd(v.start) + '）開始，到時候再來打就可以了。</div>';
    if (testing && v.me.isOwner) h += '<div class="banner">' + md(v.start) + ' 前只有你能打卡，打的都算測試，可以在「設定」清掉。員工從 ' + md(v.start) + ' 00:00 開始打。</div>';
    if (v.me.isOwner && !v.hasLoc) h += '<div class="banner">還沒設定店家位置，現在打卡不會檢查距離。到店裡時在「設定」按「用我現在的位置」。</div>';
    (v.waitAck || []).forEach(function (r) {
      var e = (r.ed || [])[0] || {};
      h += '<div class="card ack"><h3>老闆修改了你的打卡</h3><div>' + md(r.d) + '（' + wd(r.d) + '）' + (r.k === 'in' ? '上班' : '下班') + '：' + (e.from ? '<s>' + esc(e.from) + '</s> → ' : '補登 ') + '<b>' + esc(e.to || '刪除') + '</b></div>' +
        (e.why ? '<div class="muted">原因：' + esc(e.why) + '</div>' : '') + '<div class="row" style="margin-top:10px"><button class="pri-sm" data-act="ack" data-id="' + r.i + '" data-d="' + r.d + '" data-ok="1">確認沒問題</button><button class="sm" data-act="ack" data-id="' + r.i + '" data-d="' + r.d + '">有疑問</button></div></div>';
    });
    var segTxt = v.segs.length ? v.segs.map(function (g) { return g.a + '–' + g.b; }).join('＋') : '今天沒有排班';
    var nx = v.next, dis = testing && !v.me.isOwner ? ' disabled' : '';
    h += '<div class="card center"><div class="clock" id="clock">--:--:--</div><div class="date" id="cdate"></div><div class="shift">今天的班：<b>' + esc(segTxt) + '</b></div>';
    if (v.todayRecs.length) h += '<div class="chips">' + v.todayRecs.map(function (r) { return '<span class="chip">' + (r.k === 'in' ? '上班 ' : '下班 ') + esc(r.t) + tags(r) + '</span>'; }).join('') + '</div>';
    h += '<div class="btns"><button class="big' + (nx === 'in' ? ' pri' : '') + '" data-act="punch" data-k="in"' + dis + '>上班打卡</button><button class="big' + (nx === 'out' ? ' pri' : '') + '" data-act="punch" data-k="out"' + dis + '>下班打卡</button></div>';
    h += '<div id="loc" class="loc"></div><div class="muted small" style="margin-top:6px">打卡時間以系統時間為準。晚下班時會請你選加班或逗留。</div></div>';
    // 這個月的打卡
    var byD = {}; (v.mine || []).forEach(function (r) { (byD[r.d] = byD[r.d] || []).push(r); });
    var ds = Object.keys(byD).sort().reverse();
    h += '<div class="card"><h3>' + (+v.ym.slice(5)) + ' 月的打卡</h3>';
    if (!ds.length) h += '<div class="muted">這個月還沒有打卡紀錄</div>';
    else h += '<table><tr><th>日期</th><th>上班</th><th>下班</th></tr>' + ds.map(function (d) {
      var L = byD[d].sort(function (a, b) { return a.t.localeCompare(b.t); }), ins = L.filter(function (r) { return r.k === 'in'; }), outs = L.filter(function (r) { return r.k === 'out'; });
      function col(a) { return a.map(function (r) { return (r.v ? '<s>' + esc(r.t) + '</s>' : esc(r.t)) + tags(r); }).join('<br>') || '<span class="muted">—</span>'; }
      return '<tr><td>' + md(d) + '（' + wd(d) + '）</td><td>' + col(ins) + '</td><td>' + col(outs) + '</td></tr>';
    }).join('') + '</table>';
    return h + '</div>';
  }
  function empName(id) { var e = (S.pv.emps || []).filter(function (x) { return x.id === id; })[0]; return e ? e.name : '（已停用）'; }
  function recLine(r, owner) {
    var raw = r.r && r.r.slice(0, 5) !== r.t && !r.v ? ' <span class="muted small">實際按 ' + esc(r.r.slice(0, 5)) + '</span>' : '';
    var last = r.ed && r.ed.length ? r.ed[r.ed.length - 1] : null;
    var log = r.ed && r.ed.length ? '<div class="muted small">' + r.ed.map(function (e) { return esc(e.at.slice(5, 16).replace('-', '/')) + ' ' + esc(e.by) + (e.from ? ' 把 ' + esc(e.from) : ' 補登') + (e.to ? ' 改成 ' + esc(e.to) : ' 刪除') + '（' + esc(e.why) + (e.n ? '，有通知' : '，沒通知') + '）'; }).join('<br>') + '</div>' : '';
    var extra = (r.m !== undefined ? '<span class="muted small"> 離店 ' + r.m + ' 公尺</span>' : '') + (r.cq ? '<div class="small" style="color:var(--bad)">員工的疑問：' + esc(r.cq) + '</div>' : '');
    var acts = owner && !r.v ? '<div class="acts"><button class="sm" data-act="fix" data-id="' + r.i + '" data-d="' + r.d + '">修改</button></div>' : '';
    return '<div class="rec"><div>' + (r.k === 'in' ? '上班 ' : '下班 ') + '<b>' + (r.v ? '<s>' + esc(last ? last.from : r.t) + '</s>' : esc(r.t)) + '</b>' + (r.s ? ' <span class="muted small">排 ' + esc(r.s) + '</span>' : '') + raw + tags(r, true) + extra + log + '</div>' + acts + '</div>';
  }
  function vDay(v) {
    var O = v.me.isOwner, h = '<div class="card"><div class="row"><input type="date" id="dayPick" value="' + esc(v.date) + '" style="flex:1"><button class="sm" data-act="dayGo" data-o="-1">前一天</button><button class="sm" data-act="dayGo" data-o="1">後一天</button></div></div>';
    var by = {}; v.day.forEach(function (r) { (by[r.e] = by[r.e] || []).push(r); });
    var ids = v.emps.map(function (e) { return e.id; }).filter(function (id) { return by[id] || v.daySched[id]; });
    Object.keys(by).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
    h += '<div class="card"><h3>' + md(v.date) + '（' + wd(v.date) + '）</h3>';
    if (!ids.length) h += '<div class="muted">這天沒有人排班，也沒有打卡</div>';
    ids.forEach(function (id) {
      var L = (by[id] || []).sort(function (a, b) { return a.t.localeCompare(b.t); });
      h += '<div class="emp"><div class="row" style="justify-content:space-between"><div><span class="nm">' + esc(empName(id)) + '</span> <span class="muted small">' + (v.daySched[id] ? '排 ' + esc(v.daySched[id]) : '沒排班') + '</span></div>' + (O ? '<button class="sm" data-act="add" data-e="' + id + '">補登</button>' : '') + '</div>';
      h += L.length ? L.map(function (r) { return recLine(r, O); }).join('') : '<div class="muted small" style="padding:6px 0">還沒有打卡</div>';
      h += '</div>';
    });
    return h + '</div>';
  }
  function vPending(v) {
    var O = v.me.isOwner, h = '<div class="card"><h3>待處理</h3>';
    if (!v.pending.length) return h + '<div class="muted">目前沒有要處理的打卡</div></div>';
    v.pending.forEach(function (r) {
      h += '<div class="emp"><div><span class="nm">' + esc(empName(r.e)) + '</span> <span class="muted small">' + md(r.d) + '（' + wd(r.d) + '）</span></div>' + recLine(r, O);
      var b = '';
      if (r.o && r.o.s === 'pending') b += '<button class="pri-sm" data-act="ok" data-what="ot" data-id="' + r.i + '" data-d="' + r.d + '" data-ok="1">核准' + (r.k === 'in' ? '提早上工' : '加班') + '</button><button class="sm" data-act="ok" data-what="ot" data-id="' + r.i + '" data-d="' + r.d + '">不核准</button>';
      if (r.lc === 'pending') b += '<button class="pri-sm" data-act="ok" data-what="loc" data-id="' + r.i + '" data-d="' + r.d + '" data-ok="1">確認人在店裡</button><button class="sm" data-act="ok" data-what="loc" data-id="' + r.i + '" data-d="' + r.d + '">不通過</button>';
      if (b) h += '<div class="row">' + b + '</div>';
      h += '</div>';
    });
    return h + '</div>';
  }
  function vMonth(v) {
    var h = '<div class="card"><div class="row"><input type="month" id="ymPick" value="' + esc(v.ym) + '" style="flex:1"><button class="sm" data-act="csv">下載明細</button></div><div class="muted small" style="margin-top:8px">工時用認定時間算（上班到下班，沒扣休息）。12 月的薪資仍用 Shiftee 的工時，這裡先拿來對照。</div></div>';
    h += '<div class="card"><table><tr><th>姓名</th><th class="num">天數</th><th class="num">工時</th><th class="num">核准加班</th><th class="num">遲到</th><th class="num">沒打下班</th></tr>';
    v.emps.forEach(function (e) {
      var x = v.sum[e.id]; if (!x || (!x.days && !x.late)) return;
      h += '<tr><td>' + esc(e.name) + '</td><td class="num">' + x.days + '</td><td class="num">' + (Math.round(x.min / 6) / 10) + '</td><td class="num">' + (x.ot ? x.ot + ' 分<br><span class="muted small">' + x.otH + ' 時</span>' : '—') + '</td><td class="num">' + (x.late || '—') + '</td><td class="num">' + (x.open || '—') + '</td></tr>';
    });
    return h + '</table></div>';
  }
  function vCfg(v) {
    var c = v.cfg || {}, P = c.push || {};
    var h = '<div class="card"><h3>店家位置</h3>' + (v.hasLoc ? '<div>已設定（' + c.lat + ', ' + c.lng + '）</div>' : '<div class="muted">還沒設定，現在打卡不會檢查距離</div>') +
      '<div class="row" style="margin-top:10px"><button class="pri-sm" data-act="here">用我現在的位置</button>' + (v.hasLoc ? '<button class="sm" data-act="clearLoc">取消位置檢查</button>' : '') + '</div><div class="muted small" style="margin-top:6px">請人在店裡時按，手機要允許這個網頁使用位置。</div>' +
      '<label>離店多遠內可以打卡（公尺）</label><input type="number" id="cRadius" value="' + esc(c.radius) + '" min="30" max="2000"></div>';
    h += '<div class="card"><h3>打卡規則</h3><div class="muted small">這些只有你看得到，員工畫面不會顯示。</div>' +
      '<div class="grid2"><div><label>比排班早幾分鐘以上，問「確定上工」</label><input type="number" id="cEarly" value="' + esc(c.earlyAsk) + '" min="1"></div><div><label>晚幾分鐘以上標遲到（不扣錢）</label><input type="number" id="cLate" value="' + esc(c.lateMin) + '" min="1"></div>' +
      '<div><label>晚下班幾分鐘內算準時</label><input type="number" id="cGrace" value="' + esc(c.grace) + '" min="0"></div><div><label>晚下班幾分鐘以上，問加班或逗留</label><input type="number" id="cAsk" value="' + esc(c.askMin) + '" min="1"></div></div>' +
      '<div class="muted small" style="margin-top:6px">中間這段（例如晚 6～9 分鐘）算逗留，不問也不算加班。</div>' +
      '<label>加班怎麼算</label><label class="inl"><input type="radio" name="otm" value="custom"' + (c.otMode !== 'law' ? ' checked' : '') + '>用換算表</label><label class="inl"><input type="radio" name="otm" value="law"' + (c.otMode === 'law' ? ' checked' : '') + '>照實際分鐘（勞基法）</label>' +
      '<table id="otT"><tr><th>從（分）</th><th>到（分）</th><th>算幾小時</th></tr>' + (c.otTable || []).map(function (r) { return '<tr><td><input type="number" value="' + r[0] + '"></td><td><input type="number" value="' + r[1] + '"></td><td><input type="number" step="0.25" value="' + r[2] + '"></td></tr>'; }).join('') +
      '<tr><td><input type="number" placeholder="新增"></td><td><input type="number"></td><td><input type="number" step="0.25"></td></tr></table><div class="muted small">超過最後一段：分鐘 ÷ 60。要刪一段就把那列清空。</div></div>';
    h += '<div class="card"><h3>LINE 小幫手推播</h3><label class="inl"><input type="checkbox" id="pNeed"' + (P.need ? ' checked' : '') + '>需要處理的馬上推（提早上工、加班、遲到、定位、員工有疑問）</label>' +
      '<label class="inl"><input type="checkbox" id="pDaily"' + (P.daily ? ' checked' : '') + '>每晚一則總整理</label><div class="row"><span class="muted small">總整理時間</span><input type="time" id="pAt" value="' + esc(c.dailyAt || '22:30') + '" style="width:auto"></div>' +
      '<label class="inl"><input type="checkbox" id="pEvery"' + (P.every ? ' checked' : '') + '>每次打卡都推（免費額度很快會用完）</label><div class="muted small">要先在雲端店長的系統設定打開 LINE 小幫手推播。</div></div>';
    h += '<div class="card"><h3>開始日期與網址</h3><label>員工從哪天開始打卡</label><input type="date" id="cStart" value="' + esc(c.start || '') + '"><label>打卡頁網址（放在每晚總整理裡）</label><input id="cUrl" value="' + esc(c.url || location.href.split('#')[0].split('?')[0]) + '"></div>';
    h += '<div class="card"><button class="pri-sm" data-act="saveCfg" style="width:100%;padding:12px">儲存設定</button></div>';
    h += '<div class="card"><h3>測試打卡</h3><div class="muted small">' + md(v.start || v.today) + ' 前你打的卡都算測試，正式開始前可以一次清掉。</div><button class="danger-sm" data-act="clearTest" style="margin-top:8px">清除測試打卡</button></div>';
    return h;
  }
  function bindAfter() {
    var dp = $('#dayPick'); if (dp) dp.onchange = function () { S.date = dp.value; refresh(); };
    var yp = $('#ymPick'); if (yp) yp.onchange = function () { S.ym = yp.value; refresh(); };
  }
  function tick() {
    var c = $('#clock'); if (!c) return; var x = tpe(serverNow()); c.textContent = x.slice(11, 19);
    var d = $('#cdate'); if (d) d.textContent = (+x.slice(5, 7)) + ' 月 ' + (+x.slice(8, 10)) + ' 日（' + wd(x.slice(0, 10)) + '）';
  }

  /* ---------- 彈出視窗 ---------- */
  function sheet(html, bind) { var m = $('#modal'); m.innerHTML = '<div class="sheet">' + html + '</div>'; m.hidden = false; m.onclick = function (e) { if (e.target === m) close(); }; if (bind) bind(m); }
  function close() { var m = $('#modal'); m.hidden = true; m.innerHTML = ''; }

  async function doPunch(kind, choice) {
    if (S.busy) return; S.busy = true;
    var btns = document.querySelectorAll('.big'); Array.prototype.forEach.call(btns, function (b) { b.disabled = true; });
    var pl = { kind: kind };
    if (S.pv.hasLoc) { var p = await getPos(); if (p) { pl.lat = p.latitude; pl.lng = p.longitude; pl.acc = Math.round(p.accuracy); } else pl.locErr = S.posErr || 'fail'; }
    if (choice) pl.choice = choice;
    var r = await call('punch', pl, true); S.busy = false;
    if (!take(r)) { render(); return; }
    var res = r.result || {};
    if (res.ask === 'early') {
      render();
      return sheet('<h3>比排班時間早</h3><div>你今天排 <b>' + esc(res.sch) + '</b> 上班，現在 ' + esc(res.now) + '。</div><div class="muted" style="margin-top:6px">確定要現在開始上工嗎？</div><div class="acts"><button class="pri-sm" id="aStart">確定上工 ✅</button><button class="sm" id="aNot">還沒上工</button></div>', function () {
        $('#aStart').onclick = function () { close(); doPunch(kind, 'start'); };
        $('#aNot').onclick = function () { close(); doPunch(kind, 'notyet'); };
      });
    }
    if (res.ask === 'late') {
      render();
      return sheet('<h3>晚下班了</h3><div>你今天排到 <b>' + esc(res.sch) + '</b>，現在 ' + esc(res.now) + '。</div><div class="muted" style="margin-top:6px">主管有請你加班嗎？</div><div class="acts"><button class="pri-sm" id="aOt">主管有請我加班</button><button class="sm" id="aStay">只是逗留，沒有加班</button></div>', function () {
        $('#aOt').onclick = function () { close(); doPunch(kind, 'ot'); };
        $('#aStay').onclick = function () { close(); doPunch(kind, 'stay'); };
      });
    }
    if (res.blocked) { render(); return toast('好，等 ' + res.sch + ' 再來打卡'); }
    if (res.done) {
      var rc = res.rec || {}, note = '';
      if (rc.o && rc.o.s === 'pending') note = '，已送主管確認';
      else if (rc.lc === 'pending') note = '，定位會送主管確認';
      if (rc.f && rc.f.indexOf('late') >= 0) note += '（記為遲到）';
      toast((kind === 'in' ? '上班' : '下班') + '打卡成功 ' + rc.t + note);
    }
    render();
  }
  var REASONS = ['忘記打卡', '打錯（上下班按反）', '手機或系統問題', '實際上工時間不同', '其他'];
  function reasonHtml() { return '<label>原因</label><select id="fWhy">' + REASONS.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select><input id="fWhy2" placeholder="補充說明（選「其他」一定要填）" style="margin-top:6px">' +
    '<label>要通知員工嗎？</label><label class="inl"><input type="radio" name="fN" value="1" checked>通知員工，附上原因請他確認</label><label class="inl"><input type="radio" name="fN" value="0">不通知（員工只看到改後的時間）</label>'; }
  function readReason() { var a = $('#fWhy').value, b = $('#fWhy2').value.trim(); if (a === '其他' && !b) return null; return b ? (a === '其他' ? b : a + '：' + b) : a; }
  function findRec(id) { var all = [].concat(S.pv.day || [], S.pv.pending || [], S.pv.monthRecs || []); return all.filter(function (r) { return r.i === id; })[0]; }

  var ACT = {
    punch: function (d) { doPunch(d.k); },
    ack: function (d) {
      if (d.ok) return send('punchAck', { ym: d.d.slice(0, 7), id: d.id, ok: true }, '已確認');
      sheet('<h3>有疑問</h3><div class="muted">寫下哪裡不對，老闆會收到。</div><textarea id="qMsg" rows="3" style="margin-top:8px"></textarea><div class="acts"><button class="pri-sm" id="qGo">送出</button><button class="sm" id="qNo">取消</button></div>', function () {
        $('#qNo').onclick = close; $('#qGo').onclick = function () { var msg = $('#qMsg').value.trim(); close(); send('punchAck', { ym: d.d.slice(0, 7), id: d.id, ok: false, msg: msg }, '已送出，老闆會看到'); };
      });
    },
    dayGo: function (d) { var x = new Date(S.pv.date + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + (+d.o)); S.date = x.toISOString().slice(0, 10); refresh(); },
    ok: function (d) { send('punchOk', { ym: d.d.slice(0, 7), id: d.id, what: d.what, ok: !!d.ok }, d.ok ? '已核准' : '已標為不核准'); },
    fix: function (d) {
      var r = findRec(d.id); if (!r) return;
      sheet('<h3>修改 ' + esc(empName(r.e)) + ' ' + md(r.d) + (r.k === 'in' ? ' 上班' : ' 下班') + '</h3><div class="muted small">原始打卡 ' + esc(r.r || '（補登）') + '，會一直留著，修改紀錄只有你看得到。</div><label>改成幾點</label><input type="time" id="fT" value="' + esc(r.t) + '">' + reasonHtml() +
        '<div class="acts"><button class="pri-sm" id="fGo">儲存修改</button><button class="danger-sm" id="fDel">刪除這筆（原始紀錄會保留）</button><button class="sm" id="fNo">取消</button></div><div id="fErr" class="err-text"></div>', function () {
        $('#fNo').onclick = close;
        function go(del) { var why = readReason(); if (!why) { $('#fErr').textContent = '請填補充說明'; return; } var t = $('#fT').value; close(); send('punchFix', { ym: r.d.slice(0, 7), id: r.i, t: t || r.t, why: why, notify: $('input[name=fN]:checked') ? $('input[name=fN]:checked').value === '1' : true, del: del }, del ? '已刪除' : '已修改'); }
        $('#fGo').onclick = function () { go(false); }; $('#fDel').onclick = function () { go(true); };
      });
    },
    add: function (d) {
      sheet('<h3>補登 ' + esc(empName(d.e)) + '</h3><div class="grid2"><div><label>日期</label><input type="date" id="aD" value="' + esc(S.pv.date) + '"></div><div><label>時間</label><input type="time" id="aT"></div></div><label>上班還是下班</label><select id="aK"><option value="in">上班</option><option value="out">下班</option></select>' + reasonHtml() +
        '<div class="acts"><button class="pri-sm" id="aGo">補登</button><button class="sm" id="aNo">取消</button></div><div id="fErr" class="err-text"></div>', function () {
        $('#aNo').onclick = close;
        $('#aGo').onclick = function () { var why = readReason(), t = $('#aT').value; if (!t) { $('#fErr').textContent = '請填時間'; return; } if (!why) { $('#fErr').textContent = '請填補充說明'; return; } close();
          send('punchAdd', { empId: d.e, date: $('#aD').value, kind: $('#aK').value, t: t, why: why, notify: $('input[name=fN]:checked').value === '1' }, '已補登'); };
      });
    },
    csv: function () {
      var v = S.pv, rows = [['日期', '姓名', '上班或下班', '認定時間', '實際按下', '排班時間', '標記', '加班分鐘', '加班狀態', '修改紀錄']];
      (v.monthRecs || []).slice().sort(function (a, b) { return (a.d + empName(a.e) + a.t).localeCompare(b.d + empName(b.e) + b.t); }).forEach(function (r) {
        rows.push([r.d, empName(r.e), r.k === 'in' ? '上班' : '下班', r.t, r.r || '', r.s || '', (r.f || []).map(function (f) { return (TAG[f] || [f])[0]; }).join('、') + (r.x ? '、測試' : ''), r.o ? r.o.m : '', r.o ? ({ pending: '待核准', ok: '已核准', no: '未核准' })[r.o.s] : '',
          (r.ed || []).map(function (e) { return e.at + ' ' + e.by + ' ' + (e.from || '補登') + '→' + (e.to || '刪除') + '（' + e.why + '）'; }).join('；')]);
      });
      var csv = '\ufeff' + rows.map(function (r) { return r.map(function (x) { x = String(x == null ? '' : x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(','); }).join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = '打卡明細_' + v.ym + '.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500);
    },
    here: async function (d, b) {
      b.disabled = true; b.textContent = '定位中…'; S.posAt = 0; var p = await getPos(); b.disabled = false; b.textContent = '用我現在的位置';
      if (!p) return toast('抓不到定位，請允許這個網頁使用位置再試一次', true);
      if (p.accuracy > 100) toast('現在定位誤差約 ' + Math.round(p.accuracy) + ' 公尺，建議到靠窗或門口再按一次');
      send('punchCfg', { cfg: { lat: p.latitude, lng: p.longitude } }, '店家位置已設定（誤差約 ' + Math.round(p.accuracy) + ' 公尺）');
    },
    clearLoc: function () { send('punchCfg', { cfg: { loc: 'clear' } }, '已取消位置檢查'); },
    saveCfg: function () {
      var tb = []; Array.prototype.forEach.call(document.querySelectorAll('#otT tr'), function (tr, i) { if (!i) return; var x = tr.querySelectorAll('input'); if (x[0].value === '' || x[1].value === '' || x[2].value === '') return; tb.push([+x[0].value, +x[1].value, +x[2].value]); });
      var m = $('input[name=otm]:checked');
      send('punchCfg', { cfg: { radius: $('#cRadius').value, earlyAsk: $('#cEarly').value, lateMin: $('#cLate').value, grace: $('#cGrace').value, askMin: $('#cAsk').value, otMode: m ? m.value : 'custom', otTable: tb,
        push: { need: $('#pNeed').checked, daily: $('#pDaily').checked, every: $('#pEvery').checked }, dailyAt: $('#pAt').value, start: $('#cStart').value, url: $('#cUrl').value.trim() } }, '設定已儲存');
    },
    clearTest: function () {
      sheet('<h3>清除測試打卡？</h3><div class="muted">只會清掉開始日期前、標「測試」的打卡，員工正式的打卡不會動。</div><div class="acts"><button class="danger-sm" id="cGo">清除</button><button class="sm" id="cNo">取消</button></div>', function () {
        $('#cNo').onclick = close; $('#cGo').onclick = function () { close(); send('punchClearTest', {}, null); };
      });
    }
  };
  async function send(action, payload, okMsg) {
    var r = await call(action, Object.assign({ date: S.date, ym: S.ym }, payload), true);
    if (!take(r)) return render();
    if (action === 'punchClearTest') toast('已清除 ' + ((r.result && r.result.n) || 0) + ' 筆測試打卡'); else if (okMsg) toast(okMsg);
    render();
  }

  /* ---------- 開始 ---------- */
  function start() {
    var dev = ls('lm_dev'); S.token = ls('punch_tok') || (typeof dev === 'string' ? dev : null);
    try { if (!S.token) S.token = sessionStorage.getItem('leave_token'); } catch (e) {}
    if (!S.token) loginScreen(); else refresh();
    watchPos();
    setInterval(tick, 1000);
    setInterval(function () { if (document.visibilityState === 'visible' && !S.busy && $('#modal').hidden) refresh(true); }, 60000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') refresh(true); });
  }
  start();
})();
