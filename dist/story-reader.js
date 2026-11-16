(function(root){
'use strict';
// A reading edition of one campaign. It never writes to a player's save.
const copy=value=>JSON.parse(JSON.stringify(value)),list=value=>Array.isArray(value)?value:[];
let readingRun=null;
const chapters=new Map();
function presentChapter(base){
 const b=copy(base);b.readingEdition=true;b.logline='';b.bridge='';b.closing='';b.echoes=[];
 b.opening='三月二十三日的备忘里，他把煎蛋记得很细：一面微焦，另一面留着流动的蛋黄，胡椒盐，觉得腻了就咬一口黄瓜。';
 const scenes=[
  ['春节前后，巴黎和南法',[
   '欧洲行的开头没有按计划走。航班延误，在荷兰多待一天，再经比利时坐火车去巴黎。蒙马特的清晨、咖啡和小说、荣军院的历史，下午还能去攀岩。日落之后，有时再看一场演出。',
   '南法有一位多年没见的老朋友。几天里做的事写起来很短：看海上日出，游泳，做饭，看日落，说四川话。墨西哥旅行留下的遗憾则是语言。他开始学西语，到了三月回顾，仍然只会简单打招呼。'
  ]],
  ['三月底，猫来了',[
   '先接回的是一只流浪猫，当晚跑掉了。后来带回一只两个月大的小猫。',
   '厨房里的菜单倒是越写越长：鱼、虾、面包、寿喜烧、火锅、意面、牛排。一月末的记录还写着一条终于解出来的黄色攀岩线路，以及两个小时的飞盘。春季复盘里有演唱会、重庆，还有随队拿下的一场联赛冠军。'
  ]],
  ['夏天，桌上多了打印出来的东西',[
   '在创业团队做产品，很多东西要从头开始。用深了 Agent 和编程工具，能跑通一次还不够，模型效果、评估、case、数据，下一次又有下一次的问题。夏季复盘里，他写过一次调整：高强度投入之后，改为聚焦一个模块。',
   '同一个夏天，他开始经常自己建模，做 3D 打印。工作里讨论的东西常常看不见，桌上这些有形状、有尺寸，可以直接拿在手里。'
  ]],
  ['岘港的清晨，槟城的理发店',[
   '国庆中秋去南洋。岘港清晨看海上日出，和当地人扔沙滩飞盘、打排球，白天有 Kindle 和纪录片。到了槟城，除了逛街区、找吃的，他还找了家理发店，剃了光头。',
   '他喜欢看不同国家、不同人的一生，读小说、传记，也玩人生模拟游戏。那段时间的记录里有一句“过程即奖励”。'
  ]],
  ['十一月，中午的一次谈话',[
   '四月十四日的生活快照，他给当时的日子打了八分。午间在上海骑车或运动，周末飞盘、攀岩。',
   '到秋天谈产品，他想看见真实用户和数据增长，想做一个自己也爱用的功能。十一月的一次中午，又说起生活重复、方向不够清楚。他想先到不同地方生活、学习、体验。记录还没写到下一站。'
  ]]
 ];
 b.scenes=scenes.map(([title,prose],i)=>({...b.scenes[i],title,prose}));
 return b;
}
function chapter(year){
 year=Number(year);const base=root.BIOGRAPHY_DATA?.years?.[year];if(!base)return null;
 if(year<2026)return base;
 if(chapters.has(year))return copy(chapters.get(year));
 if(year===2026){const b=presentChapter(base);chapters.set(year,b);return copy(b);}
 const api=root.TANG_CAMPAIGN;if(!api)return base;
 if(!readingRun)readingRun=api.createRun({seed:'tang-2026',startYear:2026,focus:'craft'});
 while(readingRun.year<year)readingRun=api.advance(readingRun,{autoChoose:true});
 const record=readingRun.timeline.find(r=>r.year===year);if(!record)return base;
 const b=copy(base);b.readingEdition=true;b.readingBranch=true;b.title=record.title;b.logline='';b.opening='';b.closing='';b.bridge='';b.echoes=[];b.choices=[];
 const settlements=list(record.promiseParagraphs).length?list(record.promiseParagraphs):list(record.decision?.settlements).map(s=>s.text).filter(Boolean),after=list(record.aftermathParagraphs),scene=list(record.paragraphs).filter(p=>!settlements.includes(p)&&!after.includes(p));
 const reaction=(record.decision?.aftermathComplete?[]:String(record.decision?.baseOutcome||record.decision?.outcome||'').split(/\n\s*\n/)).filter(p=>p&&!scene.includes(p)&&!after.includes(p));
 b.scenes=[{title:'',prose:copy([...scene,...reaction,...after,...settlements]),kind:'imagined',sourceIds:[]}];
 b.readingOutcome=record.decision?.outcome||'';
 b.readingChoice=record.decision?.options?.find(o=>o.id===record.decision.selectedOptionId)?.label||'';
 b.readingArc=record.arc?.title||'';
 b.dialogue=list(record.paragraphs).slice(0,3).map(p=>p.split(/[。！？]/)[0]);
 b.illustrationNote='这一年的主题插画，人物与具体行动以正文为准。';
 chapters.set(year,b);return copy(b);
}
function peek(year){year=Number(year);if(chapters.has(year))return copy(chapters.get(year));const rec=readingRun?.timeline.find(r=>r.year===year&&r.arc);return rec?{...copy(root.BIOGRAPHY_DATA.years[year]),title:rec.title,readingEdition:true,readingBranch:true}:null;}
root.TANG_READER=Object.freeze({chapter,peek,seed:'tang-2026'});
})(typeof window!=='undefined'?window:globalThis);
