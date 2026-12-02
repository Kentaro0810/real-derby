'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const tracks=[['蒼京','左','芝530mの長い直線', [1200,1400,1600,1800,2000,2400,2500,3400]],['王都','右','急坂と内外回り',[1200,1600,1800,2000,2200,2400,3000]],['港南','右','小回り・先行有利',[1000,1200,1400,1700,1800,2000]],['北陵','右','洋芝と長い上り坂',[1200,1500,1800,2000,2600]],['白海','右','平坦な高速コース',[1000,1200,1600,1800,2000]],['天城','左','大回り・緩い上り',[1400,1600,1800,2000,2400,3200]],['瀬戸内','右','急コーナーと短い直線',[1200,1400,1600,1800,2200]],['神嶺','右','内外で性格が変化',[1200,1400,1600,2000,2200,3000]],['緑川','左','深いダート中心',[1000,1200,1400,1600,1800,2100]],['潮風','左','海風が強い平坦コース',[1000,1200,1600,1800,2000,2400]],['雪代','右','寒冷地の洋芝',[1200,1500,1800,2000,2600,3200]],['南雲','右','高温多湿・軽い芝',[1000,1200,1400,1600,1800,2000]]];
const jockeyFirst=['相沢','一ノ瀬','大河内','神谷','北村','久世','黒川','小池','斎藤','榊原','篠宮','白石','高瀬','滝本','千葉','月岡','堂本','長峰','成瀬','西園','橋爪','早川','平良','藤森','星野','松永','水城','三浦','宮原','村瀬','森下','矢島','山吹','結城','吉岡','若林'];
const firstNames=['駿','蓮','悠真','誠司','海斗','拓海','直樹','亮','大地','颯太','隼人','玲奈','美月','葵','雄介','圭介','和馬','蒼'];
const prefixes=['アストラ','グラン','ノーブル','ルミナス','エターナル','オーシャン','サンダー','ブルー','ミッドナイト','セレスティアル','ロイヤル','クリムゾン','シルバー','ヴェロシティ','スター','フローラル','ブレイブ','ミラージュ','アルティメット','ホワイト','レイジング','ゴールデン','ソニック','ディープ'];
const suffixes=['ヴェイル','クラウン','レイン','ハート','ギア','リード','オービット','ベル','セイバー','ノヴァ','ウイング','アロー','スピリット','ロード','ブリーズ','ミスト','フレア','ソング','クエスト','レガシー','ブレイド','リバー','ホープ','キング'];
const styles=['大逃げ','逃げ','先行','好位差し','差し','追込','自在'];
const weatherTypes=[['快晴',0,1.05],['晴',0,1],['曇',0,1],['小雨',1.2,.98],['雨',5,.94],['強い雨',12,.88],['霧',.3,.96],['強風',0,.93]];
const typeNames={win:'単勝',place:'複勝',quinella:'馬連',exacta:'馬単',wide:'ワイド',trio:'3連複',trifecta:'3連単'};
const required={win:1,place:1,quinella:2,exacta:2,wide:2,trio:3,trifecta:3};
const returns={win:.80,place:.80,quinella:.775,exacta:.75,wide:.775,trio:.75,trifecta:.725};
let save=JSON.parse(localStorage.getItem('realDerbySave')||'null')||{balance:100000,totalBet:0,totalReturn:0,races:0,wins:0,best:0,history:[]};
let race=null, slip=[], selected=[], running=false;
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)], clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function normal(){let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
function money(n){return Math.floor(n).toLocaleString('ja-JP')}
function horseName(i){return prefixes[(i*7+Math.floor(Math.random()*prefixes.length))%prefixes.length]+suffixes[(i*11+Math.floor(Math.random()*suffixes.length))%suffixes.length]}
function makeRace(){
 const ti=Math.floor(Math.random()*tracks.length),t=tracks[ti],surface=ti===8||Math.random()<.30?'ダート':'芝',distance=pick(t[3]);
 const w=pick(weatherTypes),temp=Math.round(rnd(ti===10?3:12,ti===11?32:27)),wind=+rnd(1,9).toFixed(1),condition=w[1]>=10?'不良':w[1]>=4?'重':w[1]>0?'稍重':'良';
 const horses=Array.from({length:12},(_,i)=>{const ability=rnd(68,96),distancePeak=pick([1200,1400,1600,1800,2000,2400,3000]),surfaceBias=rnd(.9,1.1),stability=rnd(.5,1),conditionNow=rnd(.94,1.04),jSkill=rnd(64,94),style=pick(styles);return{id:i+1,name:horseName(i+Date.now()%99),sex:pick(['牡','牡','牡','牝','牝','せん']),age:Math.floor(rnd(3,8)),weight:pick([54,55,56,57,58]),jockey:pick(jockeyFirst)+pick(firstNames),jSkill,style,ability,distancePeak,surfaceBias,stability,conditionNow,form:Array.from({length:4},()=>Math.ceil(rnd(1,13))).join('-'),odds:0,botWin:0,score:0,progress:0,finish:0,event:'',lane:i};});
 horses.forEach(h=>{let distFit=clamp(1-Math.abs(distance-h.distancePeak)/5000,.80,1.05),surf=surface==='芝'?h.surfaceBias:2-h.surfaceBias,weatherFit=1+(w[1]>0?rnd(-.045,.045):0);h.publicPower=h.ability*distFit*surf*h.conditionNow*weatherFit*(.92+h.jSkill/1000);});
 const weights=horses.map(h=>Math.exp((h.publicPower-78)/6)*rnd(.82,1.18)),sum=weights.reduce((a,b)=>a+b,0),pool=Math.floor(rnd(18000000,160000000));horses.forEach((h,i)=>{h.botWin=Math.max(10000,Math.floor(pool*weights[i]/sum));h.odds=Math.max(1.1,Math.floor((pool*.8/h.botWin)*10)/10)});
 race={id:Date.now(),track:t,name:`第${Math.floor(rnd(1,13))}競走 ${pick(['オープン特別','チャンピオンカップ','スプリント賞','クラシックトライアル','記念競走','3歳以上1勝クラス'])}`,surface,distance,weather:w[0],rain:w[1],weatherFactor:w[2],temp,wind,condition,horses,pool,tickets:[],finished:false,forecast:makeForecast(w,temp),result:[]};slip=[];selected=[];renderAll();
}
function makeForecast(w,temp){return Array.from({length:5},(_,i)=>({time:`${10+i*2}:00`,name:i<2?w[0]:Math.random()<.35?pick(weatherTypes)[0]:w[0],temp:temp+Math.round(rnd(-2,2))}))}
function renderAll(){
 $('#balance').textContent=money(save.balance);if(!race)return;
 $('#meetingTitle').textContent=`${race.track[0]}競馬場`;$('#conditions').textContent=`${race.name}・${race.surface}${race.distance}m・${race.condition}`;$('#weatherName').textContent=race.weather;$('#weatherDetail').textContent=`${race.temp}℃　風速${race.wind}m/s　降水${race.rain}mm/h`;
 $('#raceInfo').innerHTML=`<div class="info-lines"><div>距離<br><b>${race.surface} ${race.distance}m</b></div><div>出走<br><b>12頭</b></div><div>回り<br><b>${race.track[1]}回り</b></div><div>条件<br><b>${race.name.split(' ')[1]}</b></div></div>`;
 $('#trackInfo').innerHTML=`<p><b>${race.track[2]}</b></p><p>馬場：${race.condition}　気温：${race.temp}℃<br>風速：${race.wind}m/s　天候は走行抵抗とスタミナに影響</p>`;$('#forecast').innerHTML=race.forecast.map(f=>`<div><small>${f.time}</small><b>${f.name}</b><small>${f.temp}℃</small></div>`).join('');
 const colors=['#fff','#222','#e33','#2764d7','#ffd23f','#3a9d55','#f08fc7','#f39727','#86d6e8','#9b6bd3','#8b5a2b','#cad4d0'];
 $('#entries').innerHTML=race.horses.map((h,i)=>`<tr><td><span class="frame" style="background:${colors[i]};color:${i===1?'white':'#111'}">${h.id}</span></td><td><b>${h.name}</b></td><td>${h.sex}${h.age}</td><td>${h.weight}</td><td>${h.jockey}</td><td>${h.style}</td><td>${h.form}</td><td class="odds">${h.odds.toFixed(1)}</td></tr>`).join('');
 $('#raceTitle').textContent=`${race.track[0]} ${race.name}`;$('#raceCondition').textContent=`${race.surface}${race.distance}m　${race.weather}　${race.condition}`;renderSelector();renderSlip();renderTickets();renderStats();drawTrack();$('#startRace').disabled=race.finished||running;
}
function renderSelector(){const type=$('#betType').value,n=required[type];$('#selectionHelp').textContent=`${typeNames[type]}：${n}頭を${type==='quinella'||type==='wide'||type==='trio'?'順不同で':'選択'}してください。`;$('#horseSelector').innerHTML=race.horses.map(h=>`<button class="horse-pick ${selected.includes(h.id)?'selected':''}" data-id="${h.id}">${h.id} ${h.name}<br><small>${h.odds.toFixed(1)}倍</small></button>`).join('');$$('.horse-pick').forEach(b=>b.onclick=()=>{let id=+b.dataset.id;if(selected.includes(id))selected=selected.filter(x=>x!==id);else{if(selected.length>=n)selected.shift();selected.push(id)}renderSelector()})}
function keyFor(type,sel){let x=[...sel];if(['quinella','wide','trio'].includes(type))x.sort((a,b)=>a-b);return x.join('-')}
function renderSlip(){const total=slip.reduce((s,t)=>s+t.stake,0);$('#slip').innerHTML=slip.length?slip.map((t,i)=>`<div class="ticket-row"><span>${typeNames[t.type]} ${t.key}</span><b>${money(t.stake)}G <button data-del="${i}" class="danger">×</button></b></div>`).join(''):'<p class="muted">買い目はまだありません。</p>';$('#totalStake').textContent=money(total);$('#buy').disabled=!slip.length||total>save.balance;$$('[data-del]').forEach(b=>b.onclick=()=>{slip.splice(+b.dataset.del,1);renderSlip()})}
function renderTickets(){let ts=race.tickets;$('#tickets').innerHTML=ts.length?ts.map(t=>`<div class="ticket-row"><span>${typeNames[t.type]} ${t.key}</span><b>${money(t.stake)}G</b></div>`).join(''):'<p class="muted">購入済み馬券はありません。</p>'}
function addTicket(){let type=$('#betType').value,n=required[type],stake=Math.floor(+( $('#stake').value||0)/100)*100;if(selected.length!==n)return alert(`${n}頭選んでください。`);if(stake<100)return alert('100G以上を入力してください。');let key=keyFor(type,selected);if(slip.some(t=>t.type===type&&t.key===key))return alert('同じ買い目が入っています。');slip.push({type,key,selection:[...selected],stake});selected=[];renderSelector();renderSlip()}
function buy(){let total=slip.reduce((s,t)=>s+t.stake,0);if(total>save.balance)return;save.balance-=total;save.totalBet+=total;race.tickets.push(...slip);slip=[];saveNow();renderAll()}
function raceScore(h){let dist=clamp(1-Math.abs(race.distance-h.distancePeak)/4700,.78,1.06),surf=race.surface==='芝'?h.surfaceBias:2-h.surfaceBias,weather=1+(race.rain>0?rnd(-.05,.05):0),dayVariance=1+normal()*(.012+(1-h.stability)*.025);let styleFit=1;if(race.wind>6&&['大逃げ','逃げ'].includes(h.style))styleFit-=.025;if(race.condition!=='良'&&h.style==='追込')styleFit+=.01;let start=normal()*(100-h.jSkill)/900;h.event='';if(Math.random()<.06+(1-h.stability)*.05){start-=rnd(.015,.05);h.event='出遅れ'}if(Math.random()<.10&&['差し','追込'].includes(h.style)){styleFit-=rnd(.01,.035);h.event=h.event||'進路取りに時間'}if(Math.random()<.08&&['逃げ','大逃げ'].includes(h.style)){styleFit+=rnd(.005,.025);h.event=h.event||'単騎で展開有利'}return h.ability*dist*surf*h.conditionNow*weather*dayVariance*styleFit*(.94+h.jSkill/1600)+start*100+rnd(-.8,.8)}
async function startRace(){if(running||race.finished)return;running=true;$('#startRace').disabled=true;race.horses.forEach(h=>{h.score=raceScore(h);h.progress=0});let maxScore=Math.max(...race.horses.map(h=>h.score)),duration=11000,begin=performance.now(),lastCall=0;return new Promise(resolve=>{function tick(now){let p=clamp((now-begin)/duration,0,1),eased=p<.75?p*.88:p*.88+(p-.75)*1.48;race.horses.forEach((h,i)=>{let pace=(h.score/maxScore)*(.965+rnd(-.001,.001));let styleBoost=(h.style==='逃げ'||h.style==='大逃げ')?(1-p)*.08:(h.style==='追込'?p*p*.055:0);h.progress=clamp(eased*pace+styleBoost,0,1.02)});drawTrack();if(p-lastCall>.12){lastCall=p;comment(p)}if(p<1)requestAnimationFrame(tick);else{finishRace();resolve()}}requestAnimationFrame(tick)})}
function comment(p){let lead=[...race.horses].sort((a,b)=>b.progress-a.progress)[0];let msg=p<.12?`スタートしました！ ${lead.name}が先手を主張します。`:p<.45?`向こう正面、先頭は${lead.name}。馬群は縦長です。`:p<.72?`第4コーナーへ。${lead.name}が先頭、後続も差を詰めます。`:`残り${Math.max(100,Math.round((1-p)*race.distance/100)*100)}m！ ${lead.name}が粘る、外から各馬が追い込む！`;$('#commentary').textContent=msg}
function finishRace(){race.result=[...race.horses].sort((a,b)=>b.score-a.score);race.result.forEach((h,i)=>h.finish=i+1);let top=race.result.slice(0,3).map(h=>h.id),payout=0,detail=[];for(const t of race.tickets){let hit=false;if(t.type==='win')hit=t.selection[0]===top[0];if(t.type==='place')hit=top.includes(t.selection[0]);if(t.type==='quinella'||t.type==='wide')hit=t.selection.every(x=>top.slice(0,t.type==='wide'?3:2).includes(x));if(t.type==='exacta')hit=t.selection[0]===top[0]&&t.selection[1]===top[1];if(t.type==='trio')hit=t.selection.every(x=>top.includes(x));if(t.type==='trifecta')hit=t.selection.join('-')===top.join('-');if(hit){let odds=calcOdds(t,top);let pay=Math.max(100,Math.floor(t.stake*odds/10)*10);payout+=pay;detail.push(`${typeNames[t.type]} ${t.key}：${money(pay)}G`)}}
 save.balance+=payout;save.totalReturn+=payout;save.races++;if(payout>0)save.wins++;save.best=Math.max(save.best,payout);save.history.unshift({race:`${race.track[0]} ${race.name}`,winner:race.result[0].name,payout,date:new Date().toLocaleString('ja-JP')});save.history=save.history.slice(0,30);race.finished=true;running=false;saveNow();$('#commentary').textContent=`ゴール！ 1着は${race.result[0].name}。${race.result[0].event||'能力と適性を発揮しました。'}`;$('#resultPanel').innerHTML=`<h3>確定</h3>${race.result.slice(0,8).map((h,i)=>`<div class="result-row ${i<3?'top':''}"><b>${i+1}着</b><span>${h.id} ${h.name}</span><small>${h.event||'力を発揮'}</small></div>`).join('')}<h3>払戻</h3><p>${detail.length?detail.join('<br>'):'購入馬券の的中はありません。'}</p><p><b>合計 ${money(payout)}G</b></p>`;renderAll()}
function calcOdds(t,top){if(t.type==='win')return race.horses.find(h=>h.id===top[0]).odds;if(t.type==='place')return Math.max(1.1,race.horses.find(h=>h.id===t.selection[0]).odds*.32);let probs=t.selection.map(id=>1/race.horses.find(h=>h.id===id).odds);let base=1/probs.reduce((a,b)=>a*b,1);let factor={quinella:.42,wide:.14,exacta:.8,trio:.36,trifecta:1.55}[t.type];return clamp(base*factor*returns[t.type],1.2,5000)}
function drawTrack(){
 let c=$('#raceCanvas'),x=c.getContext('2d'),W=c.width,H=c.height;
 x.clearRect(0,0,W,H);
 if(!race){return}
 const dirt=race.surface==='ダート';
 x.fillStyle=dirt?'#466b3d':'#3e7e35';x.fillRect(0,0,W,H);
 // Oval racecourse: outer rail, track, inner field
 x.save();x.translate(W/2,H/2);
 x.lineWidth=118;x.strokeStyle=dirt?'#c9a36c':'#76b55b';
 x.beginPath();x.ellipse(0,0,W*.39,H*.32,0,0,Math.PI*2);x.stroke();
 x.lineWidth=6;x.strokeStyle='#f7f7f2';
 x.beginPath();x.ellipse(0,0,W*.445,H*.425,0,0,Math.PI*2);x.stroke();
 x.beginPath();x.ellipse(0,0,W*.335,H*.215,0,0,Math.PI*2);x.stroke();
 x.fillStyle='#38722f';x.beginPath();x.ellipse(0,0,W*.32,H*.20,0,0,Math.PI*2);x.fill();
 x.fillStyle='#ffffffdd';x.font='bold 22px sans-serif';x.textAlign='center';
 x.fillText(`${race.track[0]}競馬場`,0,-8);x.font='16px sans-serif';x.fillText(`${race.surface}${race.distance}m・${race.track[1]}回り`,0,18);
 x.restore();
 // finish line at right straight
 const finishX=W*.89;x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.moveTo(finishX,H*.31);x.lineTo(finishX,H*.69);x.stroke();
 x.fillStyle='#fff';x.font='bold 17px sans-serif';x.textAlign='center';x.fillText('GOAL',finishX,H*.27);
 const colors=['#fff','#222','#e33','#2764d7','#ffd23f','#3a9d55','#f08fc7','#f39727','#86d6e8','#9b6bd3','#8b5a2b','#cad4d0'];
 race.horses.forEach((h,i)=>{
   // Start at lower-right, travel clockwise one lap, finish at right side
   const theta=Math.PI*.10+h.progress*Math.PI*2;
   const lane=(i-5.5)*3.2;
   const rx=W*.39+lane, ry=H*.32+lane*.45;
   const px=W/2+rx*Math.cos(theta), py=H/2+ry*Math.sin(theta);
   x.fillStyle=colors[i];x.strokeStyle='#222';x.lineWidth=1.5;
   x.beginPath();x.ellipse(px,py,15,10,theta+Math.PI/2,0,Math.PI*2);x.fill();x.stroke();
   x.fillStyle=i===1?'#fff':'#111';x.font='bold 13px sans-serif';x.textAlign='center';x.fillText(h.id,px,py+5);
 });
}
function renderStats(){let rate=save.totalBet?save.totalReturn/save.totalBet*100:0;$('#statsCards').innerHTML=`<div class="stat">所持金<b>${money(save.balance)}G</b></div><div class="stat">回収率<b>${rate.toFixed(1)}%</b></div><div class="stat">的中レース<b>${save.wins}/${save.races}</b></div><div class="stat">最高払戻<b>${money(save.best)}G</b></div>`;$('#history').innerHTML=save.history.length?save.history.map(h=>`<div class="ticket-row"><span>${h.date}<br>${h.race}・1着 ${h.winner}</span><b>${money(h.payout)}G</b></div>`).join(''):'<p class="muted">まだ履歴はありません。</p>'}
function saveNow(){localStorage.setItem('realDerbySave',JSON.stringify(save));$('#balance').textContent=money(save.balance);renderStats()}
$$('nav button').forEach(b=>b.onclick=()=>{$$('nav button').forEach(x=>x.classList.toggle('active',x===b));$$('.view').forEach(v=>v.classList.toggle('active',v.id===b.dataset.view));if(b.dataset.view==='race')drawTrack()});$('#easyBet').onclick=()=>{document.querySelector('[data-view="bet"]').click();$('#betType').value='win';selected=[];renderSelector()};$('#betType').onchange=()=>{selected=[];renderSelector()};$('#addTicket').onclick=addTicket;$('#buy').onclick=buy;$('#clearSlip').onclick=()=>{slip=[];renderSlip()};$('#newRace').onclick=()=>{if(running)return;if(race&&!race.finished&&!confirm('現在のレースを破棄しますか？購入済み馬券は返還されません。'))return;makeRace()};$('#startRace').onclick=startRace;
$('#exportSave').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(save,null,2)],{type:'application/json'}));a.download='REAL_DERBY_save.json';a.click();URL.revokeObjectURL(a.href)};$('#importSave').onchange=e=>{let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let d=JSON.parse(r.result);if(typeof d.balance!=='number')throw 0;save=d;saveNow();alert('読み込みました。')}catch{alert('対応するセーブデータではありません。')}};r.readAsText(f)};$('#resetSave').onclick=()=>{if(confirm('全成績を初期化しますか？')){localStorage.removeItem('realDerbySave');location.reload()}};
if('serviceWorker'in navigator)navigator.serviceWorker.register('./service-worker.js').catch(()=>{});makeRace();
