// にゃーケード共通のコイン財布。ゲームは iframe の中で動くので、親のページの財布をそのまま使う
(()=>{
 try{if(parent!==self&&parent.Nya){self.Nya=parent.Nya;return}}catch{}
 const KEY='nyacade';let d={m:30,day:''};
 try{d={...d,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
 const subs=[],save=n=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}subs.forEach(f=>f(d.m,n))};
 self.Nya={
  get medals(){return d.m},
  add(n){d.m+=n;save(n)},
  spend(n){if(d.m<n)return false;d.m-=n;save(-n);return true},
  on(f){subs.push(f);f(d.m,0)},
  // 1日1回のコイン
  daily(){const t=new Date(),k=[t.getFullYear(),t.getMonth()+1,t.getDate()].join('-');if(d.day===k)return 0;const first=!d.day;d.day=k;if(first){save(0);return 0}d.m+=20;save(20);return 20},
  // 足りなくなったら猫がくれる
  rescue(){if(d.m>=3)return 0;d.m+=10;save(10);return 10}};
})();
// ねこの一覧：n名前 r★の数（cats.webp の並び順と同じ。足すときは必ず最後に）
self.NYA_CATS=[['みけ',1],['くろ',1],['しろ',1],['ちゃトラ',1],['サバトラ',1],['ハチワレ',1],['サビ',1],['シャム',1],['うし',1],['きんいろ',2],['メタル',2],['もっち猫',2],['タコネッコ',3],['イカ耳ねこ',3],['ねこ串',4],['虹キャット',4],['猫のじゅーたん',5],['キャットリー',3]].map(([n,r])=>({n,r}));
