import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './helpers/load.mjs';
const {performerStatusWhatsApp}=load('lib/performerStatusContact.ts',{});
const read=(...args)=>{
  const url=new URL(performerStatusWhatsApp(...args));
  assert.equal(url.origin,'https://wa.me');
  assert.equal(url.pathname,'/918423858424');
  return url.searchParams.get('text');
};
test('WhatsApp contact includes the supplied search identifier and only the visible reference',()=>{
  let message=read('mobile','9876543210',['GGL-2026-***035']);
  assert.match(message,/Application No\.: GGL-2026-\*\*\*035/);
  assert.match(message,/Mobile No\.: 9876543210/);
  assert.match(message,/Email: \[Enter registered email\]/);
  message=read('email','performer+test@example.invalid',['GGL-2026-***035']);
  assert.match(message,/Email: performer\+test@example\.invalid/);
  assert.match(message,/Mobile No\.: \[Enter registered mobile number\]/);
  message=read('appId','GGL-2026-123035',['GGL-2026-123035']);
  assert.match(message,/Application No\.: GGL-2026-123035/);
  assert.match(message,/Email: \[Enter registered email\]/);
});
test('verified profile fills the correct registered details for that application only',()=>{
  const message=read('mobile','9876543210',['GGL-2026-***035','GGL-2026-***012'],{appId:'GGL-2026-123035',fields:[{label:'Registered mobile',value:'9876543210'},{label:'Email',value:'performer@example.invalid'},{label:'Name',value:'Private name'}]});
  assert.match(message,/Application No\.: GGL-2026-123035/);
  assert.match(message,/Mobile No\.: 9876543210/);
  assert.match(message,/Email: performer@example\.invalid/);
  assert.ok(!message.includes('***012'));
  assert.ok(!message.includes('Private name'));
});
