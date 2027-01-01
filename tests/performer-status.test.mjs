import test from 'node:test';
import assert from 'node:assert/strict';
import * as crypto from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { load } from './helpers/load.mjs';
const fields=load('lib/performerDetailsFields.ts',{});
const secret='local-status-test-secret-not-production';
const validToken='fixture.personal.signature';
const validLink='https://www.gkpgotlatent.in/performer-details/'+validToken;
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
  const status=load('lib/performerStatus.ts',{'node:crypto':deps,'@resvg/resvg-js':mockResvg,'@/lib/db':{db},'@/lib/performerDetails':{readPerformerDetailsToken:async token=>token===validToken?appId:null},'@/lib/performerDetailsFields':fields},{process:{env:{JWT_SECRET:secret}}});
  await status.ensureStatusTables();
  return {pg,db,status};
}
test('CAPTCHA has no clear answer, rejects wrong, expired and modified tokens',async()=>{
  const {pg,status}=await fixture();try{const c=status.createCaptcha();assert.ok(c.image.startsWith('data:image/png;base64,'));assert.ok(status.verifyCaptcha(c.token,'33333'));assert.equal(status.verifyCaptcha(c.token,'33334'),null);assert.equal(status.verifyCaptcha(c.token+'x','33333'),null);assert.equal(status.verifyCaptcha(c.token.replace(/\.\d{13}\./,'.1000000000000.'),'33333'),null);}finally{await pg.close()}
});
test('any one identifier finds status independently without private fields',async()=>{
 const {pg,status}=await fixture();try{for(const [type,identifier] of [['appId',appId.toLowerCase()],['mobile','+91 '+mobile],['email',email.toUpperCase()]]){const lookup=status.normalizeLookup({type,identifier});assert.equal(lookup.type,type);const match=await status.lookupPublicStatus(lookup);assert.equal(match.applications.length,1);const result=match.applications[0];assert.equal(result.appId,type==='appId'?appId:'GGL-2026-***456');assert.equal(result.status,'SHORTLISTED');assert.equal(result.detailsSubmitted,false);assert.deepEqual(Object.keys(result).sort(),['appId','deliveryToken','detailsSubmitted','status']);}assert.equal(status.normalizeLookup({type:'mobile',identifier:'123'}),null);assert.equal(status.normalizeLookup({}),null);assert.equal((await status.lookupPublicStatus({type:'email',value:'wrong@example.invalid'})).applications.length,0);assert.equal((await status.lookupPublicStatus({type:'mobile',value:'1111111111'})).applications.length,0);}finally{await pg.close()}
});
test('submitted detailed form is only a boolean, including updated or refunded application status',async()=>{
 const {pg,status,db}=await fixture();try{await db.queryStrict('INSERT INTO performer_details(app_id,answers) VALUES (?,?::jsonb)',[appId,JSON.stringify({description:'A confidential act',privateAdminNote:'DO NOT RETURN'})]);await db.queryStrict("UPDATE performer_applications SET status='CONFIRMED' WHERE app_id=?",[appId]);let result=(await status.lookupPublicStatus({type:'appId',value:appId})).applications[0];assert.equal(result.detailsSubmitted,true);assert.equal(result.status,'CONFIRMED');assert.ok(!JSON.stringify(result).includes('confidential'));assert.ok(!JSON.stringify(result).includes('DO NOT RETURN'));assert.ok(!JSON.stringify(result).includes('PRIVATE ADMIN NOTE'));await db.queryStrict("UPDATE performer_applications SET status='REFUNDED' WHERE app_id=?",[appId]);result=(await status.lookupPublicStatus({type:'appId',value:appId})).applications[0];assert.equal(result.status,'REFUNDED');}finally{await pg.close()}
});
test('correct CAPTCHA returns status immediately for all search types, no OTP or email provider',async()=>{
 const {pg,status}=await fixture();try{const route=load('app/api/performer-status/route.ts',{'next/server':{NextResponse:{json:(b,i)=>Response.json(b,i)}},'@/lib/performerStatus':status,'@/lib/performerDetails':{createPerformerDetailsToken:async()=>{throw new Error('Unexpected token creation')}},'@/lib/emailjs':{sendNitrosendEmail:async()=>{throw new Error('Unexpected email')}},'node:crypto':crypto});const post=body=>route.POST(new Request('https://test.invalid/api/performer-status',{method:'POST',body:JSON.stringify(body)}));for(const [type,identifier] of [['appId',appId],['mobile',mobile],['email',email]]){const c=await (await route.GET()).json();let res=await post({action:'search',type,identifier,captchaToken:c.token,captcha:'33333'});assert.equal(res.status,200,await res.clone().text());assert.match(res.headers.get('cache-control'),/no-store/);let body=await res.json();assert.deepEqual(Object.keys(body).sort(),['application','applications','success']);assert.equal(body.application.status,'SHORTLISTED');assert.equal(body.application.detailsSubmitted,false);const serialized=JSON.stringify(body);for(const privateValue of ['Fixture Performer',email,mobile,'PRIVATE ADMIN NOTE','formUrl','challengeId','code_hash'])assert.ok(!serialized.includes(privateValue));res=await post({action:'search',type,identifier,captchaToken:c.token,captcha:'33333'});assert.equal(res.status,400);} const c=await (await route.GET()).json();assert.equal((await post({action:'search',type:'appId',identifier:appId,captchaToken:c.token,captcha:'99999'})).status,400);assert.equal((await post({action:'verify',challengeId:'old',otp:'123456'})).status,400);}finally{await pg.close()}
});
test('lookup limits are database backed and shared identifiers only return masked references and status',async()=>{
 const {pg,status,db}=await fixture();try{assert.equal(await status.takeLimit('one-time',1,60),true);assert.equal(await status.takeLimit('one-time',1,60),false);const second='GGL-2026-789123';await db.queryStrict('INSERT INTO performer_applications(app_id,full_name,email,mobile_number,city,status) VALUES (?,?,?,?,?,?)',[second,'Other Performer','other@example.invalid',mobile,'Gorakhpur','SUBMITTED']);const match=await status.lookupPublicStatus({type:'mobile',value:mobile});assert.equal(match.applications.length,2);assert.ok(match.applications.some(r=>r.appId==='GGL-2026-***123'));assert.ok(!JSON.stringify(match).includes('Other Performer'));assert.ok(!JSON.stringify(match).includes('other@example.invalid'));assert.ok(!JSON.stringify(match).includes(second));}finally{await pg.close()}
});

test('valid personal link reveals only that performer’s complete submitted details without email or OTP',async()=>{
 const {pg,status,db}=await fixture();try{await db.queryStrict('UPDATE performer_applications SET age=?,instagram_url=?,performance_description=? WHERE app_id=?',[22,'@personal','Original act',appId]);await db.queryStrict('INSERT INTO performer_details(app_id,answers) VALUES (?,?::jsonb)',[appId,JSON.stringify({description:'Private act',funnyFacts:'Private funny fact',offLimitTopics:'Private topic',privateAdminNote:'DO NOT RETURN'})]);const route=load('app/api/performer-status/route.ts',{'next/server':{NextResponse:{json:(b,i)=>Response.json(b,i)}},'@/lib/performerStatus':status,'@/lib/performerDetails':{createPerformerDetailsToken:async()=>{throw new Error('Unexpected token creation')}},'@/lib/emailjs':{sendNitrosendEmail:async()=>{throw new Error('Unexpected email')}},'node:crypto':crypto});const post=body=>route.POST(new Request('https://test.invalid/api/performer-status',{method:'POST',body:JSON.stringify(body)}));for(const [type,identifier] of [['appId',appId],['mobile',mobile],['email',email]]){const res=await post({action:'details',type,identifier,personalLink:validLink});assert.equal(res.status,200,await res.clone().text());assert.match(res.headers.get('cache-control'),/no-store/);const body=await res.json();assert.equal(body.profile.name,'Fixture Performer');assert.equal(body.profile.appId,appId);assert.ok(body.profile.fields.some(f=>f.value===email));assert.ok(body.profile.details.some(f=>f.value==='Private funny fact'));assert.ok(body.profile.details.some(f=>f.value==='Private topic'));assert.ok(!JSON.stringify(body).includes('PRIVATE ADMIN NOTE'));assert.ok(!JSON.stringify(body).includes('DO NOT RETURN'));}for(const personalLink of ['',validLink+'x','https://evil.example/performer-details/'+validToken,'https://www.gkpgotlatent.in/performer-details/expired.invalid.signature']){const res=await post({action:'details',type:'appId',identifier:appId,personalLink});assert.equal(res.status,400);assert.ok(!(await res.text()).includes('Fixture Performer'));}const wrong=await post({action:'details',type:'email',identifier:'other@example.invalid',personalLink:validLink});assert.equal(wrong.status,400);}finally{await pg.close()}
});

test('personal form link is emailed only on explicit delivery request to registered email',async()=>{
 const {pg,status,db}=await fixture();
 try {
  const deliveries=[];
  const route=load('app/api/performer-status/route.ts',{'next/server':{NextResponse:{json:(b,i)=>Response.json(b,i)}},'@/lib/performerStatus':status,'@/lib/performerDetails':{createPerformerDetailsToken:async id=>{assert.equal(id,appId);return validToken}},'@/lib/emailjs':{sendNitrosendEmail:async(...args)=>{deliveries.push(args);return {success:true}}},'node:crypto':crypto});
  const post=body=>route.POST(new Request('https://test.invalid/api/performer-status',{method:'POST',body:JSON.stringify(body)}));
  async function search(){const c=await (await route.GET()).json();const response=await post({action:'search',type:'mobile',identifier:mobile,captchaToken:c.token,captcha:'33333'});assert.equal(response.status,200);const {application}=await response.json();assert.equal(application.appId,'GGL-2026-***456');return application.deliveryToken;}
  const token=await search();
  assert.ok(token);assert.equal(deliveries.length,0);
  assert.ok(!Buffer.from(token,'base64url').toString().includes(appId));
  const tampered=token.slice(0,15)+(token[15]==='A'?'B':'A')+token.slice(16);
  assert.equal((await post({action:'sendFormLink',deliveryToken:tampered})).status,400);
  assert.equal(deliveries.length,0);
  const response=await post({action:'sendFormLink',deliveryToken:token,email:'wrong@example.invalid'});
  assert.equal(response.status,200,await response.clone().text());
  assert.equal(deliveries.length,1);assert.equal(deliveries[0][0],email);assert.ok(deliveries[0][2].includes(validLink));assert.ok(deliveries[0][3].includes(validLink));
  const out=await response.text();assert.ok(!out.includes(validLink));assert.ok(!out.includes(email));assert.ok(!out.includes(appId));
  assert.equal((await post({action:'sendFormLink',deliveryToken:token})).status,429);
  const second=await search();assert.equal((await post({action:'sendFormLink',deliveryToken:second})).status,429);assert.equal(deliveries.length,1);
  const third=await search();
  await db.queryStrict("UPDATE performer_applications SET status='REJECTED' WHERE app_id=?",[appId]);
  assert.equal((await post({action:'sendFormLink',deliveryToken:third})).status,400);
  assert.equal(await search(),null);assert.equal(deliveries.length,1);
 }finally{await pg.close()}
});
