import assert from 'node:assert/strict';
import test from 'node:test';
import {readProfiles, profileResponses} from '../klantomgeving/demo-profiles.mjs';

const sample = () => ({version:1, profiles:[{
  id:'case-example', name:'Example client', kind:'Coaching', asOf:'Historical snapshot', context:'A reconstruction.',
  actionLabel:'Next action', actionTitle:'A useful next step', actionLead:'A draft.', nextTitle:'Review the offer', nextLead:'Discuss it.',
  agreement:[{title:'Confirmed',value:'A scoped engagement'}], sources:[{title:'Source',url:'https://example.com/agreement'}],
  responses:{werkruimte:{title:'An offer',status:'review',message:'My own draft'},brief:{'f0.l0':'Project scope'}},
  reports:[{maand:'Retrospective',data:{resultaten:'Reported result'}}]
}]});

test('import keeps source-backed agreement, draft and reported results separate',()=>{
  const [p]=readProfiles(sample());
  assert.equal(p.agreement[0].value,'A scoped engagement');
  assert.equal(p.responses.werkruimte.message,'My own draft');
  assert.equal(p.reports[0].client_id,p.id);
  assert.equal(profileResponses([p])['case-example/brief']['f0.l0'],'Project scope');
});
test('two profiles retain separate response keys',()=>{
  const b=sample(); b.profiles.push({...structuredClone(b.profiles[0]),id:'case-second',responses:{werkruimte:{title:'Another offer',status:'draft'}}});
  const rows=profileResponses(readProfiles(b));
  assert.equal(rows['case-example/werkruimte'].title,'An offer');
  assert.equal(rows['case-second/werkruimte'].title,'Another offer');
});
test('invalid file, duplicate IDs and attempts to replace the default demo are rejected',()=>{
  assert.throws(()=>readProfiles({version:1,profiles:[]}));
  const b=sample(); b.profiles.push(b.profiles[0]); assert.throws(()=>readProfiles(b));
  b.profiles=[{...b.profiles[0],id:'demo'}]; assert.throws(()=>readProfiles(b));
});
test('unsafe source protocols and unsupported document payloads are rejected before import',()=>{
  const b=sample(); b.profiles[0].sources[0].url='javascript:alert(1)'; assert.throws(()=>readProfiles(b));
  const c=sample(); c.profiles[0].responses.profiles={is_admin:true}; assert.throws(()=>readProfiles(c));
});
