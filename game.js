'use strict';
const $=s=>document.getElementById(s),cv=document.querySelector('canvas'),c=cv.getContext('2d'),img=new Image,pts=new Map;
const read=(k,d)=>{try{return localStorage.getItem('pinch.'+k)??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem('pinch.'+k,v)}catch{}};
let en=read('lang',navigator.language.startsWith('ko')?'ko':'en')==='en',power=+read('power',2),best=+read('best',0),mode=-1,state='intro',n=0,miss=0,score=0,t=0,g=0,dx=0,span=0,y0=0,x0=0,band=0,start=0,last=null,animation=0,timer=0,reason='',mouse=matchMedia('(pointer:fine)').matches;
const tr=(k,e)=>en?e:k,thick=()=>mode<0?[1,0,2,1,2][n%5]:mode;
const native=window.Pinch,ios=window.webkit?.messageHandlers?.pinch;
function buzz(event){
 if(!power)return;
 if(native)native.pulse(event,power);
 else if(ios)ios.postMessage([event,power]);
 else if(navigator.vibrate)navigator.vibrate(event===3?[10*power,22,5*power]:(event+2)*power)
}
const format=()=>[tr('가늘게','Fine'),tr('보통','Medium'),tr('굵게','Coarse')][thick()];
function ui(){
 let intro=state==='intro',done=state==='done',cream=state==='cream',out=state==='out',grip=state==='grip',aim=state==='aim';
 $('lang').textContent=en?'한국어':'EN';document.documentElement.lang=en?'en':'ko';
 $('counter').textContent=intro?'01   /   FIVE STRANDS':done?'05   /   FINISH':cream?'05   /   SKIN CARE':Array.from({length:5},(_,i)=>i<n?'●':'○').join('  ')+'    '+n+' / 5';
 $('top').textContent=intro||done?tr('최고 ','BEST ')+best:cream?Math.floor(t*100)+'%':out?'+'+last:format()+'  ·  '+score;
 $('title').textContent=intro?tr('한 올씩, 가볍게 쏙','One little pluck'):done?tr('말끔해!  ','All clear!  ')+score+tr('점',' pts'):cream?tr('크림을 펴 발라 줘','Rub in the cream'):out?tr('쏙!','Pop!'):grip?tr('잡았어! 위로 당겨 봐','Got it! Pull up'):aim?tr('조금 더 모아 봐','Pinch a little closer'):reason|| (mouse?tr('수염을 위로 당겨 봐','Drag the hair up'):tr('두 손가락으로 집어 봐','Pinch with two fingers'));
 $('desc').textContent=intro?tr('수염 다섯 올을 뽑고 크림으로 마무리해 봐.','Pluck five hairs, then soothe with cream.'):done?tr('다섯 올 완료 · 재시도 ','Five hairs · retries ')+miss:cream?tr('가운데를 좌우로 문질러 봐.','Swipe across the centre.'):out?tr('한 올 성공','One down'):grip?tr('살살, 곧게 당기면 보너스!','Slow and straight earns a bonus.'):mouse?tr('원 가운데를 누른 채 위로 드래그해.','Hold the centre and drag up.'):tr('두 원을 누르고 안쪽으로 모아 줘.','Move the two circles together.');
 $('bar').hidden=intro||done;$('fill').style.width=100*(aim?g:t)+'%';
 $('cta').hidden=!(intro||done);$('cta').textContent=intro?tr('시작하기  →','Start  →'):tr('한 판 더  ↻','Play again  ↻');
 $('home').hidden=intro;$('home').textContent=tr('처음으로','Home');
 $('kind').hidden=!(intro||done);$('kind').textContent=tr('굵기 · ','Hair · ')+(mode<0?tr('혼합','Mixed'):format());
 $('vib').hidden=!(native||ios||navigator.vibrate&&!mouse);$('vib').textContent=tr('진동 · ','Haptics · ')+(en?['Off','Low','Mid','High']:['꺼짐','약','중','강'])[power];
 $('policy').innerHTML=tr('<p>두 손가락을 모은 채 위로 당겨. 손가락을 벌리거나 옆으로 당기면 다시 시도해. 마우스라면 수염을 위로 드래그해. 곧게 0.32초 이상 당기면 120점, 그 외 성공은 100점이야. 웹 진동은 브라우저와 기기에 따라 달라.</p><h2>개인정보처리방침</h2><p>2026.12.30 시행 · 이진희<br>게임은 회원가입, 광고, 분석 도구 없이 동작해. 최고 점수, 언어와 진동 설정은 이 기기에만 저장해. 앱 데이터나 사이트 데이터를 지우면 삭제돼. 게임 서버로 전송하지 않아. 웹 호스팅 제공자는 접속 처리와 보안을 위해 IP 주소 등 접속 기록을 처리할 수 있어.</p><p>문의는 아래 이메일로 보내 줘. 답변에 필요한 발신 주소와 문의 내용만 답변 후 삭제하는 것을 원칙으로 해. 민감정보는 보내지 마.</p>','<p>Pinch and pull upward or drag with a mouse. A straight pull lasting at least 0.32 seconds earns 120 points. Other successful pulls earn 100. Web vibration depends on browser and device.</p><h2>Privacy policy</h2><p>Effective 30 Dec 2026 · Lee Jinhee. No accounts, ads or analytics. Language, vibration and high score stay on your device. Clear site or app data to remove them. The game sends no scores to a server. Web hosting may process IP and access logs for delivery and security.</p><p>Support uses your email and message to respond, then deletes them. Please omit sensitive details.</p>')+'<p>Support · sehandiapp@gmail.com</p><small>v0.2.0 · ChinPinch</small>';
 draw()
}
function draw(f=0){
 c.setTransform(2.5,0,0,2.5,0,0);c.fillStyle='#dd986c';c.fillRect(0,0,360,360);
 if(img.naturalWidth){
  c.drawImage(img,0,-143,360,640);
  const lift=15*t*(1-f);
  if(lift>0&&['grip','out'].includes(state)){
   c.save();c.beginPath();c.arc(180,234,85,0,7);c.clip();
   for(let i=95;i<265;i+=3){
    let shift=lift*Math.pow(1-Math.abs(180-i)/86,2),sx=i*img.width/360,sw=3.1*img.width/360;
    c.drawImage(img,sx,292*img.height/640,sw,85*img.height/640,i,149,3.1,85-shift);
    c.drawImage(img,sx,377*img.height/640,sw,85*img.height/640,i,234-shift,3.1,85+shift);
   }c.restore()
  }
 }
 let x=180,y=234-15*t*(1-f),cream=state==='cream',done=state==='done';
 if(cream||done){
 if(cream){c.globalAlpha=1-t;c.fillStyle='#fffbec';c.beginPath();c.ellipse(180,190,47+t*80,32+t*42,-.25,0,7);c.fill();c.globalAlpha=1}
 else{c.fillStyle='#fff9cf';c.font='48px serif';c.fillText('✦',100,156);c.fillText('✧',217,201)}return}
 let grad=c.createRadialGradient(x,y,1,x,y,26);grad.addColorStop(0,'#68211098');grad.addColorStop(.4,'#fff1c833');grad.addColorStop(1,'#0000');c.fillStyle=grad;c.fillRect(x-30,y-30,60,60);
 c.save();c.translate(x+f*25,y-108*f);c.rotate(f*.46);c.lineCap='round';
 c.shadowBlur=9;c.shadowOffsetX=6;c.shadowColor='#4e1a0f88';
 let len=99+45*t*(1-f);
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-4,-35,24*(1-t)+dx,-60,dx,-len);c.strokeStyle='#2b1b12';c.lineWidth=3+thick()*1.65;c.stroke();c.translate(-1,0);c.lineWidth=1;c.strokeStyle='#956f54';c.stroke();if(f){c.fillStyle='#ffdda4';c.beginPath();c.ellipse(1,1,4,7,0,0,7);c.fill()}c.restore();
 if(['ready','aim','grip'].includes(state)){
 c.textAlign='center';c.font='bold 22px system-ui';
 for(let side of [-1,1]){let a=180+side*(88-g*48),b=166-t*65;c.beginPath();c.arc(a,b,24,0,Math.PI*2);c.fillStyle='#191e1a66';c.fill();c.lineWidth=2;c.strokeStyle=c.fillStyle=g===1?'#afffbc':'#fff';c.stroke();c.fillText(g===1?'↑':side<0?'→':'←',a,b+7)}
 }
}
function clear(next){pts.clear();state=next;g=t=band=dx=0;reason='';clearTimeout(timer);cancelAnimationFrame(animation);ui()}
function lose(){if(state==='grip')miss++;clear('ready');reason=tr('놓쳤어! 다시 집어 봐','Try pinching again');ui()}
function grip(x,y){state='grip';x0=x;y0=y;start=performance.now();g=1;buzz(1);ui()}
function pull(x,y){
 dx=x-x0;if(Math.abs(dx)>76)return lose();
 t=Math.max(0,Math.min(1,(y0-y)/[49,67,85][thick()]));
 if(t>=1){
  last=performance.now()-start>=320&&Math.abs(dx)<32?120:100;score+=last;state='out';pts.clear();buzz(3);ui();
  const then=performance.now();function tick(now){let f=Math.min(1,(now-then)/280);draw(1-(1-f)**3);if(f<1)animation=requestAnimationFrame(tick)}animation=requestAnimationFrame(tick);
  timer=setTimeout(()=>{n++;clear(n===5?'cream':'ready')},600);return
 }
 if(Math.floor(t*8)>band)buzz(2);band=Math.floor(t*8);$('fill').style.width=t*100+'%';draw()
}
function point(e){let r=cv.getBoundingClientRect();return [(e.clientX-r.left)*360/r.width,(e.clientY-r.top)*360/r.height]}
cv.onpointerdown=e=>{
 if(!['ready','cream','aim','grip'].includes(state)||e.button!==0)return;
 mouse=e.pointerType==='mouse'||e.pointerType==='pen';const [x,y]=point(e);
 if(pts.size>=2)return lose();
 cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[x,y]);
 if(state==='cream')return;
 if(mouse&&Math.abs(x-180)<72&&y>96&&y<270)grip(x,y);
 else if(pts.size===2){let [[a,b],[u,v]]=[...pts.values()];span=Math.hypot(u-a,v-b);if(span<65||Math.abs((a+u)/2-180)>70||Math.abs((b+v)/2-166)>83)return lose();state='aim';ui()}
};
cv.onpointermove=e=>{
 let old=pts.get(e.pointerId);if(!old)return;
 let [x,y]=point(e);pts.set(e.pointerId,[x,y]);
 if(state==='cream'){
 if(Math.hypot(x-180,y-190)<120)t=Math.min(1,t+Math.min(40,Math.hypot(x-old[0],y-old[1]))/390);
 if(t>=1){best=Math.max(best,score);save('best',best);buzz(3);clear('done')}else ui();return}
 if(mouse&&state==='grip')return pull(x,y);
 if(pts.size!==2)return;
 let [[a,b],[u,v]]=[...pts.values()],d=Math.hypot(u-a,v-b),mx=(a+u)/2,my=(b+v)/2;
 if(state==='aim'){span=Math.max(d,span);g=Math.max(0,Math.min(1,(span-d)/Math.min(55,span*.35)));if(g>=1)grip(mx,my);else ui()}
 else if(state==='grip'){if(d>span-Math.min(21,span*.13))lose();else pull(mx,my)}
};
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{if(pts.delete(e.pointerId)&&['aim','grip'].includes(state))lose()};
$('cta').onclick=()=>{n=miss=score=0;clear('ready')};$('home').onclick=()=>clear('intro');
$('kind').onclick=()=>{mode=mode===2?-1:mode+1;ui()};$('lang').onclick=()=>{en=!en;save('lang',en?'en':'ko');reason='';ui()};
$('vib').onclick=()=>{power=(power+1)%4;save('power',power);buzz(2);ui()};
$('help').onclick=()=>{$('about').hidden=false};$('close').onclick=()=>{$('about').hidden=true};
window.onblur=()=>{if(pts.size&&state!=='cream')clear('ready');pts.clear()};
img.onload=()=>draw();img.src='chin.png';ui();if(location.hash==='#privacy')$('about').hidden=false;
