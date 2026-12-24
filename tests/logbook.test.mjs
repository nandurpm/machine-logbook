import assert from "node:assert/strict";import test from "node:test";import { demoLogbook } from "../src/demo.mjs";import { addAsset,addDefinition,addEntry,createLogbook,findAssets,history,validateAttachment,validateLogbook } from "../src/model.mjs";import { reportHtml,summaryCsv } from "../src/report.mjs";
test('supports asset and record CRUD with unique asset IDs',()=>{let logbook=createLogbook();logbook=addAsset(logbook,{assetId:'A-1',name:'Test machine',status:'operational',measurementDefinitions:[]});assert.equal(logbook.assets.length,1);assert.throws(()=>addAsset(logbook,{assetId:'A-1',name:'Duplicate',status:'operational'}),/already exists/);logbook=addDefinition(logbook,logbook.assets[0].id,{key:'temperature',label:'Temperature',unit:'°C',min:-20,max:100});logbook=addEntry(logbook,logbook.assets[0].id,{type:'inspection',status:'attention',summary:'Test record',measurements:{temperature:22}});assert.equal(logbook.assets[0].entries.length,1);assert.equal(logbook.assets[0].status,'attention')});
test('validates configurable measurement fields and image attachment metadata',()=>{let logbook=addAsset(createLogbook(),{assetId:'B-2',name:'Test machine',status:'operational',measurementDefinitions:[{key:'pressure',label:'Pressure',unit:'bar',min:0,max:10}]});assert.throws(()=>addEntry(logbook,logbook.assets[0].id,{type:'inspection',status:'operational',summary:'Out of range',measurements:{pressure:11}}),/between/);assert.equal(validateAttachment({name:'photo.jpg',mime:'image/jpeg',size:10}).name,'photo.jpg');assert.throws(()=>validateAttachment({name:'file.pdf',mime:'application/pdf',size:10}),/image/)});
test('sorts history and filters assets',()=>{const asset=demoLogbook.assets[0];assert.equal(history(asset)[0].id,'entry-2');assert.equal(history(asset,{type:'inspection'}).length,1);assert.equal(findAssets(demoLogbook,{query:'pump'}).length,1);assert.equal(findAssets(demoLogbook,{status:'attention'}).length,1)});
test('validates local JSON and produces equipment summary reports',()=>{assert.equal(validateLogbook(JSON.parse(JSON.stringify(demoLogbook))).assets.length,2);assert.match(summaryCsv(demoLogbook),/DEMO-MILL-01/);const html=reportHtml(demoLogbook);assert.match(html,/History filters/);assert.match(html,/Photo attachment metadata only/);assert.match(html,/simulated training data/)});

import { Script, runInNewContext } from "node:vm";
import { updateAsset, browserValidationSource } from "../src/model.mjs";
import { csvCell } from "../src/report.mjs";
import { demoResponse } from "../src/render.mjs";
test("updates cannot collide with another asset and blank or null measurements are not accepted",()=>{
  let logbook=addAsset(createLogbook(),{id:"asset-a",assetId:"AAA",name:"Fiction A",measurementDefinitions:[{key:"metric",label:"Synthetic metric"}]});
  logbook=addAsset(logbook,{id:"asset-b",assetId:"BBB",name:"Fiction B"});
  assert.throws(()=>updateAsset(logbook,"asset-b",{assetId:"AAA"}),/already exists/);
  assert.throws(()=>updateAsset(logbook,"asset-b",{id:"asset-a"}),/already exists/);
  assert.throws(()=>addEntry(logbook,"asset-a",{type:"note",summary:"Test",measurements:{metric:null}}),/between/);
  assert.throws(()=>addEntry(logbook,"asset-a",{type:"note",summary:"Test",measurements:{metric:"  "}}),/between/);
});
test("browser import uses the same validator and generated script parses",()=>{
  const validator=runInNewContext(browserValidationSource()+"\nvalidateLogbook", {crypto:{randomUUID:()=>"fixture-id"}});
  assert.equal(validator(structuredClone(demoLogbook)).assets.length,2);
  const invalid=structuredClone(demoLogbook);
  invalid.assets[1].id=invalid.assets[0].id;
  assert.throws(()=>validator(invalid),/unique/);
  const html=reportHtml(demoLogbook);
  const scripts=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)];
  new Script(scripts[1][1]);
  assert.match(html,/const next=validateLogbook\(JSON.parse/);
  assert.match(html,/detail\.replaceChildren/);
  assert.match(html,/copy\.querySelector\('#log-data'\)\.textContent=JSON.stringify\(logbook\)/);
  assert.doesNotMatch(html,/asset-detail'\)\.innerHTML/);
});
test("CSV handles quotes and preserves spreadsheet text",()=>{
  assert.equal(csvCell('a,"b"'),'"a,""b"""');
  assert.equal(csvCell('=1+1'),"\"'=1+1\"");
  assert.equal(csvCell(-5),'"-5"');
  assert.equal(csvCell('+10'),"\"'+10\"");
});
test("hosted responses contain only deterministic fictional assets and disable edits",()=>{
  const page=demoResponse("GET","/");
  assert.equal(page.status,200);
  assert.match(page.body,/const demoOnly=true/);
  assert.match(page.body,/control\.disabled=true/);
  assert.equal(demoResponse("GET","/").body,page.body);
  assert.equal(JSON.parse(demoResponse("GET","/machine-logbook-demo.json").body).id,"demo-logbook");
  assert.equal(demoResponse("GET","/private.csv").status,404);
  assert.equal(demoResponse("POST","/").status,405);
});
