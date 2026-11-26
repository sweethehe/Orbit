// Test à deux comptes de l'Edge Function « delete-account » (doc 17).
// Crée deux comptes jetables A et B, puis vérifie que A ne peut supprimer que lui-même.
// Lancer depuis orbit/ : node --env-file=.env supabase/tests/delete-account-test.mjs
// N'utilise jamais le compte de démo : les deux comptes sont créés ici, puis supprimés.

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const apikey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !apikey) throw new Error('Clés absentes : lancer avec node --env-file=.env depuis orbit/.');

const password = 'orbit-test-jetable';
const stamp = Date.now();
let failures = 0;

function check(label, ok, detail = '') {
  console.log(`${ok ? 'OK   ' : 'ÉCHEC'} ${label}${detail ? ` (${detail})` : ''}`);
  if (!ok) failures += 1;
}

async function request(path, { token, method = 'GET', body } = {}) {
  const headers = { apikey, 'Content-Type': 'application/json', Prefer: 'return=representation' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${url}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await response.text();
  return { status: response.status, data: text ? JSON.parse(text) : null };
}

async function createAccount(letter) {
  const email = `orbit-test-${letter}-${stamp}@exemple.com`;
  const { status, data } = await request('/auth/v1/signup', {
    method: 'POST',
    body: { email, password, data: { first_name: 'Test', last_name: letter.toUpperCase() } },
  });
  if (status !== 200 || !data.access_token) throw new Error(`Inscription de ${email} impossible : ${JSON.stringify(data)}`);
  const token = data.access_token;
  // Une ligne dans chaque table, pour vérifier ensuite qu'elle part (ou reste) avec le compte.
  const tag = await request('/rest/v1/tags', { token, method: 'POST', body: { name: 'Test', color: 'indigo' } });
  await request('/rest/v1/subscriptions', {
    token,
    method: 'POST',
    body: { name: 'Test', price: 9.99, billing_cycle: 'monthly', start_date: '2026-11-01', tag_id: tag.data[0].id },
  });
  return { email, token, id: data.user.id };
}

async function signIn(email) {
  return request('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } });
}

const deleteAs = (token, body) => request('/functions/v1/delete-account', { token, method: 'POST', body });

const a = await createAccount('a');
const b = await createAccount('b');
console.log(`Compte A : ${a.email} (${a.id})`);
console.log(`Compte B : ${b.email} (${b.id})\n`);

const anonymous = await deleteAs(null);
check('Sans jeton : refusé', anonymous.status === 401, `statut ${anonymous.status}`);

const forged = await deleteAs('faux.jeton.invente');
check('Avec un faux jeton : refusé', forged.status === 401, `statut ${forged.status}`);

// A essaie de viser B en envoyant l'identifiant de B : la fonction l'ignore et supprime A.
const attempt = await deleteAs(a.token, { user_id: b.id, id: b.id });
check('A appelle la fonction en visant B : réponse 200', attempt.status === 200, `statut ${attempt.status}`);

const bLogin = await signIn(b.email);
check('B peut toujours se connecter', bLogin.status === 200, `statut ${bLogin.status}`);

const bRows = await request('/rest/v1/subscriptions?select=id', { token: bLogin.data.access_token });
check('Les abonnements de B sont toujours là', bRows.data.length === 1, `${bRows.data.length} ligne(s)`);

const aLogin = await signIn(a.email);
check('A ne peut plus se connecter', aLogin.status === 400, `statut ${aLogin.status}`);

// Nettoyage : B supprime son propre compte.
const cleanup = await deleteAs(bLogin.data.access_token);
check('B supprime son propre compte', cleanup.status === 200, `statut ${cleanup.status}`);

console.log(`\n${failures === 0 ? 'Tout est conforme.' : `${failures} vérification(s) en échec.`}`);
console.log('Vérifier dans Supabase > SQL Editor qu’il ne reste aucune ligne de ces deux identifiants (doc 17).');
process.exitCode = failures === 0 ? 0 : 1;
