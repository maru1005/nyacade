// にゃにゃっと：ステージの形と、猫ごとの飛び方（画面とテストの両方から使う）
(root=>{
const W=400,G=520,SX=80,SY=404; // 横幅、床の高さ、パチンコの位置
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
const SEED=[1, 1, 1, 1, 1, 4, 1, 2, 1, 2, 1, 22, 1, 2, 10, 16, 5, 4, 4, 8, 1, 2, 19, 3, 14, 9, 3, 3, 2, 5, 3, 3, 14, 3, 3, 3, 16, 2, 4, 2];
function stage(lv,seed){const q=lv>40?31+(lv-41)%10:lv,r=rnd((seed??SEED[q-1]??1)*7919+q*104729),k=Math.min(5,Math.floor((q-1)/6)),T=['cuke','box','tall','mix','pyr','gate','twin','ped'],t=q<=8?T[q-1]:T[Math.floor(r()*8)],B=[];let base=0,line=70,shots=3;const cx=292+Math.floor(r()*18-9);
 const col=(x,y0,list)=>{let y=y0;for(const b of list){const[w,h]={c:[66,18],b:[46,42],s:[58,34],l:[128,16]}[b];B.push({t:b,x:x+(b==='c'?(B.length%2?3:-3):0),y:G-y-h/2,w,h});y+=h}return y};
 const R=(n,c)=>Array(n).fill(c);
 if(t==='cuke')col(cx,0,R(5+k+Math.floor(r()*2),'c'));
 else if(t==='tall')col(cx,0,R(8+k+Math.floor(r()*2),'c'));
 else if(t==='box')col(cx,0,R(3+Math.ceil(k*.6),r()<.5?'b':'s'));
 else if(t==='mix')col(cx,0,[...R(2+Math.floor(k/2),'b'),...R(3+Math.floor(k/2),'c')]),line=q===4?88:70;
 else if(t==='pyr'){const n=3+(k>2?1:0);for(let y=0;y<n;y++)for(let i=0;i<n-y;i++)B.push({t:'b',x:cx+(i-(n-y-1)/2)*48,y:G-21-y*42,w:46,h:42});line=92;shots=4}
 else if(t==='gate'){const f=1+Math.min(2,Math.ceil(k/2));let y=0;for(let i=0;i<f;i++){for(const s of[-40,40])B.push({t:'b',x:cx+s,y:G-y-21,w:46,h:42});B.push({t:'l',x:cx,y:G-y-50,w:128,h:16});y+=58}col(cx,y,R(2+Math.floor(k/2),'c'));line=66+58*(f-1);shots=4}
 else if(t==='twin'){col(235,0,R(5+k,'c'));col(338,0,[...R(3+Math.floor(k/2),'b')]);shots=4}
 else{base=54+k*10;col(cx,base,r()<.5?R(3+Math.floor(k/2),'b'):[...R(1,'s'),...R(4+Math.floor(k/2),'c')]);line=base+50}
 // つめとぎ柱：手前に立って、まっすぐな弾をじゃまする
 const post=q>5&&r()<.62?46+Math.floor(r()*(50+k*12)):0,px=176+Math.floor(r()*14);
 return{t,B,base,cx,line,shots,post,px,heavy:(q<4||q===4||q===6?1:1.35)+k*.3}}
function make(M,lv,seed){const d=stage(lv,seed),eng=M.Engine.create({enableSleeping:true,positionIterations:10,velocityIterations:8});eng.gravity.y=1;
 const st={isStatic:true,friction:.9},fix=[M.Bodies.rectangle(W/2,G+40,2400,80,st)];if(d.base)fix.push(M.Bodies.rectangle(d.cx,G-d.base/2,92,d.base,st));
 if(d.post)fix.push(M.Bodies.rectangle(d.px,G-d.post/2,18,d.post,st));
 const blocks=d.B.map(b=>{const o=M.Bodies.rectangle(b.x,b.y,b.w,b.h,{friction:.75,frictionStatic:1.1,restitution:.02,density:(b.t==='c'||b.t==='l'?.0009:.0011)*d.heavy,chamfer:b.t==='c'||b.t==='l'?{radius:4}:undefined});o.t=b.t;o.w=b.w;o.h=b.h;return o});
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
  else if(c.k==='kushi'&&c.t===20)split(S);
  else if(c.k==='rug'){const q=c.t;M.Body.setVelocity(c.b,q<16?{x:Math.cos(c.ang)*c.v,y:Math.sin(c.ang)*c.v*.8}:{x:Math.sin(q*.07)*2.2+.5,y:c.b.position.y>G-24?0:1.15+Math.sin(q*.14)*.7});M.Body.setAngle(c.b,Math.sin(q*.07)*.5)}
  else if(c.k==='niji'&&c.t<112){const T=112,a=c.t/T*Math.PI*2,V=11.5,ux=Math.cos(c.ang),uy=Math.sin(c.ang),f=Math.cos(a/2)*V,s=-Math.sin(a/2)*V*.42;M.Body.setVelocity(c.b,{x:ux*f-uy*s*.6,y:uy*f+ux*s*(c.t<56?1:-1.5)});M.Body.setAngularVelocity(c.b,.32)}
  if(S.tie){S.tie=0;for(const t of S.ties)if(!t.on){t.on=1;M.Composite.add(S.eng.world,t)}}}
 M.Engine.update(S.eng,1000/60);
 for(let i=S.blocks.length;i--;){const o=S.blocks[i];if(o.position.x>W+800||o.position.x<-800||o.position.y>G+80){M.Composite.remove(S.eng.world,o);S.blocks.splice(i,1)}}}
const endShot=S=>{if(!S.cat)return;S.ties.forEach(t=>S.M.Composite.remove(S.eng.world,t));S.M.Composite.remove(S.eng.world,[S.cat.b,...S.cat.ex]);S.blocks.forEach(o=>S.M.Sleeping.set(o,false));S.ties=[];S.cat=null};
const over=S=>S.blocks.filter(o=>o.bounds.min.y<S.lineY-1).length; // 線より上に残っている数
const calm=S=>S.blocks.every(o=>o.isSleeping||(o.speed<.18&&Math.abs(o.angularVelocity)<.01));
const api={W,G,SX,SY,KIND,SEED,stage,make,shoot,split,tick,endShot,over,calm};
if(typeof module!=='undefined')module.exports=api;else root.NK=api;
})(typeof self!=='undefined'?self:this);
