// Centro de Mando: crear el dueño y administrar los accesos de colaboradores.
// Solo el dueño puede crear, cambiar o quitar accesos. Las claves secretas viven solo aquí, en el servidor.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const PERMS = ['col_ver','col_gest','inv_ver','inv_costos','inv_edit','inv_recep','mov_venta','mov_ingreso','mov_compra','mov_gasto','mov_merma','mov_edit','hist_ver','hist_todo','arch_ver','arch_edit','arch_inv','caja_ver','caja_gest','bal_ver','nov_rep','nov_rev','web_gest'];
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

async function hayDueno() {
  const { count } = await admin.from('perfiles').select('user_id', { count: 'exact', head: true }).eq('es_dueno', true);
  return (count ?? 0) > 0;
}

async function esDueno(req: Request) {
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return null;
  const { data: p } = await admin.from('perfiles').select('es_dueno,activo').eq('user_id', data.user.id).maybeSingle();
  return p && p.es_dueno && p.activo ? data.user : null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { return json({ error: 'Solicitud inválida' }, 400); }
  const accion = String(b.accion || '');

  try {
    if (accion === 'estado') return json({ hayDueno: await hayDueno() });

    if (accion === 'crear_dueno') {
      if (await hayDueno()) return json({ error: 'El dueño ya existe. Inicie sesión.' }, 409);
      const email = String(b.email || '').trim().toLowerCase(), password = String(b.password || '');
      if (!emailOk(email)) return json({ error: 'Escriba un correo válido.' }, 400);
      if (password.length < 8) return json({ error: 'La contraseña del dueño debe tener al menos 8 caracteres.' }, 400);
      const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
      if (error || !data.user) return json({ error: error?.message || 'No se pudo crear la cuenta.' }, 400);
      const { error: e2 } = await admin.from('perfiles').insert({ user_id: data.user.id, email, es_dueno: true, activo: true });
      if (e2) { await admin.auth.admin.deleteUser(data.user.id); return json({ error: 'No se pudo crear el perfil del dueño.' }, 500); }
      return json({ ok: true });
    }

    const dueno = await esDueno(req);
    if (!dueno) return json({ error: 'Solo el dueño puede administrar accesos.' }, 403);

    if (accion === 'guardar') {
      const colId = String(b.colaborador_id || '');
      const email = String(b.email || '').trim().toLowerCase();
      const password = String(b.password || '');
      const activo = b.activo !== false;
      const permisos: Record<string, boolean> = {};
      const pin = (b.permisos || {}) as Record<string, unknown>;
      for (const k of PERMS) if (pin[k] === true) permisos[k] = true;
      if (!colId) return json({ error: 'Falta el colaborador.' }, 400);
      if (!emailOk(email)) return json({ error: 'El usuario debe ser un correo válido.' }, 400);
      if (password && password.length < 8) return json({ error: 'La contraseña debe tener al menos 8 caracteres.' }, 400);
      if (email.length > 120) return json({ error: 'El correo es demasiado largo.' }, 400);
      const { data: col } = await admin.from('registros').select('data').eq('col', 'empleados').eq('id', colId).maybeSingle();
      if (!col) return json({ error: 'Ese colaborador no existe.' }, 404);
      if ((col.data as Record<string, unknown>)?.tipo === 'proveedor') return json({ error: 'Los proveedores no pueden tener acceso.' }, 400);
      const { data: ya } = await admin.from('perfiles').select('*').eq('colaborador_id', colId).maybeSingle();
      if (ya) {
        const upd: Record<string, unknown> = {};
        if (email !== ya.email) { upd.email = email; upd.email_confirm = true; }
        if (password) upd.password = password;
        if (Object.keys(upd).length) {
          const { error } = await admin.auth.admin.updateUserById(ya.user_id, upd);
          if (error) return json({ error: error.message.includes('already') ? 'Ese correo ya lo usa otra persona.' : error.message }, 400);
        }
        const { error: e2 } = await admin.from('perfiles').update({ email, permisos, activo, cambiado: new Date().toISOString() }).eq('user_id', ya.user_id);
        if (e2) return json({ error: 'No se pudo guardar el acceso.' }, 500);
        return json({ ok: true });
      }
      if (!password) return json({ error: 'Escriba una contraseña para el nuevo acceso.' }, 400);
      const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
      if (error || !data.user) return json({ error: (error?.message || '').includes('already') ? 'Ese correo ya lo usa otra persona.' : (error?.message || 'No se pudo crear el usuario.') }, 400);
      const { error: e2 } = await admin.from('perfiles').insert({ user_id: data.user.id, email, colaborador_id: colId, permisos, activo });
      if (e2) { await admin.auth.admin.deleteUser(data.user.id); return json({ error: 'No se pudo crear el acceso.' }, 500); }
      return json({ ok: true });
    }

    if (accion === 'eliminar') {
      const colId = String(b.colaborador_id || '');
      const { data: ya } = await admin.from('perfiles').select('user_id').eq('colaborador_id', colId).maybeSingle();
      if (!ya) return json({ ok: true });
      const { error } = await admin.auth.admin.deleteUser(ya.user_id);
      if (error) return json({ error: 'No se pudo quitar el acceso.' }, 500);
      return json({ ok: true });
    }

    return json({ error: 'Acción desconocida' }, 400);
  } catch (_e) {
    return json({ error: 'Error del servidor. Inténtelo de nuevo.' }, 500);
  }
});
