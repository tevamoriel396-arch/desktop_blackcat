'use strict';
const canvas = document.querySelector('#cat');
const c = canvas.getContext('2d');
const bubble = document.querySelector('#bubble');
const rand = (a,b) => a + Math.random()*(b-a);
const limit = (v,lo=0,hi=1) => Math.max(lo, Math.min(v,hi));
function smooth(v){v=limit(v);return v*v*(3-2*v)}
function pulse(t,begin,peak,end){
  return t<peak ? smooth((t-begin)/(peak-begin)) : 1-smooth((t-peak)/(end-peak));
}
function ellipse(x,y,rx,ry,color,rotation=0){
  c.beginPath(); c.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);
  c.fillStyle=color; c.fill();
}
function path(d,fill,stroke,width=3){
  const p = typeof d==='string' ? new Path2D(d) : d;
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){
    c.strokeStyle=stroke;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke(p);
  }
}
function line(d,color='#fff6ed',w=6){path(d,null,color,w)}
function wash(x,y,u,v,from,to){
  const g=c.createLinearGradient(x,y,u,v);
  g.addColorStop(0,from);g.addColorStop(1,to);return g;
}
function place(x,y,scale=1,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
}
function drawBell(x,y,scale=1,tilt=0){
  place(x,y,scale,tilt);
  line('M-5 16V7 Q-5 1 0 1 Q5 1 5 7V16','#804322',8);
  line('M-5 16V7 Q-5 1 0 1 Q5 1 5 7V16','#ffd678',4);
  ellipse(0,32,20,20,'#71351e');
  ellipse(0,32,18,18,wash(0,14,7,46,'#fff39f','#f3a130'));
  line('M-18 30Q0 35 18 30','#bc7023',5);
  line('M-18 29Q0 34 18 29','#ffe993',3);
  ellipse(-7,22,5,2.8,'#fffce0',-.55);
  ellipse(0,39,3.8,3.8,'#683723');line('M0 40V49','#683723',2.8);
  c.restore();
}
function drawBow(x,y,scale=1,tilt=0){
  place(x,y,scale,tilt);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    path('M3 6 Q19 53 48 69 L51 48 L74 50 Q43 21 29 -4Z','#ae142c','#871224',3);
    path('M6 -9 C58 -50 90 -63 91 -14 C98 43 77 54 8 16Z',
      wash(50,-40,32,35,'#f84856','#c61330'),'#841329',3.5);
    line('M29 -13Q65 -41 75 -31','#ff8580',4);
    line('M18 2Q38 -7 52 -5 M19 7Q37 7 45 15','#a80b26',4);
    c.restore();
  }
  path('M-17 0Q-19 -21 0 -19Q19 -22 17 0Q19 21 0 20Q-19 21 -17 0Z',
    wash(0,-15,0,18,'#ff5360','#c71830'),'#93152b',3);
  line('M-8 -9Q-4 -13 4 -12','#ff9d92',3);
  c.restore();
}

// The outline includes both ears, so an ear flick never opens a seam.
function drawHead({x,y,scale=1,tilt=0,face='idle',yaw=0,time=0,turn=0,
                   lookX=0,lookY=0,blink=0,ear=0,tongue=0,nod=0}){
  place(x,y,scale,tilt);
  const l=24*Math.max(ear,0),r=24*Math.max(-ear,0);
  const outline = new Path2D(`M-154 -56
    C${-163-l} -91 ${-162-l} ${-151+l} ${-136-l} ${-154+l}
    C${-110-l} ${-158+l} -76 -130 -61 -113 Q0 -127 61 -113
    C76 -130 ${110+r} ${-158+r} ${136+r} ${-154+r}
    C${162+r} ${-151+r} ${163+r} -91 154 -56
    C201 31 170 96 94 118 C44 134 -44 134 -94 118 C-170 96 -201 31 -154 -56Z`);
  path(outline,wash(-60,-155,42,130,'#302d32','#1c1a1f'),'#151319',5);
  c.clip(outline);
  line(`M${-146-l*.7} -105 Q${-142-l} ${-156+l} ${-115-l} ${-134+l}`,'#fff7f00d',6);
  line(`M${116+r} ${-134+r} Q${143+r} ${-156+r} ${146+r*.7} -105`,'#fff7f00d',6);
  const turnAbs=Math.abs(turn);
  if(turnAbs>=.78){c.restore();return}
  c.globalAlpha*=1-smooth((turnAbs-.36)/.42);
  c.translate(yaw*67+turn*222,2+nod*18+lookY*5);
  c.scale((1-.20*Math.abs(yaw))*(1-.56*turnAbs),1);
  const smiling=['groom','happy'].includes(face);
  const closed=face==='sleep'||smiling;
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    ellipse(84,51,18,12.5,'#f3aab3',-.06);
    line('M108 35Q126 30 143 34 M109 50Q128 50 143 56','#fff7f1',4.6);
    c.translate(62,10);
    if(closed||blink>.93){
      line(smiling?'M-21 7Q-3 -17 20 6':'M-21 2Q0 18 21 0','#fff6eb',6);
    }else{
      // Nearly black pupils leave just a thin crescent under the iris.
      c.scale(1,Math.max(.06,1-blink));
      ellipse(0,0,30,30,'#161319');
      ellipse(0,0,27.5,27.5,wash(0,-24,0,26,'#554848','#ffe5ce'));
      ellipse(s*lookX*3.2,-3.3+lookY*2.4,25.8,26.5,'#08070b');
      ellipse(-s*8+lookX*s*3,-12+lookY*2,4.5,3.5,'#fffdf9',s*.28);
      ellipse(-s*1.2+lookX*s*3,-6+lookY*2,1.65,1.65,'#fffcfa');
    }
    c.restore();
  }
  if(face==='idle'){
    line('M-18 57Q-5 39 0 40Q5 39 18 57','#fff6f1',5.4);
  }else if(face==='sleep'){
    line('M-10 47Q0 53 10 47','#fff6ef',4);
  }else{
    if(tongue>0){
      c.save();c.translate(0,53);c.scale(1,tongue);
      path('M-11 0C-14 38 14 38 11 0Z','#ff9aa6');
      line('M0 2V14','#dc6878',2);c.restore();
    }
    line('M-19 47Q-10 61 0 48Q10 61 19 47','#fff6ef',5);
  }
  c.restore();
}

// Gaze, ears, blinking and tail have independent timings.
const gaze={x:0,y:0,headX:0,headY:0,tx:0,ty:0,expires:0,change:2};
let blinkAt=2.6,blinkLength=.48,flickAt=1.7,flickSide=-1,tailAt=2.9;
function attention(t,dt){
  if(t>gaze.expires&&t>gaze.change){
    gaze.tx=Math.random()<.35?0:rand(-.88,.88);
    gaze.ty=rand(-.65,.42);
    gaze.change=t+rand(1.6,5.9);
  }
  for(const axis of ['x','y']){
    gaze[axis]+=(gaze['t'+axis]-gaze[axis])*(1-Math.exp(-dt*16));
    const h='head'+axis.toUpperCase();
    gaze[h]+=(gaze[axis]-gaze[h])*(1-Math.exp(-dt*4.6));
  }
  if(t>blinkAt+blinkLength){
    blinkAt=t+rand(2.3,6.8);blinkLength=Math.random()<.4?.72:.25;
  }
  if(t>flickAt+.6){flickSide*=-1;flickAt=t+rand(2.8,8)}
  if(t>tailAt+2.7)tailAt=t+rand(1,5);
  const elapsed=t-tailAt;
  return {
    blink:pulse((t-blinkAt)/blinkLength,0,.42,1),
    ear:flickSide*(pulse(t-flickAt,0,.105,.24)+.43*pulse(t-flickAt,.24,.3,.45)),
    sweep:pulse(elapsed,0,.86,2.6),tip:pulse(elapsed,.22,1,2.56)*Math.sin(elapsed*4-.7)
  };
}
function toes(x,y,scale,angle=0){
  place(x,y,scale,angle);
  ellipse(0,0,36,21,'#16151a');ellipse(0,-1,33,19,'#302d33');
  line('M-10 7L-11 16 M4 8L4 17','#1b191f',3);
  c.restore();
}
function drawNap(t,pose){
  const settle=1-smooth(t/1.1);
  const breathe=Math.sin(t*1.81-.3)+.17*Math.sin(3.62*t);
  const arch=495-breathe*7-settle*19;
  ellipse(454,759,254,18,'#6336331a');
  // The hips rise above the shoulders. The chin rests on two tucked paws.
  path(`M342 700 C334 600 425 ${arch} 541 ${arch}
    C668 ${arch} 716 613 694 702 Q683 754 611 756 L367 755 Z`,
    wash(530,arch,600,760,'#332f35','#201e24'),'#18151b',5);
  path('M541 660 C587 586 689 640 655 716 Q640 756 539 749','#252328','#1b191f',4);
  drawBow(502,538-breathe*4,1.04,.33);
  path('M411 634 Q346 633 277 730 Q269 748 301 754 Q347 755 408 731Z','#262329','#161419',4);
  toes(295-10*settle,744,.98,-.08);toes(412,745,1.08,.05);
  const height=627-35*settle+breathe*1.7;
  line(`M459 ${height+15}Q529 702 458 728`,'#b82238',13);
  drawBell(458,728,.62,.72);
  drawHead({x:346,y:height,scale:.87,tilt:-.042-.09*settle,face:'sleep',
    yaw:-.23,ear:pose.ear*.46,nod:.22});
  const tip=pose.tip*6;
  const tail=`M672 657 C711 743 622 759 554 746 Q509 735 ${481+tip} ${749+tip}`;
  line(tail,'#19171e',36);line(tail,'#2b282e',28);
  line('M636 738Q615 749 561 741','#37343a',4);
  for(let i=0;i<2;i++){
    const p=((t+1.6*i)%3.2)/3.2;
    place(187-36*p+9*Math.sin(p*6),477-92*p,.58+p*.52,-.18);
    c.globalAlpha=Math.sin(p*Math.PI)*.76;
    c.font='bold italic 36px Georgia';c.fillStyle='#a25b61';c.fillText('z',0,0);
    c.restore();
  }
}
function drawSeated(t,pose,state){
  const groom=state==='groom',eat=state==='eat',happy=state==='happy';
  const breath=Math.sin(2.18*t)+.12*Math.sin(4.36*t);
  const cycle=t%4.6;
  const washFace=groom?pulse(cycle,2.45,3.17,4.38):0;
  const lick=groom&&cycle<2.43?Math.pow(.5-.5*Math.cos(cycle*7.84),2):0;
  const nibble=eat?smooth((Math.cos(t*2.72)-.05)*1.8):0;
  const dip=eat?82+36*nibble+4*Math.sin(t*12):0;
  const lift=happy?10*pulse(t%3.2,.08,.41,1.14):0;
  const look=state==='idle';
  const offset=look?gaze.headX*19:groom?11+8*washFace:0;
  const neck=613+3.5*breath+dip-lift+(look?gaze.headY*9:0)+(groom?lick*8:0);
  const tilt=look?gaze.headX*.086:groom?.12+.10*washFace:happy?-.09:0;
  const sx=450+offset;
  ellipse(454,763,161,16,'#62333718');
  const tail=`M524 702 C605 792 729 742 675 ${694-pose.sweep*52}
    Q${658+pose.tip*24} ${679-pose.sweep*69} ${640+pose.tip*37} ${699-pose.sweep*84+pose.tip*15}`;
  line(tail,'#17161b',36);line(tail,'#26242a',28);
  // The loops peek out from behind the shoulders.
  if(!eat)drawBow(450,neck+4,1.46,tilt*.4);
  // Short hind haunches on either side of the weight-bearing front paws.
  path(`M450 ${neck-78-dip*.85}
    C341 518 368 636 331 679 C290 761 377 758 450 753
    C523 758 610 761 569 679 C532 636 559 518 450 ${neck-78-dip*.85}Z`,
    wash(370,580,490,755,'#211f25','#302d33'),'#161419',5);
  for(const side of [-1,1]){
    place(450,0);c.scale(side,1);
    line('M111 668Q68 661 73 728','#1e1c22',4);
    toes(90,740,.88,-.10);
    if(!groom||side<0){
      path('M19 681 Q13 715 13 742 C13 771 74 768 69 738 L69 666',
        '#2b282e','#17161b',4);
      line('M33 751V760 M47 751V761','#19171d',3);
    }
    c.restore();
  }
  const collarY=neck-1;
  const strap=`M${sx-90} ${collarY-29} Q${sx} ${collarY+43} ${sx+90} ${collarY-29}`;
  line(strap,'#6d1624',21);line(strap,'#c92138',15);
  drawHead({x:sx+Math.sin(tilt)*126,y:neck-129*Math.cos(tilt),tilt,
    face:state,yaw:look?gaze.headX*.38:groom?.09:0,ear:pose.ear,
    lookX:look?gaze.x:0,lookY:look?gaze.y:0,blink:pose.blink,
    tongue:eat?nibble:0,nod:eat?1:groom?.84:0});
  if(!eat)drawBell(sx,collarY+1,1,tilt*-.55+.032*breath);
  if(groom){
    const pawX=498+68*washFace, pawY=615+lick*6-112*washFace;
    const limb=`M511 685 Q549 636 ${pawX} ${pawY}`;
    line(limb,'#161419',58);line(limb,'#2d2a31',50);
    ellipse(511,681,30,33,'#2d2a31');
    place(pawX,pawY,1,-.32+.54*washFace);
    ellipse(0,0,32,32,'#19171d');ellipse(0,0,29,29,'#333037');
    for(const side of [-1,0,1])ellipse(side*14,-12+Math.abs(side)*5,4.8,6,'#eeabb3',side*.3);
    ellipse(0,9,12,9,'#e59ca6');c.restore();
    if(lick>.02){
      place(sx+13,neck-57,1,-.22);
      c.scale(1,lick);
      path('M-9 0 C-11 43 13 43 10 0','#ffa3ae');
      line('M0 3L0 15','#d96a75',2);
      c.restore();
    }
  }
  if(eat){
    path('M359 690Q364 768 400 768H500Q536 768 541 690Z','#da4651','#962337',4);
    ellipse(450,692,91,16,'#fb9387');ellipse(450,692,82,11,'#8c3c38');
    for(let i=0;i<13;i++)ellipse(384+11*i,690-Math.sin(i*1.3)*3,8,6,i%2?'#bf7140':'#d29455');
    line('M365 699 Q450 719 535 699','#ffaaa0',7);
    path('M450 747C411 722 447 714 450 729C453 714 489 722 450 747','#fff0d9');
  }
  if(happy){
    for(let i=0;i<3;i++){
      const p=((t+i*.87)%2.61)/2.61;
      place(450+(i===1?-1:1)*(184+p*33),492-142*p,.7+p*.4,i===1?-.28:.26);
      c.globalAlpha=Math.sin(Math.PI*p);
      path('M0 18C-48 -10 -10 -31 0 -9C10 -31 48 -10 0 18','#df374e');c.restore();
    }
  }
}

// Preview controls share the same schedule as tapping the cat.
const motions={
  idle:['陪伴','M4 11V4L9 7Q12 6 15 7L20 4V11C24 24 0 24 4 11ZM9 13v1M15 13v1',12,34],
  sleep:['睡觉','M19 15A9 9 0 0 1 9 3A9 9 0 1 0 19 15ZM15 4h5l-5 6h5',30,79],
  eat:['吃饭','M2 12H22Q21 21 12 21Q3 21 2 12ZM5 12Q5 7 9 8Q11 2 15 7Q20 7 19 12',6,16],
  groom:['舔爪','M6 16Q11 7 15 12Q23 21 16 20Q12 18 8 20Q3 21 6 16ZM5 8a1.6 2 0 1 0 0 .1M12 5a1.6 2 0 1 0 0 .1M19 8a1.6 2 0 1 0 0 .1',9.2,18.4],
  happy:['开心','M12 21C-7 9 7 -2 12 7C17 -2 31 9 12 21Z',6,15]
};
const phrases=['Love you to the moon and back!!','I miss u 🍒💋','I hope you’ll all stay with me until I turn 80!','You all make me so happy!','รักกกนะคะทุกคนนนน! 🎀','Muah💋','ice ice ice','SO SPICY!!!'];
let state,started,next,last=0,hide=0,nextChat=rand(25,70);
function selectMotion(key){
  state=key;
  bubble.style.bottom=window.pet ? (key==='sleep'?'48%':key==='eat'?'56%':'65%') : ({sleep:'59%',eat:'70%'})[key]||'80%';
  started=performance.now()/1000;
  const [,,lo,hi]=motions[key];
  next=started+rand(lo,hi);
  for(const btn of document.querySelectorAll('[data-state]')){
    const selected=btn.dataset.state===key;
    btn.classList.toggle('active',selected);btn.setAttribute('aria-pressed',selected);
  }
}
function changeMotion(){
  const candidates=Object.keys(motions).filter(k=>k!==state);
  selectMotion(candidates[Math.floor(rand(0,candidates.length))]);
}
if(!window.pet)for(const [key,[name,icon]] of Object.entries(motions)){
  const button=document.createElement('button');
  button.dataset.state=key;
  button.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg>${name}`;
  button.onclick=()=>selectMotion(key);
  document.querySelector('nav').append(button);
}
function chat(){
  bubble.replaceChildren();
  if(Math.random()<.45){
    const img=new Image();
    img.src='assets/chat-'+(1+Math.floor(Math.random()*8))+'.png';
    img.alt='canny 的表情';bubble.append(img);
  }else bubble.textContent=phrases[Math.floor(Math.random()*phrases.length)];
  bubble.classList.add('show');
  hide=performance.now()/1000+rand(5,9);nextChat=hide+rand(40,150);
}
if(!window.pet)document.querySelector('#chat').onclick=chat;
function point(e){
  const box=canvas.getBoundingClientRect();
  return [(e.clientX-box.left)*900/box.width,(e.clientY-box.top)*900/box.height];
}
function onCat(x,y){
  const scale=canvas.width/900;
  return x>=0&&y>=0&&x<900&&y<900&&c.getImageData(Math.floor(x*scale),Math.floor(y*scale),1,1).data[3]>145;
}
function trackPointer(e){
  const [x,y]=point(e);
  gaze.tx=limit((x-450)/250,-1,1);gaze.ty=limit((y-485)/210,-1,1);
  gaze.expires=performance.now()/1000+2.2;gaze.change=0;
  const hit=onCat(x,y);
  canvas.style.cursor=hit?'pointer':'default';
  return hit;
}
if(!window.pet)window.addEventListener('pointermove',trackPointer);
if(!window.pet)canvas.onclick=e=>{if(onCat(...point(e)))changeMotion()};
canvas.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();changeMotion()}};
let holding=false, timer, dirtySize=true;
window.addEventListener('resize',()=>{dirtySize=true});
function wake(){
  clearTimeout(timer);
  if(!document.hidden)frame();
}
document.addEventListener('visibilitychange',wake);
function frame(){
  const ms=performance.now();
  if(dirtySize){
    const side=limit(Math.ceil(canvas.getBoundingClientRect().width*window.devicePixelRatio),1,900);
    if(canvas.width!==side){
      canvas.width=canvas.height=side;
      c.setTransform(side/900,0,0,side/900,0,0);
    }
    dirtySize=false;
  }
  const t=ms/1000;
  if(!holding&&t>=next)changeMotion();
  if(t>=nextChat)chat();
  if(hide&&t>hide){bubble.classList.remove('show');hide=0}
  const pose=attention(t,Math.min(.12,t-last));last=t;
  const elapsed=Math.max(0,t-started);
  c.clearRect(0,0,900,900);
  if(state==='sleep')drawNap(elapsed,pose);
  else drawSeated(elapsed,pose,state);
  // Avoid waking on every display refresh, especially on high-refresh screens.
  const fps=state==='sleep'?6:state==='idle'?(t<gaze.expires?24:15):24;
  timer=setTimeout(frame,Math.max(1,1000/fps-(performance.now()-ms)));
}
if(window.pet){
  const api=window.pet;
  let press=null, sizing=false, pass=false;
  function through(value){
    if(value!==pass){pass=value;api.pass(value)}
  }
  function mode(enabled){
    sizing=enabled;
    api.sizing(enabled);
    document.body.classList.toggle('resizing',enabled);
    through(false);
  }
  api.onAction(key=>{if(motions[key]){selectMotion(key);wake()}});
  api.onResize(()=>mode(!sizing));
  document.querySelector('#done').onclick=()=>mode(false);
  window.addEventListener('keydown',e=>{if(e.key==='Escape')mode(false)});
  window.addEventListener('contextmenu',e=>{
    e.preventDefault();
    if(!press&&onCat(...point(e))){through(false);api.menu()}
  });
  window.addEventListener('pointerdown',e=>{
    if(e.button!==0||press)return;
    const resize=sizing&&e.target.matches('.handle');
    if(!resize&&(sizing||!onCat(...point(e))))return;
    through(false);
    holding=true;
    press={id:e.pointerId,x:e.screenX,y:e.screenY,size:innerWidth,resize,moved:false};
    e.target.setPointerCapture(e.pointerId);
  });
  window.addEventListener('pointermove',e=>{
    if(!press){through(!sizing&&!trackPointer(e));return}
    if(e.pointerId!==press.id)return;
    const dx=e.screenX-press.x,dy=e.screenY-press.y;
    if(press.resize&&sizing)api.size(press.size+(Math.abs(dx)>Math.abs(dy)?dx:dy));
    else if(!press.resize&&!press.moved&&Math.hypot(dx,dy)>4){press.moved=true;api.drag(true)}
  });
  function finish(e){
    if(!press||(e.pointerId!=null&&e.pointerId!==press.id))return;
    const click=e.type==='pointerup'&&!press.moved&&!press.resize;
    holding=false;
    next=Math.max(next,performance.now()/1000+2);
    press=null;
    api.drag(false);
    if(click){changeMotion();wake()}
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture','blur'])window.addEventListener(event,finish);
}

selectMotion('idle');
wake();
