/* 首頁彩蛋：
   1. 連點中心的 Annmi 三下（1、9、2），太陽變成 192，行星變成星星、愛心、圓、正方，轉一圈再變回來
   2. 小 192 偶爾從行星後面飄出來，點牠會停下來看你
   圖片在第一次需要時才載入，不拖慢首頁 */
(function(){
  var S=window.SKY;if(!S)return;
  var NS='http://www.w3.org/2000/svg',svg=document.getElementById('sys'),orb=document.getElementById('orb'),still=S.still;
  var css=document.createElement('style');
  css.textContent='.egg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}'+
    '#sunhit{pointer-events:auto;fill:transparent;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}#sathit{fill:transparent;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'+
    '.sys .c{pointer-events:none}.orb{user-select:none;-webkit-user-select:none}';
  document.head.appendChild(css);
  function hit(id,r){var e=document.createElementNS(NS,'circle');e.id=id;e.setAttribute('r',r);svg.appendChild(e);return e}
  var pole=document.getElementById('pole'),name=svg.querySelector('.c'),glow=svg.querySelector('circle[fill="url(#glow)"]'),
      sun=hit('sunhit',38),sat=hit('sathit',30);sat.style.pointerEvents='none';
  svg.insertBefore(sun,svg.querySelector('.pl'));
  var cv=document.createElement('canvas');cv.className='egg';cv.setAttribute('aria-hidden','true');orb.appendChild(cv);
  var g=cv.getContext('2d'),K=1;
  function size(){var d=Math.min(2,window.devicePixelRatio||1),w=orb.clientWidth;cv.width=cv.height=Math.round(w*d);K=cv.width/600}
  size();addEventListener('resize',size);

  /* 圖：192 轉一圈 48 格，四個圖形各 24 格 */
  var base=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,''),R=null,Q=null,wait=null;
  function load(){return wait||(wait=Promise.all(['192.webp','shapes.webp'].map(function(n){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=base+n})})).then(function(a){R=a[0];Q=a[1]},function(e){wait=null;throw e}))}
  function frame(img,fw,fh,cols,row,n,turn,x,y,h,al){
    var f=((turn%1)+1)%1*n,i=Math.floor(f)%n,m=f-Math.floor(f),w=h*fw/fh;
    [[i,1],[(i+1)%n,m]].forEach(function(q){if(q[1]<.02)return;g.globalAlpha=al*q[1];g.drawImage(img,q[0]%cols*fw,(row+Math.floor(q[0]/cols))*fh,fw,fh,x-w/2,y-h/2,w,h)});g.globalAlpha=1}
  function rabbit(turn,x,y,h,al){frame(R,240,330,8,0,48,turn,x,y,h,al)}
  function shape(k,turn,x,y,h,al){frame(Q,112,112,24,k,24,turn,x,y,h,al)}
  function sm(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}

  /* ---- 彩蛋 1 ---- */
  var taps=[],show=null,DUR=9.2,order=S.P.map(function(p,i){return i}).sort(function(a,b){return S.P[a].r-S.P[b].r});
  sun.addEventListener('click',function(){
    if(show||busy)return;var t=now();load().catch(function(){});
    taps=taps.filter(function(x){return t-x<1.6});taps.push(t);name.textContent='192'[taps.length-1];name.style.fontSize='30px';name.setAttribute('y',11);clearTimeout(back);back=setTimeout(unname,1600);
    if(taps.length===3){taps=[];busy=true;load().then(function(){setTimeout(function(){show=now();busy=false;wake()},260)},function(){busy=false})}});
  var busy=false,back=0;function unname(){name.textContent='Annmi';name.style.fontSize='';name.setAttribute('y',5)}
  function fade(o){[pole,name,glow].forEach(function(e){e.style.opacity=o});}
  function stepShow(t){
    var e=t-show,v=sm(.05,1.1,e)*(1-sm(DUR-1.3,DUR-.1,e)),lab=1-sm(0,.5,e)*(1-sm(DUR-.9,DUR,e));
    if(e>=DUR){show=null;S.P.forEach(function(p){p.off=0;p.el.style.opacity='';[].forEach.call(p.el.children,function(c){c.style.opacity=''})});fade('');S.place();return}
    fade(1-sm(0,.7,e)*(1-sm(DUR-.9,DUR,e)));
    var go=still?0:sm(.5,DUR-.9,e),r=230*(.94+.06*Math.sin(e*2));
    var c=g.createRadialGradient(0,0,0,0,0,r);c.addColorStop(0,'rgba(196,120,255,.62)');c.addColorStop(.28,'rgba(150,50,240,.30)');c.addColorStop(.6,'rgba(110,30,200,.08)');c.addColorStop(1,'rgba(90,20,180,0)');
    g.globalAlpha=v;g.fillStyle=c;g.fillRect(-r,-r,2*r,2*r);g.globalAlpha=1;
    order.forEach(function(i,n){var p=S.P[i];p.off=go*2*Math.PI*(n<2?2:1);
      [].forEach.call(p.el.children,function(c){if(!c.classList.contains('hit'))c.style.opacity=c.tagName==='text'?lab:1-v})});
    S.place();
    order.forEach(function(i,n){var p=S.P[i];shape(n%4,still?0:go*(n%2?-3:3),p.x,p.y,(46+n*2)*(.5+.5*v),v)});
    rabbit(still?0:go*2,0,-6,196*(.55+.45*v),v)}

  /* ---- 彩蛋 2 ---- */
  var fly=null,LINES=['幹嘛。','看什麼看。','有預約嗎？'],said=0;
  function near(p){return Math.hypot(p.x,p.y)}
  function send(){if(fly||show||busy||still)return;return load().then(function(){
    if(fly||show||busy)return;var a=S.P[Math.floor(Math.random()*S.P.length)],b;do{b=S.P[Math.floor(Math.random()*S.P.length)]}while(b===a||Math.hypot(a.x-b.x,a.y-b.y)<150);
    var mx=(a.x+b.x)/2,my=(a.y+b.y)/2,l=Math.hypot(mx,my)||1,k=l<130?170/l:1.12;if(l<20){mx=-(b.y-a.y)/2;my=(b.x-a.x)/2;l=Math.hypot(mx,my);k=170/l}
    fly={a:a,b:b,mx:mx*k,my:my*k,u:0,turn:Math.random(),stop:0,x:a.x,y:a.y,big:0};sat.style.pointerEvents='auto';wake()},function(){})}
  sat.addEventListener('click',function(){if(!fly)return;if(!fly.stop)fly.say=LINES[said++%LINES.length];fly.stop=2.6});
  function stepFly(dt){var f=fly;
    if(f.stop>0){f.stop-=dt;var tg=Math.round(f.turn);f.turn+=(tg-f.turn)*Math.min(1,dt*7);f.big+=(1-f.big)*Math.min(1,dt*7)}
    else{f.u+=dt/15;f.turn+=dt*.16;f.big+=(0-f.big)*Math.min(1,dt*5)}
    if(f.u>=1||show){fly=null;sat.style.pointerEvents='none';return}
    var u=f.u,q=1-u;
    f.x=q*q*f.a.x+2*q*u*(2*f.mx-(f.a.x+f.b.x)/2)+u*u*f.b.x;f.y=q*q*f.a.y+2*q*u*(2*f.my-(f.a.y+f.b.y)/2)+u*u*f.b.y+Math.sin(u*25)*3;
    var h=56*(.35+.65*sm(0,.10,u)*(1-sm(.90,1,u)))*(1+.55*f.big);
    f.x=Math.max(-268,Math.min(268,f.x));f.y=Math.max(-262,Math.min(262,f.y));
    sat.setAttribute('cx',f.x);sat.setAttribute('cy',f.y);
    var c=g.createRadialGradient(f.x,f.y,0,f.x,f.y,h*.8);c.addColorStop(0,'rgba(170,80,255,.38)');c.addColorStop(1,'rgba(120,30,220,0)');g.fillStyle=c;g.fillRect(f.x-h,f.y-h,2*h,2*h);
    rabbit(f.turn,f.x,f.y,h,1);
    /* 行星在前面：把被行星擋住的部分擦掉 */
    g.globalCompositeOperation='destination-out';S.P.forEach(function(p){g.beginPath();g.arc(p.x,p.y,p.size,0,7);g.fill()});g.globalCompositeOperation='source-over';
    if(f.stop>0){var fs=orb.clientWidth<430?19:14;g.font='500 '+fs+"px 'Instrument Sans','ZevHeiTC-N Web',sans-serif";var w=g.measureText(f.say).width+20,bh=fs+15,bx=Math.max(-290,Math.min(290-w,f.x-w/2)),by=f.y-h/2-bh-5;if(by<-298)by=f.y+h/2+5;
      g.globalAlpha=Math.min(1,f.stop*4,(2.6-f.stop)*6);g.fillStyle='#fff';g.fillRect(bx,by,w,bh);g.fillStyle='#111';g.textBaseline='middle';g.textAlign='center';g.fillText(f.say,bx+w/2,by+bh/2+1);g.globalAlpha=1}}

  /* ---- 只有彩蛋出現時才跑 ---- */
  var run=false,last=0;function now(){return performance.now()/1000}
  function wake(){if(!run){run=true;last=now();requestAnimationFrame(loop)}}
  function loop(){var t=now(),dt=Math.min(.05,t-last);last=t;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(K,0,0,K,300*K,300*K);
    if(show)stepShow(t);if(fly)stepFly(dt);
    if(show||fly)requestAnimationFrame(loop);else{run=false;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height)}}
  function again(s){setTimeout(function(){if(!document.hidden&&S.on())send();again(28+Math.random()*25)},s*1000)}
  if(!still)again(9);
  window.EGG={send:send};
})();
