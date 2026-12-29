/* 購物網站的 LINE 登入。放在 /book/ 底下，因為 LINE 只允許回到這個網址底下的頁面；登入完一律回購物網站。 */
(async()=>{
const U='https://uzviyooygomjvuwaxjei.supabase.co',K='sb_publishable_dELKUIUGnXk72orfBy0tDA_MrxXkScm',$=i=>document.getElementById(i),here=location.origin+location.pathname,q=new URLSearchParams(location.search);
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
async function post(p,b){let r;try{r=await fetch(U+p,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify(b)})}catch(e){throw Error('連不上網路，請再試一次')}const j=await r.json().catch(()=>null);if(!r.ok){const e=Error(j&&j.message||'出了點問題，請再試一次');e.again=j&&(j.again||j.code==='28000');throw e}return j}
/* 避免一直來回跳：一分鐘內最多自動試 2 次 */
const login=()=>{let n=[];try{n=JSON.parse(sessionStorage.getItem('immii-try')||'[]').filter(t=>Date.now()-t<6e4);n.push(Date.now());sessionStorage.setItem('immii-try',JSON.stringify(n))}catch(e){}if(n.length>2)throw Error('LINE 登入沒有成功，請再試一次，或回購物網站用 email 登入。');liff.login({redirectUri:here})};
const back=()=>{try{sessionStorage.removeItem('immii-try')}catch(e){}const link=get('immii-to')==='link';put('immii-to',null);location.replace('../../shop/?v=me'+(link?'&link=1':''))};
/* 手機：iPhone 從 LINE 回來會開新分頁，網頁登入常常接不上。改成直接在 LINE 裡打開，購物袋一起帶過去。email 帳號要連動 LINE 的，還是走網頁登入 */
const ua=navigator.userAgent,mob=!/Line\//.test(ua)&&(/iPhone|iPad|iPod|Android/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),bagL=()=>{try{const c=JSON.parse(get('immii-bag')||'[]');return c.filter(l=>Number.isInteger(l.v)&&l.q>0).slice(0,30)}catch(e){return[]}};
const inLine=(id,msg)=>{const p=new URLSearchParams(),b=bagL().map(l=>l.v+'.'+l.q).join('_');if(b)p.set('b',b);try{const[u,t]=JSON.parse(get('immii-ret')||'[]');if(u&&Date.now()-t<18e5)p.set('r',u)}catch(e){}$('m').textContent=msg||'按下面的按鈕會打開 LINE，直接在裡面繼續。'+(b?'購物袋會一起帶過去。':'');document.querySelector('.lding>div').hidden=true;$('gl').href='https://liff.line.me/'+id+'/shop/?'+p;$('l').hidden=$('b').hidden=false};
if(/^\d+\.\d+(_\d+\.\d+)*$/.test(q.get('b')||''))put('immii-bag',JSON.stringify(q.get('b').split('_').slice(0,30).map(x=>{const[v,n]=x.split('.');return{v:+v,q:Math.min(99,+n)}}).filter(l=>l.q>0)));
if(/^\?v=checkout/.test(q.get('r')||''))put('immii-ret',JSON.stringify([q.get('r').slice(0,200),Date.now()]));
$('re').onclick=()=>{try{sessionStorage.removeItem('immii-try')}catch(e){}location.replace(here)};
if(q.get('to'))put('immii-to',q.get('to')==='link'?'link':null);
try{
 if(q.get('error'))throw Error('LINE 登入取消了。');
 /* 在預約那邊登入過就不用再登入一次 */
 const s=get('immii-member');if(s)try{await post('/rest/v1/rpc/my_home',{p_s:s});return back()}catch(e){if(!e.again)throw e;put('immii-member',null)}
 const id=await post('/rest/v1/rpc/get_liff',{});if(!id)throw Error('LINE 登入還沒開放，請先用 email 登入。');
 const pc=mob&&get('immii-to')!=='link',web=q.get('web')==='1';if(pc&&!web&&!q.get('code'))return inLine(id);
 await new Promise((ok,no)=>{const e=document.createElement('script');e.src='https://static.line-scdn.net/liff/edge/2/sdk.js';e.onload=ok;e.onerror=()=>no(Error('LINE 登入讀不到，請再試一次'));document.head.append(e)});
 try{await liff.init({liffId:id})}catch(e){if(pc)return inLine(id,'LINE 沒有把登入帶回這裡。請按下面的按鈕，直接在 LINE 裡繼續。');throw Error('LINE 換了一個瀏覽器開啟，所以沒接上。請再試一次。')}
 const t=liff.isLoggedIn()&&liff.getIDToken();
 if(!t){if(liff.isLoggedIn())liff.logout();if(pc&&!web)return inLine(id,'LINE 沒有把登入帶回這裡。請按下面的按鈕，直接在 LINE 裡繼續。');return login()}
 try{put('immii-member',(await post('/functions/v1/line-login',{id_token:t})).token)}catch(e){if(e.again){liff.logout();return login()}throw e}
 back();
}catch(e){$('m').textContent=e.message;$('x').hidden=$('b').hidden=false}
})();
