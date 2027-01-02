/* 後台兩步驗證：工作室後台、商店後台、IG 自動回覆共用
   登入後如果還沒過兩步驗證，就先請你輸入手機上的 6 位數驗證碼；第一次用會先帶你綁定手機 */
(() => {
  const css = `#imfa{position:fixed;inset:0;z-index:2147483000;background:#fff;color:#111;overflow:auto;-webkit-overflow-scrolling:touch}
#imfa .b{max-width:420px;margin:0 auto;padding:48px 24px 40px}
#imfa .en{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#666;margin:0 0 6px}
#imfa h2{font-size:24px;line-height:1.35;font-weight:700;margin:0 0 10px}
#imfa p{font-size:15px;line-height:1.7;margin:0 0 14px}
#imfa .m{color:#666;font-size:14px}
#imfa .st{border-top:1px solid #111;padding-top:16px;margin-top:20px}
#imfa .n{font-size:12px;letter-spacing:.12em;color:#666;margin:0 0 6px}
#imfa a.bt,#imfa button.bt{display:block;width:100%;box-sizing:border-box;background:#111;color:#fff;border:0;border-radius:0;padding:15px;font:inherit;font-size:16px;text-align:center;text-decoration:none;cursor:pointer}
#imfa button.bt[disabled]{opacity:.5}
#imfa button.ln{background:none;border:0;padding:8px 0;font:inherit;font-size:14px;color:#666;text-decoration:underline;cursor:pointer}
#imfa img{display:block;width:180px;height:180px;margin:6px 0 10px;border:1px solid #ddd}
#imfa code{display:block;word-break:break-all;font-size:14px;letter-spacing:.08em;border:1px solid #111;padding:10px;margin:0 0 8px;user-select:all;-webkit-user-select:all}
#imfa input{display:block;width:100%;box-sizing:border-box;border:1px solid #111;border-radius:0;padding:14px;font:inherit;font-size:24px;letter-spacing:.4em;text-align:center;margin:0 0 12px;background:#fff;color:#111}
#imfa .er{color:#c00;font-size:14px;min-height:1.4em;margin:0 0 10px}
#imfa details{margin-top:8px}#imfa summary{font-size:14px;color:#666;cursor:pointer}`;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const aal = (t) => { try { const p = t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"); return JSON.parse(decodeURIComponent(escape(atob(p + "===".slice((p.length + 3) % 4))))).aal || ""; } catch (e) { return ""; } };
  async function api(c, method, path, body) {
    let r; try { r = await fetch(c.U + path, { method, headers: { apikey: c.K, Authorization: "Bearer " + c.get().at, "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }); } catch (e) { throw Error("連不上網路，請再試一次"); }
    const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { /* 不是 JSON */ }
    if (!r.ok) { const e = Error((j && (j.msg || j.message || j.error_description)) || "出了點問題，請再試一次"); e.status = r.status; e.code = j && (j.error_code || j.code); throw e; }
    return j;
  }
  const why = (e) => ({ mfa_verification_failed: "驗證碼不對，請輸入手機上最新的 6 位數。", mfa_challenge_expired: "等太久了，請再輸入一次最新的驗證碼。", over_request_rate_limit: "試太多次了，請過幾分鐘再試。" })[e.code] || e.message;
  const off = (e) => /mfa_totp_(enroll|verify)_not_enabled|mfa_.*disabled/.test(e.code || "") || /not enabled|disabled/i.test(e.message || "");
  function box(html) { let d = document.getElementById("imfa"); if (!d) { const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s); d = document.createElement("div"); d.id = "imfa"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); document.body.appendChild(d); } d.innerHTML = '<div class="b">' + html + "</div>"; return d; }
  const shut = () => { const d = document.getElementById("imfa"); if (d) d.remove(); };
  const codeBox = '<input id="imfa-c" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" placeholder="000000" aria-label="6 位數驗證碼"><p class="er" id="imfa-e" role="status"></p><button class="bt" id="imfa-ok">確認</button><p style="margin-top:14px"><button class="ln" id="imfa-out">登出</button></p>';

  /* 回傳 true：已經通過兩步驗證；false：登出了 */
  async function ensure(c) {
    if (!c.get()) return false;
    if (Date.now() > c.get().ex) await c.fresh();
    if (aal(c.get().at) === "aal2") return true;
    const u = await api(c, "GET", "/auth/v1/user");
    const L = (u && u.factors) || [], ok = L.find((f) => f.factor_type === "totp" && f.status === "verified");
    return new Promise((done) => {
      const out = () => { shut(); fetch(c.U + "/auth/v1/logout", { method: "POST", headers: { apikey: c.K, Authorization: "Bearer " + c.get().at } }).catch(() => {}); c.out(); done(false); };
      const wire = (fid) => {
        const inp = document.getElementById("imfa-c"), er = document.getElementById("imfa-e"), b = document.getElementById("imfa-ok");
        document.getElementById("imfa-out").onclick = out;
        const go = async () => {
          const code = inp.value.replace(/\D/g, ""); if (code.length !== 6) { er.textContent = "請輸入 6 位數驗證碼。"; return; }
          b.disabled = true; er.textContent = "請稍等…";
          try { const ch = await api(c, "POST", "/auth/v1/factors/" + fid + "/challenge", {}); const j = await api(c, "POST", "/auth/v1/factors/" + fid + "/verify", { challenge_id: ch.id, code }); c.set(j); shut(); done(true); }
          catch (e) { er.textContent = why(e); b.disabled = false; inp.value = ""; inp.focus(); }
        };
        b.onclick = go; inp.oninput = () => { if (inp.value.replace(/\D/g, "").length === 6) go(); };
        setTimeout(() => inp.focus(), 50);
      };
      if (ok) {
        box('<p class="en">Two-step</p><h2>輸入驗證碼</h2><p class="m">打開 iPhone 的「密碼」App（或你綁定的驗證 App），輸入「IMMII 後台」的 6 位數驗證碼。</p>' + codeBox);
        wire(ok.id); return;
      }
      (async () => {
        try {
          // 之前沒綁完的先清掉，再重新產生一組
          for (const f of L) if (f.status !== "verified") await api(c, "DELETE", "/auth/v1/factors/" + f.id).catch(() => {});
          const f = await api(c, "POST", "/auth/v1/factors", { factor_type: "totp", issuer: "IMMII 後台", friendly_name: "手機 " + new Date().toISOString().slice(0, 16) });
          const qr = f.totp && f.totp.qr_code ? (/^data:/.test(f.totp.qr_code) ? f.totp.qr_code : "data:image/svg+xml;utf8," + encodeURIComponent(f.totp.qr_code)) : "";
          box('<p class="en">Two-step</p><h2>先綁定手機的兩步驗證</h2><p>以後登入後台，除了密碼，還要輸入手機上每 30 秒換一次的 6 位數驗證碼。別人就算知道你的密碼也登不進來。</p>' +
            '<div class="st"><p class="n">STEP 1</p><p>在這支 iPhone 上，按下面的按鈕，把驗證碼加到「密碼」App。</p><a class="bt" href="' + esc(f.totp.uri) + '">加到 iPhone 密碼 App</a>' +
            '<details><summary>用另一支手機或其他驗證 App</summary>' + (qr ? '<p class="m" style="margin-top:10px">用驗證 App 掃這個 QR code：</p><img alt="兩步驗證 QR code" src="' + esc(qr) + '">' : "") + '<p class="m">或手動輸入這組設定金鑰：</p><code>' + esc(f.totp.secret) + "</code></details></div>" +
            '<div class="st"><p class="n">STEP 2</p><p>輸入「IMMII 後台」現在顯示的 6 位數，完成綁定。</p>' + codeBox + "</div>");
          wire(f.id);
        } catch (e) {
          if (off(e)) { shut(); done(true); return; } // 專案還沒開兩步驗證功能時，不要把你擋在外面
          box('<p class="en">Two-step</p><h2>兩步驗證現在設定不了</h2><p class="er">' + esc(e.message) + '</p><button class="bt" id="imfa-re">再試一次</button><p style="margin-top:14px"><button class="ln" id="imfa-out">登出</button></p>');
          document.getElementById("imfa-out").onclick = out; document.getElementById("imfa-re").onclick = () => { shut(); ensure(c).then(done, () => done(false)); };
        }
      })();
    });
  }
  window.IMFA = { ensure, aal };
})();
