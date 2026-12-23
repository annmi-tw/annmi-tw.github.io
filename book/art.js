/* 還沒放自己照片的項目：用 19naaaail 作品照，或四個品牌標誌 */
(()=>{
const P={nail:'lemon1','color-gel':'henna2','nail-art':'lemon2','free-style':'henna1','press-on-fitting':'press'},K={lash:'heart',nail:'star',skin:'ball',wax:'cube'},V=['c_','a','','b_'],F={lash:'a',skin:'b_',wax:'a','natural-lash-lift':'','japanese-lash-design':'a','natural-brow-lamination':'b_',reari:'c_','beast-claws':'a',removal:'c_','basic-manicure':'b_','deluxe-manicure':'','baby-soft-feet':'a','hydro-facial':'b_','acid-peel':'a','marine-microcrystal':'','hair-removal':'a'};
const base=(document.currentScript.src||'').replace(/[^/]*$/,'').replace(/studio\/$/,'book/')+'img/',h=s=>[...s].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);
window.ART=(i,cat)=>{const id=i.replace(/-\d+$/,'');return P[id]?`<img src="${base}${P[id]}.jpg" alt="" loading="lazy">`:`<span class="mk ${F[id]??V[h(id)%4]}"><img src="${base}${K[cat]||'star'}.png" alt=""></span>`};
window.ART.mark=n=>`<img class="vm" src="${base}${n}.png" alt="">`;
})();
