// にゃにゃっと：ステージの形と、猫ごとの飛び方（画面とテストの両方から使う）
(root=>{
const W=400,G=520,SX=80,SY=450; // 横幅、床の高さ、パチンコの位置
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 猫：sp速さ de重さ
const KIND={
 mike:{i:0,n:'みけ',sp:1,de:1.25,say:'ふつう'},
 kuro:{i:1,n:'くろ',sp:1.28,de:1.35,say:'速くてまっすぐ',cost:20,lv:1},
 saba:{i:4,n:'サバトラ',sp:1,de:2.2,say:'ちょっと重い',cost:30,lv:1},
 metal:{i:10,n:'メタル',sp:.98,de:6,say:'重たい。つきぬける',cost:80,lv:15,crane:1},
 kin:{i:9,n:'きんいろ',sp:.98,de:4.5,say:'重たい。クリアでコイン2倍',cost:100,lv:15,crane:1},
 mochi:{i:11,n:'もっち猫',sp:1.05,de:2.6,say:'くっついて一緒に落ちる',cost:80,lv:15,crane:1},
 tori:{i:17,n:'キャットリー',sp:2.5,de:2,say:'朝早い。突撃',cost:150,lv:20,crane:1},
 rug:{i:16,n:'猫のじゅーたん',sp:.8,de:.1,say:'★5のすごいやつ',cost:300,lv:20,crane:1},
 kushi:{i:14,n:'ねこ串',sp:1.25,de:1.7,say:'空中で3匹に分裂。軽い',cost:180,lv:25,crane:1},
 niji:{i:15,n:'虹キャット',sp:1,de:2.4,say:'ブーメラン',cost:200,lv:25,crane:1}};
const SEED=[1,1,1,1,1,1,2,1,16,1,8,4,1,10,1,16,2,5,1,1,1,1,10,13,1,2,1,11,1,8,2,2,3,1,11,5,3,2,3,27,4,2,1,3,4,2,2,2,2,8];
// 積むもの：[幅, 高さ, 重さ]
const ITEM={c:[66,18,.0009],b:[46,42,.0011],s:[58,34,.0011],l:[128,16,.0009],n:[42,24,.0019],h:[74,15,.0014],z:[68,24,.0006],t:[36,34,.0005],y:[34,34,.0006],L:[190,16,.0009],H:[16,60,.0012]};
// そのレベルで初めて出るもの
const NEW={4:'よこにスワイプでのぞける',5:'猫缶がきた！',8:'本がきた！',10:'タワーが2つ！',12:'ざぶとんがきた！',16:'トイレットペーパー！',20:'毛糸玉がきた！',30:'タワーが3つ！',11:'かいだん！',13:'橋がかかった！',15:'きのこ！',18:'本のドミノ！',21:'おうち！',25:'かべ！',32:'ぐらぐら！',50:'おしろ！'};
const TYPE='mix n pyr gate h ped two kaidan z bridge heap kinoko t two domino pyr two house bridge gate twin wall two kinoko pyr domino tri gate zig heap ped tri kaidan two house pyr tri bridge wall domino zig house twin kinoko bridge two castle'.split(' '); // レベル4から
function stage(lv,seed){const q=lv>50?41+(lv-51)%10:lv,r=rnd((seed??SEED[q-1]??1)*7919+q*104729),k=Math.min(5,Math.floor((q-1)/6)),B=[];let base=0,line=70,shots=3,cx=292+Math.floor(r()*18-9);
 const col=(x,y0,list)=>{let y=y0;for(const b of list){const[w,h]=ITEM[b];B.push({t:b,x:x+(b==='c'||b==='h'?(B.length%2?3:-3):0),y:G-y-h/2,w,h});y+=h}return y};
 const R=(n,c)=>Array(n).fill(c),I=n=>Math.floor(r()*n);
 const done=(t,post=0,px=0)=>{const left=Math.min(...B.map(b=>b.x-b.w/2)),right=Math.max(...B.map(b=>b.x+b.w/2));return{t,q,B,base,cx,line,shots,post,px,left,right,heavy:q<9?[.5,.5,.55,.55,.6,.75,.95,1.2][q-1]:['pyr','kaidan'].includes(t)?1+k*.1:t==='house'||t==='castle'?.45:'bridge wall castle'.includes(t)?.6+k*.05:1.35+k*.24}};
 // レベル3までは、スワイプしなくても見えるところに置く
 if(q<=3){cx+=[34,44,53][q-1];if(q===1)col(cx,0,R(5+I(2),'c'));else if(q===2)col(cx,0,R(3,r()<.5?'b':'s'));else col(cx,0,R(8+I(2),'c'));return done(['cuke','box','tall'][q-1])}
 // そこから、少しずつ遠くなる
 cx+=70+Math.min(230,(q-4)*8);shots=4;
 const U=['c','b','s'];for(const[l,c]of[[5,'n'],[8,'h'],[12,'z'],[16,'t']])if(q>=l)U.push(c);
 const ball=q>=20,pick=()=>U[I(U.length)],H=b=>ITEM[b][1];
 // 下は箱、その上にいろいろ。まん中に毛糸玉がのることもある
 const heap=(h,top=ball&&r()<.6)=>{const L=[r()<.5?'b':'s'];let y=H(L[0]);while(y<h){const b=pick(),n=H(b)<20?2:1;for(let i=0;i<n;i++){L.push(b);y+=H(b)}}if(top)L.push('y');return L};
 const t=TYPE[q-4];
 if(t==='mix')col(cx,0,[...R(2,'b'),...R(3,'c')]),line=88;
 else if(t.length===1)col(cx,0,[...R(q>10?2:1,'b'),...R({n:5,h:7,z:5,t:3}[t],t),...(t==='t'?['z']:[])]);
 else if(t==='tall')col(cx,0,heap(170+k*10));
 else if(t==='heap')col(cx,0,heap(130+k*10));
 else if(t==='pyr'){const n=3,p=q>9&&r()<.5?'n':'b',[w,h]=ITEM[p],m=p==='n'?4:n;for(let y=0;y<m;y++)for(let i=0;i<m-y;i++)B.push({t:p,x:cx+(i-(m-y-1)/2)*(w+2),y:G-h/2-y*h,w,h});if(ball)col(cx,m*h,['y']);line=p==='n'?68:92;shots=5}
 else if(t==='gate'){const f=1+Math.min(2,Math.ceil(k/2));let y=0;for(let i=0;i<f;i++){for(const s of[-40,40])B.push({t:'b',x:cx+s,y:G-y-21,w:46,h:42});B.push({t:'l',x:cx,y:G-y-50,w:128,h:16});y+=58}col(cx,y,[...R(2,pick()),...(ball?['y']:[])]);line=66+58*(f-1);shots=5}
 else if(t==='twin'){col(cx-52,0,heap(100+k*8));col(cx+52,0,heap(110+k*8));shots=5}
 else if(t==='two'){const g=150+I(50);cx=Math.min(cx,500);col(cx,0,heap(95+k*8,q===20||undefined));col(cx+g,0,heap(125+k*8,q===20||undefined));shots=5}
 else if(t==='tri'){cx=Math.min(cx,450);for(let i=0;i<3;i++)col(cx+i*(118+I(16)),0,heap(90+I(40)));shots=6}
 else if(t==='kaidan'){for(const i of[0,1,2])col(cx+(i-1)*48,0,[...R(i+1,'b'),...(i?[pick()]:[]),...(i===2&&ball?['y']:[])]);shots=5}
 else if(t==='bridge'){for(const x of[-70,70])col(cx+x,0,r()<.5?['b','b']:['s','n','n']);B.push({t:'L',x:cx,y:G-92,w:190,h:16});col(cx-45,100,[pick(),pick()]);col(cx+45,100,ball?[pick(),'y']:[pick()]);line=104;shots=5}
 else if(t==='kinoko'){const y=col(cx,0,R(2+(k>3?1:0),'b'));col(cx,y,['l']);const p=r()<.5?'n':'t';for(const x of[-38,0,38])col(cx+x,y+16,[p]);col(cx,y+16+H(p),['z',...(ball?['y']:[])]);line=y-18}
 else if(t==='domino'){const n=q<20?5:7,g=26+I(8);for(let i=0;i<n;i++)B.push({t:'H',x:cx-60+i*g+(q>20&&i>3?44:0),y:G-30,w:16,h:60});if(q>20)col(cx-60+n*g+(64),0,[q>40?'b':'s','y']);line=q>20?48:36;if(q>20)shots=5}
 else if(t==='house'){for(const x of[-66,66])col(cx+x,0,['b','b']);col(cx,0,r()<.5?['t','t']:['s','s']);B.push({t:'L',x:cx,y:G-92,w:190,h:16});for(const x of[-46,0,46])col(cx+x,100,['n']);for(const x of[-23,23])col(cx+x,124,['n']);col(cx,148,['z']);line=104;shots=5}
 else if(t==='wall'){for(const x of[-48,0,48])col(cx+x,0,['b','b',pick()]);line=90;shots=5}
 else if(t==='zig'){let y=0,i=0;while(y<185){const b=['b','s','n','z'][I(4)],[w,h]=ITEM[b];B.push({t:b,x:cx+(i++%2?8:-8),y:G-y-h/2,w,h});y+=h}}
 else if(t==='castle'){for(const x of[-96,96])col(cx+x,0,['b','b','b','y']);for(const x of[-48,0,48])col(cx+x,0,['b','b']);col(cx,84,['z','n','y']);line=100;shots=6}
 else{base=54+k*10;col(cx,base,heap(80+k*8));line=base+50}
 // つめとぎ柱：手前に立って、まっすぐな弾をじゃまする
 const post=q>5&&r()<.55?36+I(t==='bridge'?16:24+k*7):0,px=Math.round(Math.min(...B.map(b=>b.x-b.w/2)))-60-I(40);
 return done(t,post,px)}
function make(M,lv,seed){const d=stage(lv,seed),eng=M.Engine.create({enableSleeping:true,positionIterations:10,velocityIterations:8});eng.gravity.y=1;
 const st={isStatic:true,friction:.9},fix=[M.Bodies.rectangle(W/2,G+40,2400,80,st)];if(d.base)fix.push(M.Bodies.rectangle(d.cx,G-d.base/2,92,d.base,st));
 if(d.post)fix.push(M.Bodies.rectangle(d.px,G-d.post/2,18,d.post,st));
 const blocks=d.B.map(b=>{const thin='clhzLH'.includes(b.t),op={friction:b.t==='z'?1:b.t==='h'?.6:.75,frictionStatic:1.1,restitution:b.t==='y'?.35:.02,density:ITEM[b.t][2]*d.heavy,chamfer:thin?{radius:4}:undefined},o=b.t==='y'?M.Bodies.circle(b.x,b.y,b.w/2,op):M.Bodies.rectangle(b.x,b.y,b.w,b.h,op);o.t=b.t;o.w=b.w;o.h=b.h;return o});
 M.Composite.add(eng.world,[...fix,...blocks]);const S={M,eng,blocks,d,lineY:G-d.line,cat:null,ties:[],f:0};
 M.Events.on(eng,'collisionStart',e=>{const c=S.cat;if(!c)return;for(const{bodyA:a,bodyB:b}of e.pairs){const own=q=>q===c.b||c.ex.includes(q),o=own(a)?b:own(b)?a:null;if(!o||own(o))continue;if(!c.hit){c.hit=S.f;S.onhit?.(c,Math.hypot(c.b.velocity.x,c.b.velocity.y))}
   // もち：当たったものに、くっつく
   if(c.k==='mochi'&&!o.isStatic&&S.ties.length<4&&!S.ties.some(t=>t.o===o)){const t=M.Constraint.create({bodyA:c.b,bodyB:o,pointA:{x:0,y:0},pointB:rot({x:c.b.position.x-o.position.x,y:c.b.position.y-o.position.y},-o.angle),stiffness:.6,length:0});t.o=o;S.ties.push(t);S.tie=1}}});
 return S}
const rot=(p,a)=>({x:p.x*Math.cos(a)-p.y*Math.sin(a),y:p.x*Math.sin(a)+p.y*Math.cos(a)});
// ang：右向き0、上がマイナス　pow：0〜1
function shoot(S,k,ang,pow){const{M}=S,K=KIND[k],v=(5+10.5*pow)*K.sp,b=M.Bodies.circle(SX,SY,18,{friction:.5,restitution:k==='mochi'?0:.25,density:.0016*K.de,frictionAir:.002,sleepThreshold:Infinity});
 if(k==='rug'){b.collisionFilter.category=2;S.blocks.forEach(o=>o.collisionFilter.mask=0xFFFFFFFD)}
 M.Body.setVelocity(b,{x:Math.cos(ang)*v,y:Math.sin(ang)*v});M.Composite.add(S.eng.world,b);S.cat={b,k,t:0,ang,v,hit:0,ex:[]};S.ties=[];S.f=S.f||1;S.blocks.forEach(o=>M.Sleeping.set(o,false))}
// 空中で3匹に分かれる（押したとき、または少しあとに自動で）
function split(S){const c=S.cat,M=S.M;if(!c||c.k!=='kushi'||c.ex.length||c.hit)return false;const{x,y}=c.b.velocity,p=c.b.position;for(const s of[-1,1]){const b=M.Bodies.circle(p.x,p.y+s*30,15,{friction:.5,restitution:.25,density:.0016*KIND.kushi.de,frictionAir:.002,sleepThreshold:Infinity});M.Body.setVelocity(b,{x:x*(1-s*.04),y:y+s*1.7});M.Composite.add(S.eng.world,b);c.ex.push(b)}M.Body.scale(c.b,15/18,15/18);return true}
function tick(S){const{M,cat:c}=S;S.f++;if(c){c.t++;const g=S.eng.gravity,m=c.b.mass;
  if(c.k==='tori'&&!c.hit){c.b.force.y-=m*g.y*g.scale*.92}
  else if(c.k==='kushi'&&c.t===20+Math.round(Math.max(0,S.d.cx-300)/14))split(S);
  else if(c.k==='rug'){const q=c.t;M.Body.setVelocity(c.b,q<16?{x:Math.cos(c.ang)*c.v,y:Math.sin(c.ang)*c.v*.8}:{x:Math.sin(q*.07)*2.2+.5,y:c.b.position.y>G-24?0:1.15+Math.sin(q*.14)*.7});M.Body.setAngle(c.b,Math.sin(q*.07)*.5)}
  else if(c.k==='niji'&&c.t<112){const T=112,a=c.t/T*Math.PI*2,V=11.5*Math.max(1,(S.d.right-SX+20)/410),ux=Math.cos(c.ang),uy=Math.sin(c.ang),f=Math.cos(a/2)*V,s=-Math.sin(a/2)*V*.42;M.Body.setVelocity(c.b,{x:ux*f-uy*s*.6,y:uy*f+ux*s*(c.t<56?1:-1.5)});M.Body.setAngularVelocity(c.b,.32)}
  if(S.tie){S.tie=0;for(const t of S.ties)if(!t.on){t.on=1;M.Composite.add(S.eng.world,t)}}}
 M.Engine.update(S.eng,1000/60);
 for(let i=S.blocks.length;i--;){const o=S.blocks[i];if(o.position.x>W+800||o.position.x<-800||o.position.y>G+80){M.Composite.remove(S.eng.world,o);S.blocks.splice(i,1)}}}
const endShot=S=>{if(!S.cat)return;S.ties.forEach(t=>S.M.Composite.remove(S.eng.world,t));S.M.Composite.remove(S.eng.world,[S.cat.b,...S.cat.ex]);S.blocks.forEach(o=>S.M.Sleeping.set(o,false));S.ties=[];S.cat=null};
// 飛ばした猫の出番が終わったか
const spent=c=>c.t>(c.k==='niji'?125:c.k==='rug'?230:95)&&(c.hit||c.t>190);
const over=S=>S.blocks.filter(o=>o.bounds.min.y<S.lineY-1).length; // 線より上に残っている数
const calm=S=>S.blocks.every(o=>o.isSleeping||(o.speed<.18&&Math.abs(o.angularVelocity)<.01));
const api={W,G,SX,SY,KIND,SEED,stage,NEW,spent,make,shoot,split,tick,endShot,over,calm};
if(typeof module!=='undefined')module.exports=api;else root.NK=api;
})(typeof self!=='undefined'?self:this);
