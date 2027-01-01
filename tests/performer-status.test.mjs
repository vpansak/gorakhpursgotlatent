import test from 'node:test';
import assert from 'node:assert/strict';
import * as crypto from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { load } from './helpers/load.mjs';
const fields=load('lib/performerDetailsFields.ts',{});
const secret='local-status-test-secret-not-production';
const appId='GGL-2026-123456';
const email='fixture@example.invalid';
const mobile='9876543210';
// Fix random digits only for deterministic CAPTCHA testing; production uses node:crypto.
const deps={...crypto,randomInt:(a,b)=>a===0&&b===10?3:crypto.randomInt(a,b)};
const mockResvg={Resvg:class {constructor(svg){assert.match(svg,/<svg/);assert.doesNotMatch(svg,/>33333</);}render(){return {asPng:()=>Buffer.from('test image')}}}};
async function fixture(){
  const pg=new PGlite();
  await pg.exec(`CREATE TABLE performer_applications (app_id TEXT PRIMARY KEY, full_name TEXT, email TEXT, mobile_number TEXT, whatsapp_number TEXT, call_number TEXT, city TEXT, state TEXT, age INT, instagram_url TEXT, performance_category TEXT, performance_title TEXT, performance_description TEXT, performance_type TEXT, performer_count INT, performance_duration TEXT, performance_language TEXT, status TEXT, application_status TEXT, payment_status TEXT, created_at TIMESTAMPTZ DEFAULT now(), admin_note TEXT); CREATE TABLE performer_details (app_id TEXT PRIMARY KEY,answers JSONB,submitted_at TIMESTAMPTZ DEFAULT now()); INSERT INTO performer_applications(app_id,full_name,email,mobile_number,call_number,city,status,payment_status,admin_note) VALUES ('${appId}','Fixture Performer','${email}','+91 ${mobile}','${mobile}','Gorakhpur','SHORTLISTED','FREE','PRIVATE ADMIN NOTE');`);
  const db={queryStrict:async(sql,params=[])=>{let i=0;return (await pg.query(sql.replace(/\?/g,()=>`$${++i}`),params)).rows}};
  const status=load('lib/performerStatus.ts',{'node:crypto':deps,'@resvg/resvg-js':mockResvg,'@/lib/db':{db},'@/lib/performerDetails':{createPerformerDetailsToken:async(id)=>`signed-form-for-${id}`},'@/lib/performerDetailsFields':fields},{process:{env:{JWT_SECRET:secret}}});
  await status.ensureStatusTables();
  return {pg,db,status};
}
test('CAPTCHA has no clear answer, rejects wrong, expired and modified tokens',async()=>{
  const {pg,status}=await fixture();try{const c=status.createCaptcha();assert.ok(c.image.startsWith('data:image/png;base64,'));assert.ok(status.verifyCaptcha(c.token,'33333'));assert.equal(status.verifyCaptcha(c.token,'33334'),null);assert.equal(status.verifyCaptcha(c.token+'x','33333'),null);assert.equal(status.verifyCaptcha(c.token.replace(/\.\d{13}\./,'.1000000000000.'),'33333'),null);}finally{await pg.close()}
});
test('each registration identifier independently matches and normalizes; blank and malformed searches fail',async()=>{
 const {pg,status}=await fixture();try{for(const [type,identifier] of [['appId',appId.toLowerCase()],['mobile','+91 '+mobile],['email',email.toUpperCase()]]){const lookup=status.normalizeLookup({type,identifier});assert.equal(lookup.type,type);const match=await status.findRegistrations(lookup);assert.equal(match.rows.length,1);assert.equal(match.rows[0].app_id,appId);assert.equal(match.email,email);}assert.equal(status.normalizeLookup({type:'mobile',identifier:'123'}),null);assert.equal(status.normalizeLookup({}),null);assert.equal((await status.findRegistrations({type:'email',value:'wrong@example.invalid'})).rows.length,0);assert.equal((await status.findRegistrations({type:'mobile',value:'1111111111'})).rows.length,0);}finally{await pg.close()}
});
test('OTP attempts, single use, and database-backed rate limits',async()=>{
  const {pg,status}=await fixture();try{assert.equal(await status.takeLimit('one-time',1,60),true);assert.equal(await status.takeLimit('one-time',1,60),false);const row=(await status.findRegistrations({type:'appId',value:appId})).rows, challenge=await status.issueStatusCode(row);const wrong=challenge.code==='111111'?'222222':'111111';for(let i=0;i<5;i++)assert.equal(await status.verifiedStatus(challenge.id,wrong),null);assert.equal(await status.verifiedStatus(challenge.id,challenge.code),null);const next=await status.issueStatusCode(row);const [result]=await status.verifiedStatus(next.id,next.code);assert.equal(result.detailsSubmitted,false);assert.equal(result.status,'SHORTLISTED');assert.equal(status.applicantDetails({status:'CONFIRMED'}).status,'CONFIRMED');assert.equal(status.applicantDetails({status:'PAYMENT_VERIFIED'}).status,'PAYMENT VERIFIED');assert.match(result.formUrl,/^\/performer-details\//);assert.ok(!JSON.stringify(result).includes('PRIVATE ADMIN NOTE'));assert.equal(await status.verifiedStatus(next.id,next.code),null);}finally{await pg.close()}
});
test('submitted details are projected with known questions, rejected/refunded cannot open a new form',async()=>{
  const {pg,status,db}=await fixture();try{await db.queryStrict('INSERT INTO performer_details(app_id,answers) VALUES (?,?::jsonb)',[appId,JSON.stringify({description:'A comedy act',funnyFacts:'Funny fact',privateAdminNote:'DO NOT RETURN'})]);let row=(await status.findRegistrations({type:'appId',value:appId})).rows;let c=await status.issueStatusCode(row);let [result]=await status.verifiedStatus(c.id,c.code);assert.equal(result.detailsSubmitted,true);assert.equal(result.formUrl,null);assert.ok(result.details.some(f=>f.value==='Funny fact'));assert.ok(!JSON.stringify(result).includes('DO NOT RETURN'));await db.queryStrict('DELETE FROM performer_details WHERE app_id=?',[appId]);await db.queryStrict("UPDATE performer_applications SET status='REFUNDED' WHERE app_id=?",[appId]);row=(await status.findRegistrations({type:'appId',value:appId})).rows;c=await status.issueStatusCode(row);[result]=await status.verifiedStatus(c.id,c.code);assert.equal(result.status,'REFUNDED');assert.equal(result.formUrl,null);}finally{await pg.close()}
});
test('public search never sends profile or form link before OTP; correct code returns only matching record',async()=>{
  const {pg,status}=await fixture();try{let sent;const route=load('app/api/performer-status/route.ts',{'next/server':{NextResponse:{json:(b,i)=>Response.json(b,i)}},'@/lib/performerStatus':status,'@/lib/emailjs':{sendNitrosendEmail:async(to,subject,body)=>{sent={to,code:body.match(/code is: (\d{6})/)[1]};return {success:true}}}});const c=await (await route.GET()).json();const post=body=>route.POST(new Request('https://test.invalid/api/performer-status',{method:'POST',body:JSON.stringify(body)}));let res=await post({action:'search',type:'appId',identifier:appId,captchaToken:c.token,captcha:'33333'});assert.equal(res.status,200,await res.clone().text());assert.match(res.headers.get('cache-control'),/no-store/);let body=await res.json();assert.deepEqual(Object.keys(body).sort(),['challengeId','success']);assert.equal(sent.to,email);res=await post({action:'verify',challengeId:body.challengeId,otp:sent.code});assert.equal(res.status,200);body=await res.json();assert.equal(body.application.appId,appId);assert.equal(body.application.name,'Fixture Performer');}finally{await pg.close()}
});

test('a verified shared email can view its exact matched applications, but shared mobile across emails never sends an OTP',async()=>{
 const {pg,status,db}=await fixture();try{
  const second='GGL-2026-123457', third='GGL-2026-123458';
  await db.queryStrict('INSERT INTO performer_applications(app_id,full_name,email,mobile_number,city,status) VALUES (?,?,?,?,?,?)',[second,'Same email',email,mobile,'Gorakhpur','SUBMITTED']);
  let match=await status.findRegistrations({type:'mobile',value:mobile});assert.equal(match.rows.length,2);assert.equal(match.ambiguous,false);
  match=await status.findRegistrations({type:'email',value:email});assert.equal(match.rows.length,2);const code=await status.issueStatusCode(match.rows);
  await db.queryStrict('INSERT INTO performer_applications(app_id,full_name,email,mobile_number,city,status) VALUES (?,?,?,?,?,?)',[third,'Different email','other@example.invalid',mobile,'Gorakhpur','SUBMITTED']);
  const result=await status.verifiedStatus(code.id,code.code);assert.equal(result.length,2);assert.ok(result.some(r=>r.appId===appId));assert.ok(result.some(r=>r.appId===second));assert.ok(!result.some(r=>r.appId===third));
  match=await status.findRegistrations({type:'mobile',value:mobile});assert.equal(match.ambiguous,true);assert.equal(match.rows.length,0);
  match=await status.findRegistrations({type:'appId',value:third});assert.equal(match.rows.length,1);assert.equal(match.email,'other@example.invalid');
 }finally{await pg.close()}
});
