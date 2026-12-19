import assert from 'node:assert/strict';
import test from 'node:test';
import { workspaceFrom, offerText, outreachText, reviewPatch, DEMO_RESPONSES } from '../klantomgeving/workspace.mjs';

test('existing client answers become starting material without turning the project agreement into the client offer', () => {
  const source = { brief: { 'f0.l0': 'Our work together', 'f4.l0': 'Existing buyer' }, vragenlijst: { 'f12.l0': 'A useful outcome' } };
  const result = workspaceFrom(source);
  assert.equal(result.title, '');
  assert.equal(result.buyer, 'Existing buyer');
  assert.equal(result.benefit, 'A useful outcome');
  assert.equal(result.status, 'draft');
  assert.equal(result.price, '');
  assert.equal(source.brief['f0.l0'], 'Our work together');
});

test('a saved working draft takes precedence over old source answers', () => {
  const result = workspaceFrom({ contentplan: { 'f2.l0': 'Old audience' }, werkruimte: { buyer: 'Chosen buyer', price: '€ 500', status: 'review' } });
  assert.equal(result.buyer, 'Chosen buyer');
  assert.equal(result.price, '€ 500');
  assert.equal(result.status, 'review');
});

test('a client can ask for feedback, while the review handover is a separate action', () => {
  assert.deepEqual(reviewPatch('draft', false), { status: 'review' });
  assert.equal(reviewPatch('review', false), null);
  assert.deepEqual(reviewPatch('review', true), { status: 'ready' });
  assert.equal(reviewPatch('ready', true), null);
});

test('the copied offer keeps price and boundaries together and never invents missing details', () => {
  const result = offerText({ title: 'A workshop', buyer: 'HR teams', price: '€ 950', boundaries: 'One revision' });
  assert.match(result, /HR teams/);
  assert.match(result, /Prijs\n€ 950/);
  assert.match(result, /Afspraken\nOne revision/);
  assert.doesNotMatch(result, /undefined|null|guarantee/i);
});

test('the message is assembled from the actual offer and leaves personal names for the sender to check', () => {
  const data = DEMO_RESPONSES['demo/werkruimte'];
  const result = outreachText(data);
  assert.ok(result.includes(data.buyer));
  assert.ok(result.includes(data.deliverable));
  assert.ok(result.includes(data.benefit));
  assert.ok(result.includes('[naam]'));
  assert.ok(result.includes('[Je naam]'));
  assert.doesNotMatch(result, /\.\./);
  assert.match(result, /Herken je deze situatie\?\nNieuwe/);
});
