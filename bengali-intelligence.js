/* Independent Bengali / Bangla-English purchase parser for Tally Tote. */
(() => {
  'use strict';
  const MODEL_URL = './bengali-model.json';
  const USER_ALIASES_KEY = 'tallytote_bengali_product_aliases_v1';
  const state = { model: null, promise: null, ready: false, failed: false, metadata: null, productAliases: Object.create(null) };
  try { const raw=globalThis.localStorage?.getItem(USER_ALIASES_KEY); if(raw){const parsed=JSON.parse(raw); if(parsed && typeof parsed==='object' && !Array.isArray(parsed)) Object.assign(state.productAliases,parsed);} } catch(error) { console.warn('Tally Tote could not read Bengali product corrections:',error); }
  const DIGITS = '০১২৩৪৫৬৭৮৯';
  const UNITS = Object.freeze({
    kg:'kg',kgs:'kg',kilo:'kg',kilos:'kg',kilogram:'kg',kilograms:'kg',g:'g',gm:'g',gms:'g',gram:'g',grams:'g',
    l:'litres',ltr:'litres',ltrs:'litres',litre:'litres',litres:'litres',liter:'litres',liters:'litres',ml:'ml',
    millilitre:'ml',millilitres:'ml',milliliter:'ml',milliliters:'ml',packet:'packets',packets:'packets',pkt:'packets',pack:'packs',packs:'packs',
    bottle:'bottles',bottles:'bottles',box:'boxes',boxes:'boxes',carton:'cartons',cartons:'cartons',bag:'bags',bags:'bags',jar:'jars',jars:'jars',tin:'tins',tins:'tins',
    pouch:'pouches',pouches:'pouches',piece:'items',pieces:'items',pc:'items',pcs:'items',item:'items',items:'items',dozen:'dozen',egg:'eggs',eggs:'eggs',
    'কেজি':'kg','কিলো':'kg','কিলোগ্রাম':'kg','গ্রাম':'g','লিটার':'litres','মিলি':'ml','মিলিলিটার':'ml','প্যাকেট':'packets','প্যাক':'packs',
    'বোতল':'bottles','বক্স':'boxes','বাক্স':'boxes','পিস':'items','ডজন':'dozen','ব্যাগ':'bags','কৌটা':'tins','জার':'jars','পাউচ':'pouches','কার্টন':'cartons','ক্যান':'tins'
  });
  const PACK_UNITS = new Set(['packets','packs','bottles','boxes','cartons','bags','jars','tins','pouches']);
  const MEASURE_UNITS = new Set(['kg','g','litres','ml','lb','oz']);
  const CURRENCY = new Set(['₹','৳','rs','rs.','inr','rupee','rupees','টাকা','টাকায়','টাকায়','রুপি']);
  const RATE = new Set(['per','each','apiece','প্রতি','করে','দরে']);
  const TOTAL = new Set(['total','bill','price','amount','paid','spent','দাম','দর','মূল্য','মোট','খরচ','দিয়ে','দিয়ে']);
  const REMOVE = new Set(['i','we','you','me','my','our','the','a','an','of','for','at','from','with','to','on','and','please','also','then','bought','buy','buying','purchase','purchased','got','get','need','want','have','had','আমরা','আমি','আমার','আমাদের','তুমি','আপনি','একটু','কিনলাম','কিনেছি','কিনে','নিলাম','নিয়েছি','নিয়েছি','নেওয়া','নেওয়া','চাই','দাও','দিলাম','দিয়েছি','দিয়েছি','দিয়ে','দিয়ে','থেকে','জন্য','হলো','হল','করেছি','করলাম']);
  const TOKEN_RE = /₹|৳|[0-9০১২৩৪৫৬৭৮৯]+(?:[.,][0-9]+)?|[A-Za-z]+(?:['’][A-Za-z]+)?|[\u0980-\u09ff\u200c\u200d]+|[^\s]/gu;
  const BN_ALIASES = Object.freeze({'চাউল':'চাল','পেয়াজ':'পেঁয়াজ','পেয়াজ':'পেঁয়াজ','পিয়াজ':'পেঁয়াজ','দূধ':'দুধ','লবন':'লবণ','বিসকুট':'বিস্কুট','মসলা':'মশলা','পনীর':'পনির','আলূ':'আলু'});
  const ROMAN_BN = new Set(['ami','amra','amar','dui','duto','duti','tin','char','pach','panch','choy','chhoy','sat','shat','at','aat','noy','noi','dosh','taka','tk','dam','dame','proti','kore','kinlam','kinchi','nilam','nichi','chai','lagbe','dudh','doodh','chal','chaal','alu','peyaj','pyaaj','dim','tel','dal','chini','lobon','mach','maach','murgi','pani','jol','sabun','saban','dokan','bazar']);
  const ROMAN_MAP = Object.freeze({ami:'আমি',amra:'আমরা',amar:'আমার',dui:'দুই',duto:'দুটো',duti:'দুটি',tin:'তিন',char:'চার',pach:'পাঁচ',panch:'পাঁচ',choy:'ছয়',chhoy:'ছয়',sat:'সাত',shat:'সাত',at:'আট',aat:'আট',noy:'নয়',noi:'নয়',dosh:'দশ',dudh:'দুধ',doodh:'দুধ',chal:'চাল',chaal:'চাল',alu:'আলু',peyaj:'পেঁয়াজ',pyaaj:'পেঁয়াজ',dim:'ডিম',tel:'তেল',dal:'ডাল',chini:'চিনি',lobon:'লবণ',mach:'মাছ',maach:'মাছ',murgi:'মুরগি',pani:'পানি',jol:'জল',sabun:'সাবান',saban:'সাবান',dokan:'দোকান',bazar:'বাজার',proti:'per',kore:'each',dam:'price',dame:'price',taka:'₹',tk:'₹',kilo:'kg',kg:'kg',packet:'packets',packets:'packets',botol:'bottles',bottle:'bottles',piece:'items',pcs:'items'});
  const NUMBER_WORDS = Object.freeze({'শূন্য':'0','এক':'1','একটা':'1','একটি':'1','দুই':'2','দুটো':'2','দুটি':'2','তিন':'3','চার':'4','পাঁচ':'5','ছয়':'6','ছয়':'6','সাত':'7','আট':'8','নয়':'9','নয়':'9','দশ':'10','এগারো':'11','বারো':'12','তেরো':'13','চৌদ্দ':'14','পনেরো':'15','ষোলো':'16','ষোল':'16','সতেরো':'17','আঠারো':'18','উনিশ':'19','কুড়ি':'20','কুড়ি':'20','ত্রিশ':'30','চল্লিশ':'40','পঞ্চাশ':'50','ষাট':'60','সত্তর':'70','আশি':'80','নব্বই':'90','একশো':'100','একশ':'100','দুশো':'200','দুইশো':'200','তিনশো':'300','চারশো':'400','পাঁচশো':'500','ছয়শো':'600','ছয়শো':'600','সাতশো':'700','আটশো':'800','নয়শো':'900','নয়শো':'900','দেড়':'1.5','দের':'1.5','আড়াই':'2.5','আড়াই':'2.5','আধা':'0.5','অর্ধেক':'0.5','হাফ':'0.5'});
  const NUMBER_FEATURE_WORDS = Object.freeze({'শূন্য':'0','এক':'1','একটা':'1','একটি':'1','দুই':'2','দুটো':'2','দুটি':'2','তিন':'3','চার':'4','পাঁচ':'5','ছয়':'6','ছয়':'6','সাত':'7','আট':'8','নয়':'9','নয়':'9','দশ':'10','এগারো':'11','বারো':'12','তেরো':'13','চৌদ্দ':'14','পনেরো':'15','ষোলো':'16','ষোল':'16','সতেরো':'17','আঠারো':'18','উনিশ':'19','কুড়ি':'20','কুড়ি':'20','ত্রিশ':'30','চল্লিশ':'40','পঞ্চাশ':'50','ষাট':'60','সত্তর':'70','আশি':'80','নব্বই':'90','একশো':'100','একশ':'100','দুশো':'200','দুইশো':'200','তিনশো':'300','চারশো':'400','পাঁচশো':'500','ছয়শো':'600','ছয়শো':'600','সাতশো':'700','আটশো':'800','নয়শো':'900','নয়শো':'900','দেড়':'1.5','দের':'1.5','আড়াই':'2.5','আড়াই':'2.5','আধা':'0.5','অর্ধেক':'0.5','হাফ':'0.5'});
  const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const toAscii = s => String(s||'').replace(/[০-৯]/g,d=>String(DIGITS.indexOf(d)));
  const isNum = s => /^\d+(?:\.\d+)?$/.test(toAscii(s));
  const getUnit = s => UNITS[String(s||'').toLowerCase()] || null;
  const isCurrency = s => CURRENCY.has(String(s||'').toLowerCase());
  const localDate = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  const makeId = () => globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `ttbn${Date.now()}${Math.random().toString(16).slice(2)}`;

  function isRomanized(text) {
    const words=String(text||'').toLowerCase().match(/[a-z]+/g)||[];
    const hits=words.filter(w=>ROMAN_BN.has(w)).length;
    return hits>=2 || (hits>=1 && (words.some(w=>['taka','tk','dam'].includes(w)) || (words.some(w=>['dudh','doodh','chal','chaal','alu','peyaj','pyaaj','dim','tel','dal','chini','lobon','mach','murgi','pani','jol'].includes(w)) && /\d/.test(text))));
  }
  function isBengaliInput(text) { const s=String(text||''); return /[\u0980-\u09ff]/u.test(s) || isRomanized(s); }
  function normalizeNumberWords(s) {
    s=String(s||'').replace(/এক\s+হাজার/gu,'1000').replace(/দুই\s+হাজার/gu,'2000');
    s=s.replace(/সাড়ে\s+(এক|দুই|তিন|চার|পাঁচ|ছয়|ছয়|সাত|আট|নয়|নয়|দশ)/gu,(_,n)=>`${NUMBER_WORDS[n]||n}+0.5`);
    for(const word of Object.keys(NUMBER_WORDS).sort((a,b)=>b.length-a.length)) s=s.replace(new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRe(word)}(?=$|[^\\p{L}\\p{N}])`,'gu'),(_,lead)=>lead+NUMBER_WORDS[word]);
    return s.replace(/(\d+(?:\.\d+)?)\+0\.5/g,(_,n)=>String(Number(n)+0.5));
  }
  function normalizeRoman(s) {
    return String(s||'').split(/(\s+|[^\p{L}\p{N}]+)/u).map(part=>ROMAN_MAP[part.toLowerCase()]||part).join('');
  }
  function normalizeInput(input) {
    let s=String(input||'').normalize('NFKC').replace(/[\u200b-\u200f\ufeff]/g,'').replace(/[’]/g,"'");
    if(!/[\u0980-\u09ff]/u.test(s) && isRomanized(s)) s=normalizeRoman(s);
    s=toAscii(normalizeNumberWords(s)).replace(/(?<=\d),(?=\d{3}(?:\D|$))/g,'');
    s=s.replace(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)(?=\s*(?:kg|g|litres|ml|কেজি|গ্রাম|লিটার|মিলি))/giu,(_,a,b)=>Number(b)?String(Number(a)/Number(b)):_);
    const rules=[
      [/কিলোগ্রাম(?:ের|এর|ে)?/gu,' kg '],[/কেজি(?:র|তে)?/gu,' kg '],[/কিলো(?:র|তে)?/gu,' kg '],
      [/গ্রাম(?:ের|ে)?/gu,' g '],[/মিলিলিটার(?:ের|ে)?/gu,' ml '],[/মিলি(?:র|তে)?/gu,' ml '],[/লিটার(?:ের|ে)?/gu,' litres '],
      [/প্যাকেট(?:ের|গুলো|গুলি)?/gu,' packets '],[/প্যাক(?:ের)?/gu,' packs '],[/বোতল(?:ের|গুলো|গুলি)?/gu,' bottles '],
      [/বক্স(?:ের)?|বাক্স(?:ের)?/gu,' boxes '],[/পিস(?:ের)?/gu,' items '],[/ডজন/gu,' dozen '],[/ব্যাগ(?:ের)?/gu,' bags '],
      [/কৌটা/gu,' tins '],[/জার/gu,' jars '],[/পাউচ/gu,' pouches '],[/কার্টন/gu,' cartons '],[/ক্যান/gu,' tins '],
      [/টাকায়|টাকায়|টাকার|টাকা/gu,' ₹ '],[/রুপিতে|রুপির|রুপি/gu,' ₹ '],
      [/প্রতি/gu,' per '],[/করে/gu,' each '],[/(?<![\p{L}\p{M}])(?:দাম|দর|মূল্য)(?![\p{L}\p{M}])/gu,' price '],[/(?<![\p{L}\p{M}])মোট(?![\p{L}\p{M}])/gu,' total '],[/(?<![\p{L}\p{M}])খরচ(?![\p{L}\p{M}])/gu,' total '],[/দিয়ে|দিয়ে/gu,' paid '],
      [/(?<=\d)\s*(?:টা|টি)(?=\s|$|[^\u0980-\u09ff])/gu,' items '],[/একটা(?=\s)/gu,'1 items '],[/একটি(?=\s)/gu,'1 items ']
    ];
    for(const [re,repl] of rules) s=s.replace(re,repl);
    s=s.replace(/\b(?:rupees?|rs\.?|inr|taka|tk)\b/gi,' ₹ ').replace(/\s+/g,' ').trim();
    return s;
  }
  function tokenize(text) {
    const out=[]; TOKEN_RE.lastIndex=0; let m;
    while((m=TOKEN_RE.exec(String(text||'')))) out.push({value:toAscii(m[0]).toLowerCase(),start:m.index,end:m.index+m[0].length});
    return out;
  }
  const MODEL_UNIT_WORDS = new Set([...Object.keys(UNITS),...Object.values(UNITS),'unit','per','each','pack','price','total','₹','৳','টাকা','টাকায়','টাকায়','রুপি']);
  function groupToken(t) {
    if(isCurrency(t)) return 'CURRENCY';
    if(RATE.has(t)) return 'RATE_CUE';
    if(TOTAL.has(t)) return 'TOTAL_CUE';
    if(MODEL_UNIT_WORDS.has(t)) return 'UNIT';
    if(/^[a-z]+$/.test(t)) return 'LATIN';
    if(/^[\u0980-\u09ff]+$/u.test(t)) return 'BENGALI';
    return 'OTHER';
  }
  function vector(tokens,i) {
    const prev=[1,2,3].map(k=>i-k>=0?tokens[i-k].value:'<BOS>');
    const next=[1,2,3].map(k=>i+k<tokens.length?tokens[i+k].value:'<EOS>');
    const f={bias:1}; prev.forEach((v,n)=>f[`prev${n+1}=${v}`]=1); next.forEach((v,n)=>f[`next${n+1}=${v}`]=1);
    f[`prev1_group=${groupToken(prev[0])}`]=1; f[`next1_group=${groupToken(next[0])}`]=1; f[`prev2_group=${groupToken(prev[1])}`]=1; f[`next2_group=${groupToken(next[1])}`]=1;
    const near=prev.concat(next); f[`currency_near=${near.some(isCurrency)}`]=1; f[`rate_near=${near.some(x=>RATE.has(x))}`]=1; f[`total_near=${near.some(x=>TOTAL.has(x))}`]=1; f[`unit_near=${near.some(x=>UNITS[x]||Object.values(UNITS).includes(x))}`]=1;
    f[`at_start=${i===0}`]=1; f[`at_end=${i===tokens.length-1}`]=1;
    const value=Number(tokens[i].value); f[`numeric_bucket=${value<=5?'small':value<=20?'medium':value<=100?'large':'xlarge'}`]=1; f[`decimal=${tokens[i].value.includes('.')}`]=1;
    return f;
  }
  function predictRole(tokens,i) {
    const m=state.model; if(!m) return null;
    const f=vector(tokens,i);
    const scores=m.classes.map((_,ci)=>{
      let score=(m.bias?.[ci]||0)/(m.scale||1000), row=m.weights[ci];
      for(const k of Object.keys(f)){const vi=m.vocabulary[k]; if(vi!==undefined) score+=row[vi]/(m.scale||1000);}
      return score;
    });
    const max=Math.max(...scores), e=scores.map(x=>Math.exp(x-max)), sum=e.reduce((a,b)=>a+b,0)||1, p=e.map(x=>x/sum);
    let best=0; for(let i=1;i<p.length;i++) if(p[i]>p[best]) best=i;
    return {role:m.classes[best],confidence:p[best]};
  }
  function loadModel() {
    if(state.promise) return state.promise;
    state.promise=fetch(MODEL_URL,{cache:'force-cache'}).then(r=>{if(!r.ok)throw new Error('Bengali model unavailable');return r.json();}).then(m=>{
      if(!m||!Array.isArray(m.classes)||!m.vocabulary||!Array.isArray(m.weights)||m.weights.length!==m.classes.length) throw new Error('Invalid Bengali model');
      state.model=m;state.metadata=m.metadata||null;state.ready=true;return true;
    }).catch(e=>{state.failed=true;console.warn('Tally Tote Bengali rules fallback:',e);return false;});
    return state.promise;
  }
  function findNearby(tokens,i,set,range=2) { for(let p=Math.max(0,i-range);p<=Math.min(tokens.length-1,i+range);p++) if(set.has(tokens[p].value)) return p; return -1; }
  function priceInfo(tokens,i) {
    const before=tokens[i-1]?.value||'', after=tokens[i+1]?.value||'';
    const rateCue=findNearby(tokens,i,RATE,3), totalCue=findNearby(tokens,i,TOTAL,3);
    const curr=isCurrency(before)||isCurrency(after)||isCurrency(tokens[i-2]?.value)||isCurrency(tokens[i+2]?.value);
    const slashUnit = tokens[i+1]?.value==='/' ? getUnit(tokens[i+2]?.value) : (tokens[i-1]?.value==='/' ? getUnit(tokens[i-2]?.value) : null);
    if(rateCue<0 && totalCue<0 && !curr && !slashUnit) return null;
    const mode=slashUnit ? 'RATE' : rateCue>=0?'RATE':'TOTAL'; let rateUnit=slashUnit || null;
    if(mode==='RATE') {
      if(tokens[rateCue]?.value==='per') {
        rateUnit=[tokens[rateCue+1]?.value,tokens[rateCue+2]?.value,before,after].map(getUnit).find(Boolean)||'each';
      } else rateUnit='each';
    }
    if(mode==='TOTAL' && curr) {
      const afterCurrency= isCurrency(after) ? getUnit(tokens[i+2]?.value) : null;
      if(afterCurrency && MEASURE_UNITS.has(afterCurrency)) return {mode:'RATE',rateUnit:afterCurrency};
    }
    return {mode,rateUnit};
  }
  function normalizeUnitPrice(qty,unit,packSize,rate,rateUnit) {
    if(!rateUnit||rateUnit==='each') return qty*(unit==='dozen'?12:1)*rate;
    let amount=qty, measure=unit;
    if(packSize){amount*=packSize.quantity;measure=packSize.unit;}
    const conv={kg:{kg:1,g:1000,lb:2.20462262},g:{g:1,kg:.001,oz:.03527396},litres:{litres:1,ml:1000},ml:{ml:1,litres:.001}};
    const factor=conv[measure]?.[rateUnit];
    if(factor!==undefined) return amount*factor*rate;
    if(measure===rateUnit) return amount*rate;
    if(measure==='items' && rateUnit==='eggs') return amount*rate;
    return null;
  }
  function cleanName(tokens,removed) {
    const words=[];
    for(let i=0;i<tokens.length;i++) {
      if(removed.has(i)) continue;
      const v=tokens[i].value;
      if(!v || /^[,;:.!?@×x=\/=+\-]+$/.test(v) || isCurrency(v) || REMOVE.has(v) || RATE.has(v) || TOTAL.has(v)) continue;
      if(UNITS[v] || Object.values(UNITS).includes(v)) continue;
      if(isNum(v)) continue;
      words.push(BN_ALIASES[v] || v);
    }
    let name=words.map(w=>BN_ALIASES[w]||w).join(' ').replace(/^[,;:.!?@\- ]+|[,;:.!?@\- ]+$/g,'').replace(/\s+/g,' ').trim();
    name=state.productAliases[name] || name.split(' ').map(w=>state.productAliases[w]||w).join(' ');
    return name || 'Unknown item';
  }
  function parseClause(raw,originalRaw) {
    const text=normalizeInput(raw); if(!text) return null;
    const tokens=tokenize(text); if(!tokens.length) return null;
    const nums=[]; tokens.forEach((t,i)=>{if(isNum(t.value)) nums.push(i);});
    if(!nums.length) {
      const name=cleanName(tokens,new Set());
      if(!name || name==='Unknown item') return null;
      return {id:makeId(),name:name.slice(0,70),quantity:1,unit:'items',packSize:null,price:null,unitConversion:null,date:localDate(),createdAt:Date.now()+Math.random(),_confidence:.58,_needsReview:true,_sourceLanguage:'bn'};
    }
    const originalTokens=tokenize(originalRaw||raw).map(t=>({...t,value:NUMBER_FEATURE_WORDS[t.value]||t.value}));
    const originalNums=originalTokens.map((t,i)=>isNum(t.value)?i:-1).filter(i=>i>=0);
    const modelRoles=new Map(); originalNums.forEach((idx,n)=>{const p=predictRole(originalTokens,idx); if(p) modelRoles.set(n,p);});
    const removed=new Set();
    const quantityOptions=[];
    for(const i of nums) {
      const nextUnit=getUnit(tokens[i+1]?.value);
      if(nextUnit) quantityOptions.push({index:i,unit:nextUnit,unitIndex:i+1});
    }
    let quantityCandidate=null;
    // Prefer a package count over a contained mass/volume measurement.
    if(quantityOptions.length) quantityCandidate=quantityOptions.find(x=>PACK_UNITS.has(x.unit))||quantityOptions[0];
    let quantityIndex=-1, quantity=1, unit='items', packSize=null;
    if(quantityCandidate) { quantityIndex=quantityCandidate.index; quantity=Number(tokens[quantityIndex].value); unit=quantityCandidate.unit; removed.add(quantityIndex); removed.add(quantityCandidate.unitIndex); }
    // A secondary mass/volume token after a pack count describes pack size.
    if(quantityCandidate && PACK_UNITS.has(unit)) {
      for(const i of nums) if(i!==quantityIndex && i>quantityCandidate.unitIndex) {
        const u=getUnit(tokens[i+1]?.value);
        if(u && MEASURE_UNITS.has(u)) { packSize={quantity:Number(tokens[i].value),unit:u}; removed.add(i);removed.add(i+1);break; }
      }
    }
    const prices=[];
    for(const i of nums) {
      if(removed.has(i)) continue;
      const info=priceInfo(tokens,i);
      if(info) prices.push({index:i,amount:Number(tokens[i].value),...info});
    }
    // A remaining number may be a quantity or a bare total. The trained Bengali role model is a tie-breaker only.
    if(quantityIndex<0) {
      const remaining=nums.filter(i=>!prices.some(p=>p.index===i));
      if(remaining.length) {
        let chosen=remaining[0];
        const ordinal=originalNums.indexOf(chosen);
        const pred=modelRoles.get(ordinal);
        if(pred?.confidence>=0.52 && pred.role==='TOTAL') {
          prices.push({index:chosen,amount:Number(tokens[chosen].value),mode:'TOTAL',rateUnit:null});
        } else {
          quantityIndex=chosen; quantity=Number(tokens[chosen].value); unit='items'; removed.add(chosen);
        }
      }
    }
    let price=null;
    if(prices.length) {
      // Prefer explicit total over a duplicate cue; otherwise use the last price candidate.
      const chosen=prices.find(p=>p.mode==='TOTAL')||prices[prices.length-1];
      price=chosen.mode==='RATE' ? normalizeUnitPrice(quantity,unit,packSize,chosen.amount,chosen.rateUnit) : chosen.amount;
      removed.add(chosen.index);
      if(price!==null && (!Number.isFinite(price)||price<0)) price=null;
    }
    for(const i of nums) if(prices.some(p=>p.index===i)) removed.add(i);
    const name=cleanName(tokens,removed);
    const confidence=name==='Unknown item' ? .25 : prices.length ? .94 : quantityIndex>=0 ? .84 : .62;
    return {id:makeId(),name:name.slice(0,70),quantity:Number.isFinite(quantity)&&quantity>0?quantity:1,unit,packSize,price,unitConversion:null,date:localDate(),createdAt:Date.now()+Math.random(),_confidence:confidence,_needsReview:confidence<.62||name==='Unknown item'||price===null,_sourceLanguage:'bn'};
  }
  function parse(input) {
    const raw=String(input||'').trim(); if(!raw) return [];
    const pieces=splitClauses(raw); const out=[];
    for(const piece of pieces) {
      const result=parseClause(piece,piece);
      if(result && result.name!=='Unknown item') out.push(result);
      else if(result) out.push(result);
    }
    return out;
  }
  function splitClauses(input) {
    let s=String(input||'').replace(/[\r\n]+/g,',');
    s=s.replace(/(?<=[\d০-৯]),(?=[\d০-৯]{3}(?:\D|$))/gu,'');
    s=s.replace(/\s+(?:এবং|আর)\s+(?=(?:\d|₹|৳|[a-z]|[\u0980-\u09ff]))/giu,' , ');
    s=s.replace(/\s+and\s+(?=(?:\d|₹|৳))/giu,' , ');
    const pieces=s.split(/[;,।]+/).map(x=>x.trim()).filter(Boolean);
    const merged=[];
    for(const part of pieces){
      if(merged.length && /^(?:per|each|price|total|paid|₹|৳)/i.test(normalizeInput(part))) merged[merged.length-1]+=' '+part;
      else merged.push(part);
    }
    return merged;
  }
  function rememberProductCorrection(fromValue,toValue) {
    const from=String(fromValue||'').normalize('NFKC').replace(/\s+/g,' ').trim();
    const to=String(toValue||'').normalize('NFKC').replace(/\s+/g,' ').trim();
    if(from.length<2||to.length<2||from===to||from.length>70||to.length>70) return false;
    const next=Object.assign({},state.productAliases,{[from]:to});
    try { if(!globalThis.localStorage) return false; globalThis.localStorage.setItem(USER_ALIASES_KEY,JSON.stringify(next)); state.productAliases[from]=to; return true; }
    catch(error) { console.warn('Tally Tote could not save Bengali product correction:',error); return false; }
  }
  function getStatus() { return {ready:state.ready,failed:state.failed,metadata:state.metadata,engine:'independent-bengali',personalCorrections:Object.keys(state.productAliases).length}; }
  window.TallyToteBengaliIntelligence=Object.freeze({parse,loadModel,ready:loadModel(),isBengaliInput,normalizeInput,getStatus,rememberProductCorrection});
})();
