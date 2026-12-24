/* 空檔月曆的畫圖部分，和 annmi-tw.github.io/calendar 用同一套版型。
   CAL(canvas,{ym,days,S,photo,today}) 會回傳 {hot,done}：hot 是每天在圖上的位置，done 是 PNG。 */
{
const W='日一二三四五六',dow=d=>new Date(d+'T00:00Z').getUTCDay(),mins=t=>{const a=t.split(':');return a[0]*60+parseInt(a[1],10)};
const DIM={story:[1080,1920],post:[1080,1350],wide:[1920,1080]},EN=['January','February','March','April','May','June','July','August','September','October','November','December'],WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const ZF="'ZevHeiTC-N Web','PingFang TC','Noto Sans TC',sans-serif",CF="'Cormorant Garamond','Times New Roman',serif",SF="'WindSong','Snell Roundhand',cursive",BF="'Bodoni Moda','Didot',serif";
let ready='',no=0;
window.CAL=(cv,{ym,days:L,S,photo})=>{
  const lum=c=>{const n=parseInt(c.slice(1),16);return((n>>16)*299+(n>>8&255)*587+(n&255)*114)/1000},lines=()=>S.notes.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,4);
  const inkC=()=>S.bg==='solid'?(lum(S.solid)>150?'black':'white'):S.ink;
  const full=r=>!r.slots.some(s=>s.ok);
  function qrM(u){u=(u||'').trim();if(!u)return null;if(!/^[a-z]+:/i.test(u))u=/^@/.test(u)?'https://instagram.com/'+u.slice(1):'https://'+u;try{const q=qrcode(0,'M');q.addData(u);q.make();return{n:q.getModuleCount(),on:(r,c)=>q.isDark(r,c),lb:/lin\.ee|line\.me/i.test(u)?'LINE':/instagram\.com/i.test(u)?'IG':/threads\./i.test(u)?'Threads':'掃碼預約'}}catch(e){return null}}
  function artK({g,w,h,put,fw,weeks,times,slot,cell,wide,st}){
    const ink='#2f2d33',sub='#2f2d33b8',pale='#2f2d3380',line='#2f2d332e',wk=weeks(0),n=Math.max(wk.length,1),F=[[S.tag,st||wide?36:32,ink,'italic 400',CF],[S.contact,st||wide?27:25,ink],...lines().map(t=>[t,st||wide?22:21,sub]),[S.shop,st||wide?24:22,ink]].filter(x=>x[0]),fl=st||wide?36:32,k=st||wide?1:.78,wh=54;
    const mx=wide?48:st?64:44;let px=mx,pw=w-mx*2,py,ph,X,GW,y0,ch,hx=w/2,hy,fy;
    if(wide){py=48;ph=h-96;X=px+560;GW=pw-600;ch=Math.min((ph-76-wh)/n,270);y0=py+(ph-wh-ch*n)/2+wh;hx=px+275;const H=330+F.length*fl;hy=py+(ph-H)/2-20;fy=hy+330}
    else{const pt=st?190:32,pb=st?h-210:h-32,hd=(st?330:246)-(S.title?0:st?50:40),ft=F.length*fl+(st?56:40);ch=Math.min((pb-pt-hd-ft-wh)/n,290);ph=hd+wh+ft+ch*n;py=pt+(pb-pt-ph)/2;X=px+30;GW=pw-60;y0=py+hd+wh;hy=py;fy=y0+ch*n+(st?22:14)}
    g.fillStyle='rgba(255,255,255,'+S.op/100+')';g.beginPath();g.roundRect?g.roundRect(px,py,pw,ph,28):g.rect(px,py,pw,ph);g.fill();const mw=wide?460:pw-80;
    put(ym.slice(0,4),hx,hy+84*k,30*k,300,sub,{f:CF,sp:10});put(EN[+ym.slice(5)-1],hx,hy+190*k,128*k,300,ink,{f:CF,sp:1,max:mw});put(S.title,hx,hy+(st||wide?264:274)*k,st||wide?31:28,300,ink,{sp:4,max:mw});
    const gw=GW/7;WD.forEach((c,j)=>put(c,X+gw*(j+.5),y0-34,27,'italic 400',sub,{f:CF,sp:1}));
    wk.forEach((a,i)=>{const y=y0+ch*i,sm=ch<175;g.fillStyle=line;g.fillRect(X,y,GW,1.5);a.forEach((r,j)=>{if(!r)return;const x=X+gw*(j+.5),s=slot(r),op=!r.past&&!r.rest&&!full(r);cell(r,X+gw*j,y,gw,ch);put(String(+r.d.slice(8)),x,y+(sm?34:44),sm?26:30,op?400:300,op?ink:pale);if(r.past||r.none)return;if(r.rest)return put('休',x,y+ch*.62+8,25,300,pale);if(!s.length)return fw(r,x,y+ch*.62+8,27,300,sub,gw);times(s,x,y+(sm?42:56),gw,ch-(sm?48:64),{max:31,ink,off:'#2f2d3385'})})});
    g.fillStyle=line;g.fillRect(X,y0+ch*wk.length,GW,1.5);F.forEach(([t,z,c,b,f],i)=>put(t,hx,fy+fl*(i+.75),z,b||300,c,{sp:1,max:mw,...(f?{f}:{})}))}
  function artS({g,w,h,put,fw,weeks,times,slot,cell,wide,st}){
    const wt=inkC()==='white',a=wt?'#ffffff':'#2b282c',sub=a+'d9',pale=a+'8c',wk=weeks(1),n=Math.max(wk.length,1),N=[S.contact,...lines(),S.shop].filter(Boolean),Q=[S.q1,S.q2].map(qrM).filter(Boolean),qs=Q.length?(st?120:wide?120:90):0,ns=st?27:22,nl=ns*1.7,wh=st?86:62,k=st?1:wide?.86:.66;let X,GW,y0,ch,hx=w/2,hy,ny;
    if(wide){X=650;GW=w-X-60;ch=Math.min((h-130-wh)/n,250);y0=(h-wh-ch*n)/2+wh;hx=330;const H=360+N.length*nl+(qs?qs+70:0);hy=(h-H)/2+10;ny=hy+365}
    else{X=st?50:40;GW=w-X*2;const ft=N.length*nl+(qs?qs+(st?96:60):20)+(st?50:26),top=st?120:18,bot=st?h-90:h-18,hd=(st?360:226)-(S.title?0:st?56:40);ch=Math.min((bot-top-hd-ft-wh)/n,250);const H=hd+wh+ch*n+ft;hy=top+(bot-top-H)/2;y0=hy+hd+wh;ny=y0+ch*n+(st?56:30)}
    put(String(+ym.slice(5)),hx+20*k,hy+250*k,250*k,400,a+'47',{f:BF});put(EN[+ym.slice(5)-1],hx,hy+215*k,118*k,400,a,{f:SF,max:wide?540:760*k+80});put(ym.slice(0,4),hx+190*k,hy+72*k,40*k,400,sub,{f:BF,sp:2});put(S.title,hx,hy+322*k,st?31:27,300,sub,{sp:4,max:wide?540:w-120});
    const gw=GW/7;for(let j=0;j<7;j++)put(WD[(j+1)%7].toUpperCase(),X+gw*(j+.5),y0-wh*.42,st?25:22,300,a,{sp:3});
    wk.forEach((q,i)=>q.forEach((r,j)=>{if(!r)return;const x=X+gw*(j+.5),y=y0+ch*i,sm=ch<175,s=slot(r);cell(r,X+gw*j,y,gw,ch);put(String(+r.d.slice(8)),x,y+(sm?26:32),sm?24:27,300,r.past||r.none?pale:a,{sp:1});if(r.past||r.none)return;if(r.rest){const R=sm?21:25,Y=y+(sm?36:48)+R+4;g.fillStyle=a+'e0';g.beginPath();g.arc(x,Y,R,0,7);g.fill();return put('休',x,Y+R*.38,R*1.05,400,wt?'#5c5458':'#fff')}if(!s.length)return fw(r,x,y+ch*.6,27,300,sub,gw);times(s,x,y+(sm?33:42),gw,ch-(sm?42:56),{max:28,ink:a,off:a+'a6',bar:a+'a6',barH:.34})}));
    N.forEach((t,i)=>put(t,hx,ny+nl*(i+.6),ns,300,a,{sp:2,max:wide?540:w-100}));
    Q.forEach((q,i)=>{const gap=st?140:120,x=hx+(i-(Q.length-1)/2)*(qs+gap)-qs/2,Y=ny+nl*N.length+(st?26:12),u=Math.floor((qs-10)/(q.n+4)*4)/4,o=(qs-u*q.n)/2;g.fillStyle='#fff';g.beginPath();g.roundRect?g.roundRect(x,Y,qs,qs,8):g.rect(x,Y,qs,qs);g.fill();g.fillStyle='#1d1b1e';for(let r=0;r<q.n;r++)for(let c=0;c<q.n;c++)if(q.on(r,c))g.fillRect(x+o+c*u,Y+o+r*u,u+.3,u+.3);put(q.lb,x+qs/2,Y+qs+(st?32:24),st?21:18,300,a)})}
  function artB({g,w,h,put,fw,weeks,times,slot,cell,wide,st}){
    const tx=inkC()==='white'?'#ffffff':'#111111',bk=S.color,bi=lum(bk)>140?'#17141c':'#ffffff',dim=tx+'99',wk=weeks(0),n=Math.max(wk.length,1),L0={al:'left'},HX=wide?64:56,top=st?200:wide?230:44,k=st?1:wide?.9:.72,mw=put(String(+ym.slice(5)),HX-10*k,top+240*k,300*k,900,bk,L0);
    put('月空檔',HX+mw+8,top+(S.title?132:236)*k,wide?96:112*k,900,tx,{al:'left',max:wide?560-mw:900});put(S.title,HX+mw+14,top+206*k,46*k,600,tx,{al:'left',max:wide?540-mw:w-HX*2-mw-20});
    const N=[S.contact,...lines(),S.shop].filter(Boolean),nl=st?40:wide?36:33,X=wide?680:56,GW=w-X-56,gw=GW/7,gy=wide?84:top+(st?318:236),y0=gy+24,fb=st?h-210:h-(wide?64:30),end=wide?h-50:fb-N.length*nl-24,ch=Math.min((end-y0)/n,wide?270:330),pad=5;
    [...W].forEach((c,j)=>put(c,X+gw*(j+.5),gy,30,600,tx));
    wk.forEach((q,i)=>q.forEach((r,j)=>{if(!r)return;const x=X+gw*j,y=y0+ch*i,s=slot(r),op=!r.past&&!r.rest&&!full(r),cx=x+gw/2,sm=ch<175;cell(r,x,y,gw,ch);if(op){g.fillStyle=bk;g.fillRect(x+pad,y+pad,gw-pad*2,ch-pad*2)}else if(!r.past&&!r.rest&&!r.none){g.strokeStyle=dim;g.lineWidth=2;g.strokeRect(x+pad+1,y+pad+1,gw-pad*2-2,ch-pad*2-2)}
      put(String(+r.d.slice(8)),x+pad+12,y+pad+(sm?36:42),sm?32:36,op?800:600,op?bi:dim,L0);if(r.past||r.none)return;if(r.rest)return put('休',cx,y+ch/2+26,34,600,dim);if(!s.length)return fw(r,cx,y+ch/2+36,54,800,tx,gw-pad*2);times(s,cx,y+pad+(sm?44:56),gw-pad*2,ch-pad*2-(sm?50:64),{max:40,ink:op?bi:tx,off:op?bi+'80':tx+'a6',b:600})}));
    N.forEach((t,i)=>put(t,HX,fb-nl*(N.length-1-i),i?st?27:23:st?31:27,i?400:600,tx,{al:'left',max:wide?540:w-HX*2}))}
  const me=++no,[w,h]=DIM[S.size],hot=[],all=[S.tag,S.title,S.shop,S.contact,S.notes,...L.map(r=>r.why||'')].join('');
  const paint=()=>{cv.width=w;cv.height=h;const g=cv.getContext('2d'),ls='letterSpacing' in g;hot.length=0;
    if(S.bg==='solid'){g.fillStyle=S.solid;g.fillRect(0,0,w,h)}
    if(S.bg==='photo'){g.fillStyle='#8b8a92';g.fillRect(0,0,w,h);if(photo){const k=Math.max(w/photo.width,h/photo.height),a=photo.width*k,b=photo.height*k;g.drawImage(photo,(w-a)*S.pos/100,(h-b)*S.pos/100,a,b)}g.fillStyle='rgba(0,0,0,'+S.dark/100+')';g.fillRect(0,0,w,h)}
    const put=(t,x,y,z,b,c,o={})=>{if(!t)return 0;const sp=o.sp||0,f=o.f||ZF,al=o.al||'center';if(ls)g.letterSpacing=sp+'px';g.font=b+' '+z+'px '+f;let m=g.measureText(t).width;if(o.max&&m>o.max){z*=o.max/m;g.font=b+' '+z+'px '+f;m=o.max}g.fillStyle=c;g.textAlign=al;g.fillText(t,x+(al==='center'?sp/2:0),y,o.max?o.max+4:undefined);if(ls)g.letterSpacing='0px';return m};
    /* 沒有空檔：寫「滿」，自己關閉又有寫原因的寫原因，長的分兩行 */
    const fw=(r,x,y,z,b,c,m)=>{const t=[...(r.why||'')];if(!t.length)return put('滿',x,y,z,b,c);const k=t.length>4?Math.ceil(t.length/2):t.length,q=Math.min(z,m*.84/k,r.why.length>4?26:32),A=k<t.length?[t.slice(0,k),t.slice(k)]:[t];A.forEach((l,i)=>put(l.join(''),x,y+(i-(A.length-1)/2)*q*1.3,q,b>600?600:b,c))};
    const weeks=s=>{const f=(dow(ym+'-01')-s+7)%7,o=[];for(let i=0;i<f+L.length;i+=7){const a=[];for(let j=0;j<7;j++)a.push(L[i+j-f]||null);if(a.some(x=>x&&!x.past)||L.every(x=>x.past))o.push(a)}return o};
    const times=(a,x,y,cw,ch,o)=>{const n=a.length;g.font='400 100px '+ZF;const q=Math.max(...a.map(s=>g.measureText(s.t).width))/100;let c=1,z=0;for(let k=1;k<4;k++){const v=Math.min(o.max,ch/Math.ceil(n/k)*.8,(cw-10)/k/(q+.22));if(v>z*1.12){z=v;c=k}}
      const R=Math.ceil(n/c),lh=Math.min(ch/R,z*1.42),y0=y+(ch-lh*R)*.3,u=Math.min(cw/c,z*(q+.5));a.forEach((s,i)=>{const r=Math.floor(i/c),m=r===R-1?n-r*c:c,X=x+((i%c)-(m-1)/2)*u,Y=y0+lh*(r+.78),l=put(s.t,X,Y,z,s.ok?(o.b||(z<27?400:300)):(o.b?400:300),s.ok?o.ink:o.off);if(!s.ok){g.fillStyle=o.bar||o.off;const b=o.barH?z*o.barH:Math.max(2,z*.07);g.fillRect(X-l/2-4,Y-z*.36-b/2,l+8,b)}})};
    const slot=r=>r.past?[]:S.miss==='strike'?r.slots:r.slots.filter(s=>s.ok),cell=(r,x,y,a,b)=>hot.push([r.d,x/w,y/h,a/w,b/h]);
    ({kr:artK,script:artS,block:artB})[S.look]({g,w,h,put,fw,weeks,times,slot,cell,wide:S.size==='wide',st:S.size==='story'})};
  paint();
  const done=(async()=>{if(ready!==all){const F=(b,f,t)=>document.fonts.load(b+' 40px '+f,t);try{await Promise.all([...[300,400,600,800,900].map(b=>F(b,ZF,all+'0123456789:月空檔滿休日一二三四五六MONTUEWDHFRISA')),F(300,CF,'January2027'),F('italic 400',CF,'Sun'+(S.tag||'')),F(400,SF,'December'),F(400,BF,'0123')]);ready=all}catch(e){}if(me!==no)return null;paint()}
    return new Promise(r=>cv.toBlob(b=>r(me===no?b:null),'image/png'))})();
  return{hot,done}};
}
