/* 常見問題小視窗：按鈕問答，答案事先寫好，不能打字、不用 AI。 */
(function () {
  var LINE = 'https://lin.ee/LNFG0MX';
  var CATS = [
    { name: '系統怎麼選、多少錢', qs: [
      { q: '三個系統差在哪？', a: '有開店、要排班，用雲端店長；想看店裡的損益和營業稅，再加購雲端會計。沒有開店的接案者、工作室和一人公司，用雲端記帳本。',
        links: [['雲端店長介紹', '/cloud-manager/'], ['雲端記帳本介紹', '/cloud-books/']] },
      { q: '雲端店長多少錢？', a: '買斷不收月費。基礎版 NT$1,899，完整版 NT$2,699（多了薪資、勞健保和年終試算）。第 2、3 間店每間加 NT$599，4 間以上升級連鎖版 NT$4,699。',
        links: [['看方案與價格', '/cloud-manager/#price']] },
      { q: '雲端會計怎麼買？', a: '雲端會計是雲端店長的加購分頁，NT$299，要先裝雲端店長。在雲端店長的付款頁選加購，付完就開通。',
        links: [['雲端會計介紹', '/cloud-accounting/']] },
      { q: '雲端記帳本多少錢？', a: '買斷付一次。記帳版 NT$399；記帳＋會計的完整版 NT$799。先買記帳版，之後補 NT$400 就能升級，記過的帳都會算進去。',
        links: [['雲端記帳本介紹', '/cloud-books/#price']] },
      { q: '要付月費嗎？', a: '不用，都是買斷。系統裝在你自己的 Google 帳號，Google 也不另外收費。雲端店長購買後兩年內免費更新，之後想再收到新功能，NT$800 延兩年，不延展也能一直用。',
        links: [['看方案與價格', '/cloud-manager/#price']] }
    ]},
    { name: '試用、購買、安裝', qs: [
      { q: '怎麼免費試用？', a: '有兩種。想先看看畫面，打開免安裝試用就能點，裡面是範例資料。想用自己的資料試，在介紹頁按「免費試用 7 天」填你的 Gmail，安裝檔和教學會馬上寄給你，所有功能都開放，不用綁卡。',
        links: [['雲端店長免安裝試用', '/cloud-manager/demo/'], ['雲端記帳本免安裝試用', '/cloud-books/demo/']] },
      { q: '試用 7 天到了會怎樣？', a: '不會自動扣款，試用期記的資料都會留著。喜歡的話在系統裡按購買，付款後就能繼續用，不用重新記。',
        links: [['雲端店長方案', '/cloud-manager/#price'], ['雲端記帳本方案', '/cloud-books/#price']] },
      { q: '怎麼付款？', a: '都用綠界付款，信用卡、ATM 轉帳或超商代碼都可以。雲端店長在系統裡直接付；雲端記帳本在官網按「用綠界購買」，付款時填要安裝的 Gmail。',
        links: [['雲端店長方案', '/cloud-manager/#price'], ['雲端記帳本方案', '/cloud-books/#price']] },
      { q: '不太會用電腦，裝得起來嗎？', a: '可以。安裝是複製一份範本到你的 Google 帳號，照圖文教學一步一步做，用電腦做一次大約 10 分鐘，之後用手機就好。卡住了 LINE 問我。',
        links: [] }
    ]},
    { name: '資料與報稅', qs: [
      { q: '資料存在哪裡？', a: '存在你自己 Google 帳號的雲端硬碟，每天自動備份，不會放在別人的伺服器上，我也看不到你的帳。',
        links: [] },
      { q: '算出來的稅可以直接拿去報嗎？', a: '這是依你記的帳做的試算，讓你先知道大概要繳多少、什麼時候繳。實際金額以國稅局的稅單和申報結果為準，有特殊情況請交給記帳士或會計師確認。',
        links: [['小規模營業人營業稅怎麼算？', '/qa/small-business-vat/']] },
      { q: '排班有照勞基法嗎？', a: '雲端店長內建七休一、特休天數、國定假日和換班間隔 11 小時的檢查，用來協助排班和提醒。實際仍以勞動契約、工作規則與主管機關的規定為準。',
        links: [['員工排休要符合勞基法哪些規定？', '/qa/labor-law-day-off-rules/']] }
    ]},
    { name: 'AI 工作流、美業預約、選物店', qs: [
      { q: 'AI 工作流教學怎麼買、怎麼看？', a: 'NT$590，買一次一直看得到，之後新增的篇章也看得到。用綠界付款，結帳時填你登入 Notion 的 email，付款後我會分享給你，你會收到 Notion 的邀請信。',
        links: [['AI 工作流介紹', '/ai-workflow/']] },
      { q: '睫毛、皮膚管理怎麼預約？', a: '直接到線上預約系統選時段，一次可以約好幾個。有問題再加 LINE 官方帳號 @514hroag 問我。',
        links: [['線上預約', '/book/'], ['加 LINE 問我', LINE]] },
      { q: '線上選物店賣什麼？', a: 'BANHADA 睫毛產品、19naaaail 穿戴甲、美甲材料用品和 3D 列印小物。',
        links: [['去逛逛', 'https://banhada-tw.gogoshopapp.com']] }
    ]}
  ];
  var HELLO = '嗨，我是 Annmi。點下面的問題，答案馬上跳出來。';
  var HUMAN = '找不到答案？加 LINE 官方帳號 @514hroag 直接問我，系統、課程、合作和預約都可以問。';

  var css = '' +
  '.faqfab{width:58px;height:58px;border-radius:50%;border:0;background:#17141c;color:#fff;font:900 15px/1 "ZevHeiTC-N Web","PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(23,20,28,.22);display:flex;align-items:center;justify-content:center;padding:0}' +
  '.faqfab:focus-visible{outline:3px solid #7b1fd1;outline-offset:3px}' +
  '.faqfab[aria-expanded="true"]{background:#7b1fd1}' +
  '.faqbox{position:fixed;z-index:31;right:max(16px,env(safe-area-inset-right,0px));width:360px;max-width:calc(100vw - 32px);height:min(540px,70vh);background:#fff;color:#17141c;border:1.5px solid #e6e1ea;border-radius:18px;box-shadow:0 12px 36px rgba(23,20,28,.18);display:flex;flex-direction:column;overflow:hidden;font:15px/1.6 "ZevHeiTC-N Web","PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif}' +
  '.faqbox[hidden]{display:none}' +
  '.faqbox *{box-sizing:border-box}' +
  '.faqhd{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px 12px 18px;border-bottom:1.5px solid #e6e1ea}' +
  '.faqhd b{font-size:16px;font-weight:900}.faqhd small{display:block;font-size:12px;color:#55505e;font-weight:500}' +
  '.faqx{width:40px;height:40px;border:0;background:none;font-size:24px;line-height:1;color:#55505e;cursor:pointer;border-radius:10px}' +
  '.faqx:focus-visible,.faqbox button:focus-visible,.faqbox a:focus-visible{outline:3px solid #7b1fd1;outline-offset:2px}' +
  '.faqlog{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#faf8f5;overscroll-behavior:contain}' +
  '.faqmsg{max-width:86%;padding:9px 13px;border-radius:14px;white-space:pre-line;margin:0}' +
  '.faqmsg.bot{align-self:flex-start;background:#fff;border:1.5px solid #e6e1ea;border-top-left-radius:4px}' +
  '.faqmsg.me{align-self:flex-end;background:#17141c;color:#fff;border-top-right-radius:4px}' +
  '.faqopts{display:flex;flex-wrap:wrap;gap:8px}' +
  '.faqopts button,.faqopts a{font:inherit;font-size:14px;font-weight:800;min-height:40px;padding:6px 14px;border-radius:999px;border:1.5px solid #7b1fd1;background:#fff;color:#7b1fd1;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;text-align:left;line-height:1.35}' +
  '.faqopts a.go{background:#7b1fd1;color:#fff}' +
  '.faqopts .human{border-color:#06c755;color:#058a3c}' +
  '.faqopts a.line{background:#06c755;border-color:#06c755;color:#fff}' +
  '.faqopts .back{border-color:#e6e1ea;color:#55505e}' +
  '.faqopts button:disabled{display:none}' +
  '.faqopts:not(:has(a,button:enabled)){display:none}' +
  '@media(max-width:600px){.faqfab{width:52px;height:52px;font-size:14px}.faqbox{left:10px;right:10px;width:auto;max-width:none;height:min(520px,68vh)}}' +
  '@media print{.faqfab,.faqbox{display:none}}';

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function init() {
    var fabs = document.querySelector('.fabs');
    if (!fabs || document.querySelector('.faqfab')) return;
    var st = el('style'); st.textContent = css; document.head.appendChild(st);

    var btn = el('button', 'faqfab', '問答');
    btn.type = 'button';
    btn.setAttribute('aria-label', '常見問題');
    btn.setAttribute('title', '常見問題');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'faqbox');
    fabs.insertBefore(btn, fabs.firstChild);

    var box = el('div', 'faqbox'); box.id = 'faqbox'; box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '常見問題');
    var hd = el('div', 'faqhd');
    var tt = el('div'); tt.appendChild(el('b', null, '常見問題')); tt.appendChild(el('small', null, '答案都是 Annmi 事先寫好的'));
    var x = el('button', 'faqx', '×'); x.type = 'button'; x.setAttribute('aria-label', '關閉');
    hd.appendChild(tt); hd.appendChild(x);
    var log = el('div', 'faqlog'); log.setAttribute('aria-live', 'polite');
    box.appendChild(hd); box.appendChild(log);
    document.body.appendChild(box);

    function down() { log.scrollTop = log.scrollHeight; }
    function say(text, who) { log.appendChild(el('p', 'faqmsg ' + (who || 'bot'), text)); }
    function opts(list) {
      var w = el('div', 'faqopts');
      list.forEach(function (o) {
        var b;
        if (o.href) {
          b = el('a', o.cls || 'go', o.label); b.href = o.href;
          if (/^https?:/.test(o.href)) { b.target = '_blank'; b.rel = 'noopener'; }
        } else {
          b = el('button', o.cls || '', o.label); b.type = 'button';
          b.addEventListener('click', function () { w.querySelectorAll('button').forEach(function (z) { z.disabled = true; }); o.fn(); });
        }
        w.appendChild(b);
      });
      log.appendChild(w); down();
    }
    function human() { return { label: '問真人', cls: 'human', fn: function () { say('問真人', 'me'); say(HUMAN); opts([{ label: '打開 LINE 官方帳號', href: LINE, cls: 'line' }, { label: '看其他問題', cls: 'back', fn: menu }]); } }; }
    function menu() {
      say('想問哪一類？');
      opts(CATS.map(function (c) { return { label: c.name, fn: function () { cat(c); } }; }).concat([human()]));
    }
    function cat(c) {
      say(c.name, 'me'); say('想問哪一題？');
      opts(c.qs.map(function (q) { return { label: q.q, fn: function () { ans(c, q); } }; }).concat([{ label: '看其他分類', cls: 'back', fn: menu }, human()]));
    }
    function ans(c, q) {
      say(q.q, 'me'); say(q.a);
      var l = q.links.map(function (k) { return { label: k[0], href: k[1], cls: k[1] === LINE ? 'line' : 'go' }; });
      opts(l.concat([{ label: '同一類的其他問題', cls: 'back', fn: function () { cat(c); } }, { label: '看其他分類', cls: 'back', fn: menu }, human()]));
    }
    var started = false;
    function place() {
      var r = fabs.getBoundingClientRect();
      box.style.bottom = Math.max(10, window.innerHeight - r.top + 10) + 'px';
    }
    function open() {
      box.hidden = false; btn.setAttribute('aria-expanded', 'true');
      fabs.classList.add('open'); fabs.classList.remove('off');
      if (!started) { started = true; say(HELLO); menu(); }
      place(); down();
      var f = log.querySelector('.faqopts:last-child button, .faqopts:last-child a'); if (f) f.focus();
    }
    function close() { box.hidden = true; btn.setAttribute('aria-expanded', 'false'); fabs.classList.remove('open'); btn.focus(); }
    btn.addEventListener('click', function () { box.hidden ? open() : close(); });
    x.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
    addEventListener('resize', function () { if (!box.hidden) place(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
