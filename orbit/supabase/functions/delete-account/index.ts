// Edge Function « delete-account » : supprime le compte de la personne qui l'appelle.
// À coller dans Supabase > Edge Functions (voir docs/17-suppression-compte.md).
import { withSupabase } from 'npm:@supabase/server@1';

export default {
  // auth: 'user' : la requête doit porter un jeton de session valide, sinon elle est refusée (401)
  // avant d'arriver ici.
  fetch: withSupabase({ auth: 'user' }, async (req, ctx) => {
    if (req.method !== 'POST') return Response.json({ error: 'method_not_allowed' }, { status: 405 });
    if (!ctx.userClaims) return Response.json({ error: 'unauthorized' }, { status: 401 });

    // L'identifiant vient du jeton vérifié, jamais du corps de la requête : on ne peut viser que soi-même.
    // supabaseAdmin utilise la clé secrète, fournie d'office à la fonction par Supabase.
    // Les tags et les abonnements partent avec le compte (on delete cascade, schema.sql).
    const { error } = await ctx.supabaseAdmin.auth.admin.deleteUser(ctx.userClaims.id);
    if (error) return Response.json({ error: 'delete_failed' }, { status: 500 });

    return Response.json({ deleted: true });
  }),
};
