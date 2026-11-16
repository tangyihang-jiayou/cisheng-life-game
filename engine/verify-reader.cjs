'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const dist=path.resolve(__dirname,'../dist'),W={},context=vm.createContext({window:W,TextEncoder});
const names=['data.js','sharp-data.js','biography-data.js','sim-events.js','ziwei-readings.js','ziwei-context.js','sim-engine.js','campaign-content.js','story-scenes-early.js','story-scenes-late.js','campaign-engine.js'];
for(const name of names)vm.runInContext(fs.readFileSync(path.join(dist,name),'utf8'),context,{filename:name});
const original=JSON.stringify(W.BIOGRAPHY_DATA),A=W.TANG_CAMPAIGN;
let player=A.advance(A.createRun({seed:'reader-player'}));
const saved=A.exportRun(player);
W.localStorage={getItem(){throw Error('The reading edition must not read player storage');},setItem(){throw Error('The reading edition must not write player storage');}};
vm.runInContext(fs.readFileSync(path.join(dist,'story-reader.js'),'utf8'),context,{filename:'story-reader.js'});
const present=W.TANG_READER.chapter(2026);
assert.equal(present.mode,'present');assert.ok(!present.closing&&!present.bridge);
assert.deepEqual(JSON.parse(JSON.stringify(present.anchoredFacts)),JSON.parse(JSON.stringify(W.BIOGRAPHY_DATA.years[2026].anchoredFacts)));
const first=W.TANG_READER.chapter(2027);
assert.equal(first.mode,'projection');assert.ok(first.readingBranch);assert.ok(first.scenes[0].prose.length>=2);
assert.ok(first.scenes[0].prose.some(p=>/[“”]/.test(p)),'阅读支线未使用新场景');
const last=W.TANG_READER.chapter(2100);
for(let year=2027;year<=2100;year++){const chapter=W.TANG_READER.chapter(year);assert.ok(chapter.scenes[0].prose.length>=2);assert.ok(!/\{(?:location|arcCity|homeCity|npc|project|cashMonths|freeHours)\}/.test(chapter.scenes[0].prose.join('')),'阅读版留下未替换变量：'+year);}
assert.equal(last.year,2100);assert.ok(!/你去世|你死亡|寿命已尽/.test(last.scenes[0].prose.join('')));
assert.equal(W.TANG_READER.peek(2032).readingBranch,true);
const paragraphs=first.scenes[0].prose.length;first.scenes[0].prose.length=0;
assert.equal(W.TANG_READER.chapter(2027).scenes[0].prose.length,paragraphs,'阅读缓存被调用者改写');
assert.equal(JSON.stringify(W.BIOGRAPHY_DATA),original,'阅读版改写了原始传记记录');
assert.equal(A.exportRun(player),saved,'阅读版改变了玩家进度');
// A small physical aftermath must not conceal the decision or a failed commitment.
const fake={window:{BIOGRAPHY_DATA:JSON.parse(original),TANG_CAMPAIGN:{createRun(){return{year:2026,timeline:[]};},advance(){return{year:2027,timeline:[{year:2027,title:'桌边',paragraphs:['桌边的现场。','饭盒盖反了。'],aftermathParagraphs:['饭盒盖反了。'],promiseParagraphs:[],decision:{baseOutcome:'接下了职位。',outcome:'接下了职位。承诺失约，退回费用。',hasAuthoredAftermath:true,settlements:[{text:'承诺失约，退回费用。'}]},arc:{title:'旧系统'}}]};}}}};
vm.runInNewContext(fs.readFileSync(path.join(dist,'story-reader.js'),'utf8'),fake);
assert.deepEqual(JSON.parse(JSON.stringify(fake.window.TANG_READER.chapter(2027).scenes[0].prose)),['桌边的现场。','接下了职位。','饭盒盖反了。','承诺失约，退回费用。']);
console.log(JSON.stringify({reader:'passed',continuousThrough:2100,historySourcesUnchanged:true,playerSaveUnchanged:true,cacheCopies:true}));
