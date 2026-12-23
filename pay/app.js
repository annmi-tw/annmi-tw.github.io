{
const U='https://uzviyooygomjvuwaxjei.supabase.co',K='sb_publishable_dELKUIUGnXk72orfBy0tDA_MrxXkScm',$=i=>document.getElementById(i),Q=new URLSearchParams(location.search),id=Q.get('p')||'';
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
/* LINE Pay：付完切回這一頁時，再確認一次結果 */
sessionStorage.removeItem('lp');document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&sessionStorage.getItem('lp')){sessionStorage.removeItem('lp');location.reload()}});
payBox($('v'),U,K,/^[0-9a-f-]{36}$/.test(id)?id:'00000000-0000-0000-0000-000000000000',Q,s=>{if(s==='paid')$('h').textContent='Thank you'});
}
