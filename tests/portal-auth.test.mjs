import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const source = await readFile(new URL('../klantomgeving/app.js', import.meta.url), 'utf8');
const profiles = [
  { id: 'admin-user', email: 'admin@example.test', is_admin: true, client_id: null },
  { id: 'client-user', email: 'client@example.test', is_admin: false, client_id: 'sample-client' },
];

function portal(userId, profileFailure = null) {
  const queries = [];
  const client = {
    auth: { getUser: async () => ({ data: { user: userId ? { id: userId } : null } }) },
    from(table) {
      const filters = [];
      const query = {
        select() { return query; },
        eq(column, value) { filters.push([column, value]); return query; },
        order: async () => ({ data: [{ id: 'sample-client', name: 'Sample client' }] }),
        async single() {
          queries.push({ table, filters });
          if (profileFailure) return { data: null, error: profileFailure };
          const visible = profiles.filter(p => userId === 'admin-user' || p.id === userId);
          const selected = visible.filter(p => filters.every(([key, value]) => p[key] === value));
          return selected.length === 1
            ? { data: selected[0], error: null }
            : { data: null, error: { code: 'PGRST116', message: 'Expected one profile' } };
        },
      };
      return query;
    },
  };
  const context = vm.createContext({
    SUPABASE_URL: 'https://example.test', SUPABASE_ANON_KEY: 'synthetic-key',
    DOCS: {}, EN: {}, document: { getElementById: () => ({}), documentElement: {} },
    navigator: { language: 'nl' }, localStorage: { getItem: () => null }, location: { hash: '' },
  });
  const code = source.replace(/^import .*;$/gm, '').split('(async function init() {')[0];
  vm.runInContext(code + '\nconst originalRoute = route; route = async () => {}; viewAdmin = async () => { globalThis.rendered = "admin"; }; globalThis.portalTest = { store, state: S, refreshIdentity, originalRoute, setClient: value => { sb = value; } };', context);
  context.portalTest.setClient(client);
  return { ...context.portalTest, queries, rendered: () => context.rendered };
}

test('administrator with access to multiple profiles loads only their own profile', async () => {
  const app = portal('admin-user');
  await app.refreshIdentity();
  assert.equal(app.state.profile.email, 'admin@example.test');
  assert.equal(app.state.loadError, false);
  assert.deepEqual(JSON.parse(JSON.stringify(app.queries)), [{ table: 'profiles', filters: [['id', 'admin-user']] }]);
});

test('ordinary user retains their own customer link', async () => {
  const app = portal('client-user');
  await app.refreshIdentity();
  assert.equal(app.state.profile.is_admin, false);
  assert.equal(app.state.client, 'sample-client');
  assert.equal(app.state.loadError, false);
});

test('administrator without a customer assignment opens the admin overview', async () => {
  const app = portal('admin-user');
  await app.refreshIdentity();
  await app.originalRoute();
  assert.equal(app.rendered(), 'admin');
});

test('profile failure is a loading error rather than another sign-in request', async () => {
  const app = portal('admin-user', { code: 'PGRST000', message: 'Temporary database error' });
  await app.refreshIdentity();
  assert.equal(app.state.profile, null);
  assert.equal(app.state.loadError, true);
});

test('missing session does not query customer profiles', async () => {
  const app = portal(null);
  await app.refreshIdentity();
  assert.equal(app.state.profile, null);
  assert.equal(app.state.loadError, false);
  assert.equal(app.queries.length, 0);
});
