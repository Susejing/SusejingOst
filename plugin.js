/*   SusejingOst — 1.2.0 «La noche es joven»
   El plugin de OSTs de Susejing: KHInsider (downloads.khinsider.com)
   directo en Kino. Galgames, JRPGs, soundtracks y gamerips.
   Álbumes completos como cola de música, portadas, búsqueda.
   Sin dependencias. apiVersion 8 + cola (enhancements 32).
   0.1.2: LOS IDS DE ITEM VAN SIN DOS PUNTOS (contrato:
   itemIdPattern ^[A-Za-z0-9._~-]{1,128}$ — Kino descartaba en
   silencio cada item con id "a:slug": de ahí el «no tiene
   catálogos»). Máximo 4 peticiones en vuelo en home. search
   acepta el objeto de Kino (q.q) o texto plano.
   0.1.3: el mp3 va TAL CUAL está en el HTML (escuela obskyr:
   urljoin SIN decodificar — el doble decode dejaba espacios
   crudos en la URL y Kino bajaba una página de error: «El video
   llegó dañado»). Refs de pista sin encodeURIComponent. Portadas
   normalizadas: primer <img> de la fila, http→https y relativo→
   dominio completo (de ahí las tarjetas negras). hosts += vgmsite
   .com (CDN de archivos de khinsider, por si el mp3 redirige).
   0.1.4: el teléfono siguió sin reproducir («video dañado») aunque
   el sondeo mostró todo ok: el enlace .mp3 del listado NO siempre
   sirve el archivo crudo. La fuente VERDADERA es el reproductor
   del sitio: su script trae `tracks = [...]` + mediaPath + extension
   con las URLs DIRECTAS del CDN (vgmtreasurechest.com) — escuela
   khinsider-subsonic-relay (su extractor es la fuente primaria;
   a veces el script viaja en un packer p.a.c.k.e.r: desempacador
   incluido). parseAlbum empareja esas URLs con las pistas del
   listado (por orden, o por nombre de archivo) y resolve las usa.
   Sondeo nuevo: olera la pista real (status + content-type +
   primeros bytes) y la del songlist, para ver qué recibe Kino.
   0.1.5: el teléfono CONFIRMÓ con el sondeo: «pista1: 200
   text/html <!DOCTYPE» — el enlace .mp3 del listado es una
   PÁGINA (log de Kino: parsing_container_unsupported) y el
   extractor del álbum no halló el CDN. FIX: (1) regex del packer
   CONSCIENTE DE COMILLAS ESCAPADAS (payload '(?:\\.|[^'\\])*',
   como el extractor Python del relay) + decode de \n \' \\ antes
   de desempacar; (2) leerTracks también acepta tracks:[...] con
   dos puntos; (3) RESUELVE POR PÁGINA DE LA CANCIÓN (respaldo del
   relay): si el ref no es del CDN, resolve pide la página, saca
   de su reproductor la URL directa y la guarda en caché; (4)
   llaves de caché con VERSION (cada versión rearma la memoria);
   (5) sondeo: cadenas pista1/página/cdn + diagnóstico del script
   (¿hay tracks? ¿packer? ¿mediaPath?) con muestra.
   0.2.0: PANTALLA PROPIA «Explorar» (apiVersion 8→14, docs
   screens.md): búsqueda con TextField (onSubmitted), tipos (7
   rutas verificadas del menú), plataformas del MENÚ REAL del
   sitio (/console-list scrapeado en open, 7 días de memoria en
   storage, populares como respaldo), años 1990..actual
   (/game-soundtracks/year/N, patrón verificado). browse() ahora
   entiende refs plat:/tipo:/anio:/letra: (letra A se sondea antes
   de usarla). Rutas internas: main / plataformas / anios /
   resultados con titleGrid + cargar más (onEndReached). Regla de
   las pantallas: screen() es vista PURA (lee storage, cero red);
   la red va en screenEvent (open/buscar/explorar/mas), 20 s por
   evento. Todo botón lleva gemelo En. Sondeo: +letraA.
   1.1.2: EL PLUGIN NO CARGABA («unexpected character» en Kino):
   la línea 1 perdió el «/*» que abría ESTE bloque de comentario;
   QuickJS leía la historia completa como código y moría en el
   primer guión largo. Restaurado el «/*» y bump 1.1.1→1.1.2.
   Nada más cambió.
   1.1.3: EL ICONO DEL ARTE NUEVO, AL FIN DECLARADO: el manifiesto
   nunca había llevado el campo «icon», así que Kino enseñaba el
   genérico. Ahora apunta a icon.png (512×512, paleta 256,
   92 KB < 128 KB del contrato), subido a mano por el usuario
   (el conector de GitHub corrompe binarios). De paso, la casa
   queda limpia: README y NOTICE reescritos para SusejingOst
   (venían del plugin de Internet Archive del que salió este
   repo) y fuera la basura del template (GUIDE.md, contract.json,
   kino.d.ts, ui.md, ui-img/, sdk/, test/, fixtures/). NADA del
   código cambió: solo versión, manifiesto y papeleo.
   1.2.0: LA NOCHE ES JOVEN, CUATRO PIEZAS DE LA API NUEVA
   (estudiada en el SDK oficial kinotvapp/kino-plugins, contrato
   42; el teléfono ya corre Kino con API 42): (1) TEMA «OST
   Nocturno» para TODA la app (appThemes, apiVersion 18+): cielo
   púrpura del arte del icono, gradiente, esquinas y reproductor
   a juego, ajustable desde Apariencia; botón en Explorar para
   activarlo/verlo (go.useTheme + activeTheme). (2) RADIO SIN
   FIN (upNext, de la cola de la 32): cuando el álbum se acaba,
   Kino pregunta qué sigue y servimos otro álbum (recientes →
   favoritos → novedades), 15 pistas por tandita. (3) COLA
   EDITABLE en el panel (kino.player.queue): «Mezclar» (baraja
   las próximas con move), «Vaciar próximas» (clear) y el estado
   cuenta cuántas vienen. (4) WIDGET DEL HOME de Android
   (enhancements 35): widget() sirve las 6 OST recién agregadas;
   un toque abre el álbum. El apiVersion sigue en 19: todo lo
   nuevo es aditivo (enhancements 32/35) o de la 18 (appThemes).
   ============================================================ */
'use strict';

const VERSION = '1.2.4';
// 1.2.4 «EN LA TIENDA»: discoverable true y categoría musica en el manifiesto: SusejingOst entra a la tienda de Kino (De la comunidad).
// 1.2.3 «EL CANDADO VIVO»: la verificación vale ~24 h y se re-chequea con la bóveda de Kino (vault). Quien sale del grupo de Telegram queda fuera en máximo un día.
// 1.2.2 «EL INICIO SILENCIOSO»: sin verificar, el Inicio de Kino muestra una fila guía en vez del error «no cargó».
// ── El candado de Telegram (capacidades «identity» y «vault», Kino 0.9.90+) ───────────────
// SusejingOst solo funciona para quien está en el grupo de Kino en Telegram
// (t.me/Kinoapptv). Kino mismo lo exige al instalar o actualizar este plugin,
// y aquí se comprueba con la bóveda de Kino (kino.vault): la verificación
// vale ~24 h, se re-chequea sola y quien sale del grupo queda fuera en
// máximo un día; sin ella, el contenido queda cerrado con un mensaje que
// dice cómo activarlo.
var SJTG_GRUPO = 'https://t.me/Kinoapptv';
var SJTG_KEY = 'sjTg:susejingost:v1';
var SJTG_NOMBRE = 'SusejingOst';
var SJTG_TTL = 24 * 60 * 60 * 1000; // el candado vivo: la verificación vale ~1 día y se re-chequea con la bóveda
function sjTgOk() {
  try {
    var v = JSON.parse(kino.storage.get(SJTG_KEY) || 'null');
    return !!(v && typeof v.id === 'string' && v.id && typeof v.at === 'number' && (Date.now() - v.at) < SJTG_TTL);
  } catch (e) { return false; }
}
function sjTgGuardar(id) {
  try { kino.storage.set(SJTG_KEY, JSON.stringify({ at: Date.now(), id: String(id) })); } catch (e) { /* almacen lleno: se vuelve a verificar */ }
}
function sjTgVaultHay() {
  return typeof kino.vault === 'object' && !!kino.vault && typeof kino.vault.get === 'function';
}
async function sjTgVerificar() {
  // La verificación de verdad: la bóveda de Kino solo sirve el secreto a quien
  // está en el grupo de Telegram (membresía viva; una copia sin grupo da not_member).
  if (!sjTgVaultHay()) return { ok: false, razon: 'antigua' };
  try {
    await kino.vault.get();
    sjTgGuardar('miembro');
    return { ok: true };
  } catch (e) {
    var c = e && e.code ? String(e.code) : '';
    if (c === 'not_found') { sjTgGuardar('sinsecreto'); return { ok: true }; } // el autor aún no registró el secreto: paso en tránsito
    if (c === 'not_member') return { ok: false, razon: 'salio' };
    if (c === 'permission_denied') return { ok: false, razon: 'permiso' };
    if (c === 'not_available') return { ok: false, razon: 'vincular' };
    if (c === 'rate_limited' || c === 'unavailable') return { ok: false, razon: 'calma' };
    return { ok: false, razon: 'otro' };
  }
}
async function sjTgVivo() {
  // Para lo que Kino llama sin la persona (Inicio, puertas, widgets): si la
  // verificación venció, prueba la bóveda (Kino sirve la copia validada de 24 h
  // del aparato, que se renueva sola y se borra si la membresía viva falla).
  if (sjTgOk()) return true;
  if (!sjTgVaultHay()) return false;
  try {
    await kino.vault.get();
    sjTgGuardar('miembro');
    return true;
  } catch (e) {
    var c = e && e.code ? String(e.code) : '';
    if (c === 'not_found') { sjTgGuardar('sinsecreto'); return true; }
    return false;
  }
}
function sjTgPorton() {
  return kino.error('auth_required', SJTG_NOMBRE + ': sin verificar en Telegram', { userMessage: SJTG_NOMBRE + ' solo funciona estando en el grupo de Kino en Telegram. Abre ' + SJTG_NOMBRE + ' desde el menú y toca «Verificar ahora» para activarlo.' });
}
function sjTgVista(razon) {
  var t = {
    antigua: ['Este Kino es muy viejo para verificar Telegram: actualiza Kino y vuelve a abrir ' + SJTG_NOMBRE + '.', 'This Kino is too old to verify Telegram: update Kino and reopen ' + SJTG_NOMBRE + '.'],
    vincular: ['Vincula tu Telegram en Kino para usar ' + SJTG_NOMBRE + ': se abre la hoja de Kino, el bot te invita al grupo y, al volver, toca «Verificar ahora».', 'Link your Telegram in Kino to use ' + SJTG_NOMBRE + ": Kino's sheet opens, the bot invites you to the group, then tap \"Verify now\"."],
    permiso: ['Activa «Dejar que sepa mi usuario de Telegram» en Ajustes ▸ ' + SJTG_NOMBRE + ' y toca «Verificar ahora».', 'Turn on "Let it know my Telegram user" in Settings ▸ ' + SJTG_NOMBRE + ' and tap "Verify now".'],
    salio: ['Ya no estás en el grupo de Kino: vuelve a unirte en t.me/Kinoapptv y toca «Verificar ahora».', "You are no longer in Kino's group: join again at t.me/Kinoapptv and tap \"Verify now\"."],
    calma: ['Kino pide un momento de calma: espera un poco y vuelve a tocar «Verificar ahora».', 'Kino asks for a moment: wait a bit and tap "Verify now" again.'],
    otro: ['No se pudo verificar ahora: revisa tu internet y vuelve a tocar «Verificar ahora».', 'Could not verify now: check your internet and tap "Verify now" again.'],
    rara: ['Kino no entregó la identidad completa: vuelve a tocar «Verificar ahora».', 'Kino did not return a full identity: tap "Verify now" again.']
  }[razon] || ['Este plugin solo funciona estando en el grupo de Kino en Telegram.', "This plugin only works for members of Kino's Telegram group."];
  var botones = [
    { type: 'ElevatedButton', key: 'sjTgVerificarBtn', icon: 'check_circle', labelText: 'Verificar ahora', labelTextEn: 'Verify now', onPressed: { event: 'sjTgVerificar' } },
    { type: 'Button', key: 'sjTgUnirmeBtn', variant: 'secondary', labelText: 'Unirme al grupo de Kino', labelTextEn: "Join Kino's group", onPressed: { go: { url: { href: SJTG_GRUPO, title: 'Vas a salir al grupo de Telegram de Kino' } } } }
  ];
  try {
    if (typeof kino.pluginApiVersion === 'number' && kino.pluginApiVersion >= 29) {
      botones.push({ type: 'Button', key: 'sjTgRelinkBtn', variant: 'secondary', labelText: 'Pantalla de Telegram de Kino', labelTextEn: 'Kino Telegram screen', onPressed: { go: { relinkTelegram: true } } });
    }
  } catch (e) { /* sin pluginApiVersion: los otros dos botones bastan */ }
  return {
    type: 'Scaffold', key: 'sjTgCandado',
    body: { type: 'SingleChildScrollView', key: 'sjTgScroll', children: [{ type: 'Column', key: 'sjTgCol', mainAxisAlignment: 'center', crossAxisAlignment: 'center', padding: 24, gap: 14, children: [
      { type: 'Icon', key: 'sjTgIcono', name: 'send', color: 'primary' },
      { type: 'Text', key: 'sjTgTitulo', style: 'h3', text: 'Verificación de Telegram', textEn: 'Telegram verification' },
      { type: 'Text', key: 'sjTgMsj', style: 'p', text: t[0], textEn: t[1] },
      { type: 'Text', key: 'sjTgNota', style: 'caption', color: 'muted', text: 'El plugin comprueba con Kino, más o menos una vez al día, que sigues en el grupo de Telegram de Kino (t.me/Kinoapptv).', textEn: "The plugin checks with Kino, about once a day, that you are still in Kino's Telegram group (t.me/Kinoapptv)." },
      { type: 'Column', key: 'sjTgBotones', gap: 10, crossAxisAlignment: 'center', children: botones }
    ] }] }
  };
}


const BASE = 'https://downloads.khinsider.com';
const TTL = 10 * 60 * 1000; // 10 minutos de memoria para listados y álbumes

/* ---------- Utilidades ---------- */

function limpiar(s) {
  return String(s || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function dobleDecode(s) {
  let t = String(s || '');
  for (let i = 0; i < 2; i++) {
    try { t = decodeURIComponent(t); } catch (e) { break; }
  }
  return t;
}

// Imagen a URL absoluta https (para portadas: http viejo, relativo y //protocolo).
function normalizaImagen(u) {
  u = String(u || '').trim();
  if (u.indexOf('//') === 0) return 'https:' + u;
  if (u.indexOf('http://') === 0) return 'https://' + u.slice(7);
  if (u.indexOf('/') === 0) return BASE + u;
  return u.indexOf('http') === 0 ? u : '';
}

// El sitio guarda cada portada en dos tamaños: /thumbs_small/ (lista) y
// /thumbs/ (mediana). Pedimos la mediana para que no se vea borrosa.
function aPortadaMediana(u) {
  return String(u || '').replace('/thumbs_small/', '/thumbs/');
}

function sinMuro(html) {
  if (/just a moment|cf-chl|attention required|enable javascript and cookies/i.test(html)) {
    throw kino.error('unavailable', 'KHInsider puso su muro de Cloudflare: espera un minuto y toca Reintentar.');
  }
}

async function traer(ruta) {
  const r = await kino.fetch(ruta.indexOf('http') === 0 ? ruta : BASE + ruta, { timeoutMs: 15000 });
  if (r.status === 403 || r.status === 503) {
    let t = '';
    try { t = await r.text(); } catch (e) { t = ''; }
    if (/just a moment|cf-chl|attention required/i.test(t)) {
      throw kino.error('unavailable', 'KHInsider puso su muro de Cloudflare: espera un minuto y toca Reintentar.');
    }
    throw kino.error('unavailable', 'KHInsider respondió ' + r.status);
  }
  if (!r.ok) throw kino.error('unavailable', 'KHInsider respondió ' + r.status);
  const html = await r.text();
  sinMuro(html);
  return html;
}

// Memoria con TTL en kino.storage (listados y álbumes).
async function conCache(llave, traerFresco) {
  const k = 'so:' + VERSION + ':' + llave; // VERSION en la llave: cada versión rearma la memoria
  const hit = kino.storage.get(k);
  if (hit) {
    try { return JSON.parse(hit); } catch (e) { /* memoria vieja rota: va fresco */ }
  }
  const fresco = await traerFresco();
  try { kino.storage.set(k, JSON.stringify(fresco), { ttlMs: TTL }); } catch (e) { /* sin sitio: no pasa nada */ }
  return fresco;
}

// Kino permite 6 peticiones en vuelo por plugin: nunca más de 4 a la vez.
async function enPocoAPoco(lista, limite, fn) {
  const out = new Array(lista.length);
  let siguiente = 0;
  async function obrera() {
    while (siguiente < lista.length) {
      const i = siguiente++;
      out[i] = await fn(lista[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limite, lista.length) }, obrera));
  return out;
}

/* ---------- Parseo de listados (tablas albumList) ---------- */

const TIPOS = ['Gamerip', 'Soundtrack', 'Single', 'Arrangement', 'Remix', 'Compilation', 'Inspired'];

function parseListado(html) {
  sinMuro(html);
  const filas = html.match(/<tr[\s\S]*?<\/tr>/g) || [];
  const vistos = {};
  const items = [];
  for (let i = 0; i < filas.length; i++) {
    const fila = filas[i];
    // El título vive en el ancla CON texto (la primera ancla de la fila es la portada, una imagen).
    const anclas = fila.match(/<a[^>]*href="\/game-soundtracks\/album\/[^"\/?#]+"[^>]*>[\s\S]*?<\/a>/g) || [];
    let slug = '', titulo = '';
    for (let a = 0; a < anclas.length; a++) {
      const m = anclas[a].match(/href="\/game-soundtracks\/album\/([^"\/?#]+)"[^>]*>([\s\S]*?)<\/a>/);
      if (!m) continue;
      const t = limpiar(m[2]);
      if (t) { slug = m[1]; titulo = t; break; }
    }
    if (!slug || !titulo || vistos[slug]) continue;
    vistos[slug] = true;

    // Portada: el primer <img> de la fila, normalizado (algunas filas traen http://
    // o src relativo y quedaban en negro). Se prefiere una de /thumbs_small/.
    let poster;
    const imagenes = fila.match(/<img[^>]*\ssrc="([^"]+)"/g) || [];
    const normalizadas = [];
    for (let g = 0; g < imagenes.length; g++) {
      const sm = imagenes[g].match(/\ssrc="([^"]+)"/);
      const u = sm ? normalizaImagen(sm[1]) : '';
      if (u) normalizadas.push(u);
    }
    for (let g = 0; g < normalizadas.length; g++) {
      if (normalizadas[g].indexOf('thumbs_small') >= 0) { poster = normalizadas[g]; break; }
    }
    if (!poster && normalizadas.length) poster = normalizadas[0];
    if (poster) poster = aPortadaMediana(poster);

    // Ficha corta: plataforma (ancla a /game-soundtracks/<x> que NO sea /album/), tipo y año.
    const texto = limpiar(fila);
    let ficha = '';
    const p = fila.match(/href="\/game-soundtracks\/(?!album\/)([a-z0-9-]+)"[^>]*>([\s\S]*?)<\/a>/);
    if (p) ficha = limpiar(p[2]);
    let tipo = '';
    for (let j = 0; j < TIPOS.length; j++) {
      if (texto.indexOf(TIPOS[j]) >= 0) { tipo = TIPOS[j]; break; }
    }
    const ano = (texto.match(/\b(19|20)\d{2}\b/) || [''])[0];
    const artist = [ficha, tipo, ano].filter(Boolean).join(' · ');

    // OJO: el id del item va SOLO el slug, sin prefijo: itemIdPattern no admite dos puntos.
    items.push({ id: slug, ref: 'a:' + slug, title: titulo, kind: 'music', poster: poster, artist: artist || undefined });
    if (items.length >= 60) break;
  }
  return items;
}

/* ---------- El reproductor: URLs directas del CDN ---------- */

// Desempaca un bloque p.a.c.k.e.r (escuela MundoDonghua/AniJing).
function desempacar(payload, radix, count, palabras) {
  const DIGITOS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lista = String(palabras || '').split('|');
  function reemplazo(token) {
    if (token.length > 8) return token;
    let valor = 0;
    for (let i = 0; i < token.length; i++) {
      const d = DIGITOS.indexOf(token[i]);
      if (d < 0 || d >= radix) return token;
      valor = valor * radix + d;
      if (valor >= count) return token;
    }
    return lista[valor] || token;
  }
  return String(payload).replace(/[0-9A-Za-z]+/g, reemplazo);
}

// Decode de un literal JS string capturado por regex (\n \' \\ ...), sin eval.
function decadena(s) {
  return String(s || '').slice(1, -1)
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\(.)/g, '$1');
}

// Lee el array `tracks = [...]` de un script (tolera comas colgantes) + mediaPath + extension.
// Devuelve las URLs directas en orden, o null si el script no trae un reproductor válido.
function leerTracks(script) {
  const inicio = script.search(/\btracks\s*[=:]\s*\[/);
  if (inicio < 0) return null;
  const abre = script.indexOf('[', inicio);
  let profundidad = 0, enCadena = false, escape = false, cierra = -1;
  for (let i = abre; i < script.length; i++) {
    const ch = script[i];
    if (enCadena) {
      if (escape) escape = false;
      else if (ch === '\\') escape = true;
      else if (ch === '"') enCadena = false;
      continue;
    }
    if (ch === '"') enCadena = true;
    else if (ch === '[' || ch === '{') profundidad++;
    else if (ch === ']' || ch === '}') {
      profundidad--;
      if (profundidad === 0) { cierra = i; break; }
    }
  }
  if (cierra < 0) return null;
  const literal = script.slice(abre, cierra + 1);
  let pistas;
  try { pistas = JSON.parse(literal); }
  catch (e) {
    try { pistas = JSON.parse(literal.replace(/,(\s*[\]}])/g, '$1')); }
    catch (e2) { return null; }
  }
  if (!Array.isArray(pistas) || !pistas.length) return null;
  const mm = /\bmediaPath\s*=\s*(['"])([\s\S]*?)\1/.exec(script);
  const me = /\bextension\s*=\s*(['"])([\s\S]*?)\1/.exec(script);
  const prefijo = mm ? mm[2] : '';
  const sufijo = me ? me[2] : '';
  const urls = [];
  for (let i = 0; i < pistas.length; i++) {
    const t = pistas[i];
    if (!t || typeof t !== 'object' || typeof t.file !== 'string') return null;
    const url = t.file.indexOf('https://') === 0 ? t.file : prefijo + t.file + sufijo;
    if (!/^https:\/\/[^\/]*vgm(treasurechest|site)\./.test(url)) return null;
    if (url.toLowerCase().indexOf('.mp3') < 0) return null;
    urls.push(url);
  }
  return urls;
}

// Extrae las URLs directas del CDN (en orden de reproducción) de la página del álbum.
function extraerCdn(html) {
  const bloques = html.match(/<script[^>]*>([\s\S]*?)<\/script>/gi) || [];
  for (let i = 0; i < bloques.length; i++) {
    const cuerpo = bloques[i].replace(/<\/?script[^>]*>/gi, '');
    let urls = leerTracks(cuerpo);
    if (urls) return urls;
    // El reproductor a veces viaja dentro de un packer p.a.c.k.e.r.
    // Regex CONSCIENTE de comillas escapadas: los payloads traen \' y parar en la
    // primera ' cortaba el payload (falla de la 0.1.4 en páginas reales).
    const re = /eval\(function\(p,a,c,k,e,[drn]*\)\{[\s\S]*?\}\(\s*('(?:\\.|[^'\\])*')\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*('(?:\\.|[^'\\])*')\s*\.\s*split\(\s*'\|'\s*\)/g;
    let m;
    while ((m = re.exec(cuerpo)) !== null) {
      try {
        const des = desempacar(decadena(m[1]), parseInt(m[2], 10), parseInt(m[3], 10), decadena(m[4]));
        urls = leerTracks(des);
        if (urls) return urls;
      } catch (e) { /* packer raro: siguiente */ }
    }
  }
  return null;
}

/* ---------- Parseo de álbum (tabla songlist) ---------- */

function parseAlbum(html, slug) {
  sinMuro(html);
  if (/No such album/i.test(html)) {
    throw kino.error('not_found', 'Ese álbum ya no existe en KHInsider.');
  }
  const ht = html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/);
  const titulo = ht ? limpiar(ht[1]) : dobleDecode(slug);

  const tabla = html.match(/<table[^>]*id="songlist"[\s\S]*?<\/table>/);
  if (!tabla) throw kino.error('not_found', 'El álbum no trae lista de canciones.');
  const filas = tabla[0].match(/<tr[\s\S]*?<\/tr>/g) || [];

  const pistas = [];
  for (let i = 0; i < filas.length; i++) {
    const fila = filas[i];
    const mp3 = fila.match(/href="([^"]+\.mp3)"/i);
    if (!mp3) continue;
    let url = mp3[1];
    if (url.indexOf('http') !== 0) url = BASE + url;

    // Nombre: el texto del ancla de la canción (enlace a su página); si no, el archivo.
    let nombre = '';
    const ancla = fila.match(/href="\/game-soundtracks\/album\/[^"]+"[^>]*>([\s\S]*?)<\/a>/);
    if (ancla) nombre = limpiar(ancla[1]);
    if (!nombre) nombre = dobleDecode(url.split('/').pop().replace(/\.mp3.*$/i, ''));
    if (!nombre) nombre = 'Pista ' + (pistas.length + 1);

    pistas.push({ nombre: nombre, url: url });
  }

  // URLs directas del CDN (la fuente del reproductor del sitio): el enlace .mp3 del
  // listado no siempre sirve el archivo crudo y Kino recibía otra cosa («video dañado»).
  const cdn = extraerCdn(html);
  if (cdn && cdn.length) {
    const plano = function (u) {
      try { return dobleDecode(String(u).split('/').pop().replace(/\.mp3.*$/i, '')).toLowerCase(); }
      catch (e) { return ''; }
    };
    for (let i = 0; i < pistas.length; i++) {
      let elegida = '';
      if (cdn.length === pistas.length) elegida = cdn[i];
      if (!elegida) {
        const clave = plano(pistas[i].url);
        if (clave) {
          for (let j = 0; j < cdn.length; j++) {
            if (plano(cdn[j]) === clave) { elegida = cdn[j]; break; }
          }
        }
      }
      if (elegida && elegida !== pistas[i].url) {
        pistas[i].urlSonglist = pistas[i].url;
        pistas[i].url = elegida;
      }
    }
  }

  // Portada en TAMAÑO COMPLETO: el raspador de referencia (obskyr/khinsider) la
  // saca del HREF del ancla que envuelve la imagen (el src es solo miniatura).
  let cover;
  const anclas = html.match(/<a[^>]*href="([^"]+)"[^>]*>\s*<img[^>]*\ssrc="[^"]+"/g) || [];
  for (let g = 0; g < anclas.length; g++) {
    const am = anclas[g].match(/href="([^"]+)"/);
    const u = am ? normalizaImagen(am[1]) : '';
    if (u && /\.jpe?g(\?|$)/i.test(u) && u.indexOf('/soundtracks/') >= 0) { cover = u; break; }
  }
  // Respaldo: la mediana /thumbs/ de la página; cae a la pequeña si no hay.
  if (!cover) {
    const cands = html.match(/src="([^"]*\/thumbs(?:_small)?\/[^"]+)"/g) || [];
    for (let g = 0; g < cands.length; g++) {
      const sm = cands[g].match(/src="([^"]+)"/);
      const u = sm ? normalizaImagen(sm[1]) : '';
      if (!u) continue;
      if (u.indexOf('/thumbs/') >= 0) { cover = u; break; }
      if (!cover) cover = u;
    }
  }
  if (cover) cover = aPortadaMediana(cover);

  return { titulo: titulo, cover: cover, pistas: pistas };
}

/* ---------- Listados del Inicio (URLs verificadas 2 dic 2026) ---------- */

const LISTAS = [
  { id: 'nuevo', titulo: '🆕 Recién agregados', ruta: '/top-100-newly-added' },
  { id: 'top40', titulo: '🔥 Top 40', ruta: '/top40' },
  { id: 'top1000', titulo: '🏆 Top 1000 de todos los tiempos', ruta: '/all-time-top-1000' },
  { id: 'favoritos', titulo: '💖 Más favoritas del mundo', ruta: '/most-favorites' },
  { id: 'pc98', titulo: '🎴 Galgames · PC-98', ruta: '/game-soundtracks/pc-9801' },
  { id: 'ps1', titulo: '🎭 Galgames · PS1', ruta: '/game-soundtracks/playstation' },
  { id: 'snes', titulo: '🎮 Clásicos de SNES', ruta: '/game-soundtracks/nintendo-snes' }
];

function listaDe(id) {
  for (let i = 0; i < LISTAS.length; i++) {
    if (LISTAS[i].id === id) return LISTAS[i];
  }
  return null;
}

/* ---------- Capacidades ---------- */

export async function home() {
  if (!await sjTgVivo()) {
    return [{ id: 'sjtg', title: 'SusejingOst: verifica tu Telegram para ver su contenido (ábrela y toca «Verificar ahora»)', items: [] }];
  }
  // Una fila por lista; la que falle se salta y no tumba el Inicio.
  const filas = await enPocoAPoco(LISTAS, 4, async function (l) {
    try {
      const items = await conCache('lista:' + l.id + ':1', async function () {
        return parseListado(await traer(l.ruta));
      });
      if (items && items.length) {
        return { id: 'fila-' + l.id, title: l.titulo, ref: 'l:' + l.id, items: items };
      }
      return null;
    } catch (e) {
      return null; // una lista caída no tumba el Inicio
    }
  });
  const buenas = filas.filter(Boolean);
  if (!buenas.length) {
    throw kino.error('unavailable', 'KHInsider no respondió: toca Reintentar (o usa Sondear en los ajustes).');
  }
  return buenas;
}

// Ruta de KHInsider para cada ref de lista (Inicio y Explorar).
// Los valores van validados: solo letras, números y guiones (nunca path injection).
function rutaDeLista(id) {
  const l = listaDe(id);
  if (l) return l.ruta;
  let m = /^plat:([a-z0-9-]{1,60})$/.exec(id);
  if (m) return '/game-soundtracks/' + m[1];
  m = /^tipo:([a-z0-9-]{1,60})$/.exec(id);
  if (m) return '/game-soundtracks/' + m[1]; // 0.3.3: verificado (tipoGS 200 en el teléfono; '/ost' pelado da 404)
  m = /^anio:(\d{4})$/.exec(id);
  if (m) return '/game-soundtracks/year/' + m[1];
  m = /^letra:([a-z]{1})$/.exec(id);
  if (m) return '/game-soundtracks/browse/' + m[1].toUpperCase(); // 0.3.3: la verdad indexada ('/letter/A' da 404)
  return null;
}

export async function browse(ref, cursor) {
  if (!await sjTgVivo()) return { items: [] };
  const id = String(ref || '').replace(/^l:/, '');
  const ruta = rutaDeLista(id);
  if (!ruta) throw kino.error('not_found', 'Sección desconocida');
  const pagina = parseInt(cursor, 10) || 1;
  const url = ruta + (pagina > 1 ? (ruta.indexOf('?') >= 0 ? '&' : '?') + 'page=' + pagina : '');
  const items = await conCache('lista:' + id + ':' + pagina, async function () {
    return parseListado(await traer(url));
  });
  const hayMas = items.length >= 20;
  return { items: items, next: hayMas ? String(pagina + 1) : undefined };
}

export async function search(q) {
  if (!await sjTgVivo()) throw sjTgPorton();
  // Kino manda un objeto { q, originalTitle, altTitles, type }; acepta también texto plano.
  const texto = String(q && typeof q === 'object' && q.q !== undefined ? q.q : (typeof q === 'string' ? q : '')).trim();
  if (texto.length < 2) return [];
  const html = await traer('/search?search=' + encodeURIComponent(texto));
  const items = parseListado(html);
  return items.slice(0, 40);
}

export async function episodes(ref) {
  if (!await sjTgVivo()) throw sjTgPorton();
  const slug = String(ref || '').replace(/^a:/, '');
  if (!slug) throw kino.error('not_found', 'Álbum desconocido');
  const album = await conCache('album:' + slug, async function () {
    return parseAlbum(await traer('/game-soundtracks/album/' + encodeURIComponent(slug)), slug);
  });
  const serie = { title: album.titulo };
  if (album.cover) serie.poster = album.cover;
  const eps = album.pistas.map(function (p, i) {
    const e = {
      season: 1,
      number: i + 1,
      ref: 't:' + p.url, // tal cual: sin encodeURIComponent (el href ya es la URL pedible)
      title: p.nombre
    };
    if (album.cover) e.still = album.cover;
    return e;
  });
  return { series: serie, episodes: eps };
}

// ¿La URL apunta directo al CDN de archivos (un mp3 de verdad)?
function esCdn(url) {
  return /^https:\/\/[^\/]*vgm(treasurechest|site)\./.test(String(url || ''));
}

// Pide la PÁGINA de una canción y saca de su reproductor la URL directa del CDN
// (el «resolver por página» de khinsider-subsonic-relay). Null si no entrega.
// 0.7.0: la página de la canción CONFIESA también la pista en FLAC
// (ancla https://...flac en el mismo CDN, patrón del raspador khinsider-downloader).
function flacDePagina(html) {
  const urls = String(html || '').match(/https:\/\/[^"'\s<>\\]+\.flac/g) || [];
  for (let i = 0; i < urls.length; i++) {
    if (esCdn(urls[i])) return urls[i];
  }
  return null;
}

async function rutasDePagina(urlPagina) {
  const html = await traer(urlPagina);
  const urls = extraerCdn(html);
  const flac = flacDePagina(html);
  if (!urls || !urls.length) return { directa: null, flac: flac };
  const plano = function (u) {
    try { return dobleDecode(String(u).split('/').pop().replace(/\.mp3.*$/i, '')).toLowerCase(); }
    catch (e) { return ''; }
  };
  const clave = plano(urlPagina);
  let directa = null;
  if (clave) {
    for (let i = 0; i < urls.length; i++) {
      if (plano(urls[i]) === clave) { directa = urls[i]; break; }
    }
  }
  if (!directa) directa = urls[0];
  return { directa: directa, flac: flac };
}

async function urlDirectaDePagina(urlPagina) {
  const rs = await rutasDePagina(urlPagina);
  return rs.directa;
}

export async function resolve(ref) {
  if (!await sjTgVivo()) throw sjTgPorton();
  const url = String(ref || '').replace(/^t:/, '');
  if (url.indexOf('http') !== 0 || url.indexOf('.mp3') < 0) {
    throw kino.error('not_found', 'Pista desconocida');
  }
  // El enlace del listado puede ser una PÁGINA (el sondeo del teléfono lo probó:
  // 200 text/html): pedirle a su reproductor la URL directa del CDN.
  let destino = url;
  let flac = null;
  if (!esCdn(url)) {
    const rutas = await conCache('cancion:' + url, async function () {
      const rs = await rutasDePagina(url);
      if (!rs || !rs.directa) {
        throw kino.error('unavailable', 'KHInsider no entregó el archivo de esta pista: toca Reintentar en un rato.');
      }
      return rs;
    });
    destino = rutas.directa;
    flac = rutas.flac || null;
  }
  // Calidad (ajuste «Calidad de audio»): FLAC si lo pediste y el álbum lo tiene.
  let quiereFlac = false;
  try { quiereFlac = kino.config && kino.config.get && kino.config.get('calidad') === 'flac'; } catch (e) { quiereFlac = false; }
  if (quiereFlac && flac) {
    return {
      url: flac,
      mime: 'audio/flac',
      label: 'KHInsider FLAC',
      headers: { Referer: BASE + '/' }
    };
  }
  return {
    url: destino,
    mime: 'audio/mpeg',
    label: 'KHInsider',
    headers: { Referer: BASE + '/' }
  };
}

/* ---------- Pantalla Explorar (apiVersion 14, docs screens.md) ----------
   screen() es VISTA PURA: nada de red, lee el estado y el storage.
   La red va en screenEvent: open (plataformas del menú real del
   sitio, 7 días de memoria), buscar, explorar y mas (20 s por evento). */

const PLATAFORMAS_POPULARES = [ // slugs verificados (menú real del sitio y sondeos del teléfono)
  { slug: 'playstation', nombre: 'PlayStation' },
  { slug: 'playstation-2', nombre: 'PlayStation 2' },
  { slug: 'windows', nombre: 'Windows' },
  { slug: 'nintendo-snes', nombre: 'Super Nintendo' },
  { slug: 'pc-9801', nombre: 'PC-98' },
  { slug: 'pc-8801', nombre: 'PC-88' },
  { slug: 'fm-towns', nombre: 'FM Towns' },
  { slug: 'x68000', nombre: 'X68000' },
  { slug: 'sega-saturn', nombre: 'Sega Saturn' },
  { slug: 'sega-dreamcast', nombre: 'Sega Dreamcast' },
  { slug: 'pc-fx', nombre: 'PC-FX' }
];

const TIPOS_EXPLORAR = [ // rutas verificadas del menú del sitio
  { slug: 'ost', nombre: 'Soundtracks' },
  { slug: 'gamerips', nombre: 'Gamerips' },
  { slug: 'singles', nombre: 'Singles' },
  { slug: 'arrangements', nombre: 'Arreglos' },
  { slug: 'remixes', nombre: 'Remixes' },
  { slug: 'compilations', nombre: 'Compilaciones' },
  { slug: 'inspired-by', nombre: 'Inspirados' }
];

const STOP_CONSOLAS = { album: 1, year: 1, letter: 1, page: 1 };

// El menú real de /console-list: cada consola con su slug y nombre, verificado por construcción.
function parseConsolas(html) {
  const anclas = html.match(/<a[^>]*href="\/game-soundtracks\/[a-z0-9-]+"[^>]*>[\s\S]*?<\/a>/g) || [];
  const vistos = {};
  const lista = [];
  for (let i = 0; i < anclas.length; i++) {
    const m = anclas[i].match(/href="\/game-soundtracks\/([a-z0-9-]+)"[^>]*>([\s\S]*?)<\/a>/);
    if (!m) continue;
    const slug = m[1];
    const nombre = limpiar(m[2]);
    if (!nombre || STOP_CONSOLAS[slug] || vistos[slug]) continue;
    vistos[slug] = true;
    lista.push({ slug: slug, nombre: nombre });
  }
  return lista;
}

function plataformasGuardadas() {
  try {
    const crudo = kino.storage.get('so:' + VERSION + ':consolas');
    if (!crudo) return null;
    const dato = JSON.parse(crudo);
    if (!dato || !Array.isArray(dato.lista) || !dato.lista.length) return null;
    return dato;
  } catch (e) { return null; }
}

function listaPlataformas() {
  const guardadas = plataformasGuardadas();
  return guardadas && guardadas.lista ? guardadas.lista : PLATAFORMAS_POPULARES;
}

function tituloAmable(ref) {
  const m = /^([a-z]+):(.+)$/.exec(String(ref || ''));
  if (!m) return 'Explorar';
  const x = m[2];
  if (m[1] === 'anio') return 'Año ' + x;
  if (m[1] === 'letra') return 'Letra ' + x.toUpperCase();
  if (m[1] === 'tipo') {
    for (let i = 0; i < TIPOS_EXPLORAR.length; i++) if (TIPOS_EXPLORAR[i].slug === x) return TIPOS_EXPLORAR[i].nombre;
  }
  if (m[1] === 'plat') {
    const lista = listaPlataformas();
    for (let i = 0; i < lista.length; i++) if (lista[i].slug === x) return lista[i].nombre;
  }
  return x;
}

function botonRef(nombre, ref, es) {
  return {
    type: 'TextButton',
    key: 'b-' + ref,
    labelText: nombre,
    labelTextEn: nombre,
    onPressed: { event: 'explorar', arg: JSON.stringify({ ref: ref, titulo: nombre }) }
  };
}

/* ---------- Favoritos y biblioteca (llaves SIN versión: sobreviven a las actualizaciones) ---------- */

function leerJson(k, porDefecto) {
  try {
    const crudo = kino.storage.get(k);
    if (!crudo) return porDefecto;
    const v = JSON.parse(crudo);
    return (v && typeof v === 'object') ? v : porDefecto;
  } catch (e) { return porDefecto; }
}

function leerFavs() {
  const o = leerJson('susejingost:favs', {});
  const limpio = {};
  for (const k in o) { if (o[k] && o[k].titulo) limpio[k] = o[k]; }
  return limpio;
}

function guardarFavs(f) {
  try { kino.storage.set('susejingost:favs', JSON.stringify(f)); } catch (e) { /* sin sitio: no pasa nada */ }
}

function leerRecientes() {
  const v = leerJson('susejingost:recientes', []);
  return Array.isArray(v) ? v.filter(function (x) { return x && x.slug && x.titulo; }) : [];
}

function registrarReciente(item) {
  if (!item || !item.slug) return;
  const lista = leerRecientes().filter(function (x) { return x.slug !== item.slug; });
  lista.unshift({ slug: String(item.slug), titulo: String(item.titulo || item.slug), poster: String(item.poster || ''), at: Date.now() });
  try { kino.storage.set('susejingost:recientes', JSON.stringify(lista.slice(0, 30))); } catch (e) { /* sin sitio */ }
}

function alternarFav(item) {
  if (!item || !item.slug) return null;
  const f = leerFavs();
  if (f[item.slug]) { delete f[item.slug]; guardarFavs(f); return false; }
  f[item.slug] = { titulo: String(item.titulo || item.slug), poster: String(item.poster || ''), at: Date.now() };
  guardarFavs(f);
  return true;
}

// Abrir la página del álbum (la misma que al tocar un ítem del Inicio).
function irAlAlbum(slug, titulo) {
  return { go: { title: { ref: 'a:' + slug, kind: 'music', id: slug, title: titulo } } };
}

// Fila de álbum: un toque abre (y deja registro en la biblioteca), pulsación
// larga alterna el ♥ (docs: ListTile onLongPress).
function filaDeAlbum(item, marcado, es) {
  const titulo = String(item.titulo || item.slug);
  const arg = JSON.stringify({ slug: item.slug, titulo: titulo, poster: item.poster || '' });
  const fila = {
    type: 'ListTile', key: 'al-' + item.slug, title: titulo,
    onTap: { event: 'verItem', arg: arg },
    onLongPress: { event: 'favToggle', arg: arg }
  };
  if (item.poster) fila.leading = { type: 'Image', url: String(item.poster), aspect: '1:1' };
  if (marcado) fila.trailing = { type: 'Icon', name: 'heart' };
  return fila;
}

function filaDeBotones(nodos) {
  return { type: 'Row', wrap: true, gap: 8, children: nodos };
}

function seccion(titulo, tituloEn, hijos) {
  return { type: 'Column', gap: 8, children: [
    { type: 'Text', text: titulo, textEn: tituloEn, style: 'h3' },
    filaDeBotones(hijos)
  ] };
}

export async function screen(ctx) {
  const es = String(ctx.lang || '').toLowerCase().slice(0, 2) === 'es';
  const ruta = ctx.route && ctx.route.name ? ctx.route.name : 'main';
  const estado = ctx.state || {};
  if (!sjTgOk()) {
    var sjTgR = await sjTgVerificar();
    if (!sjTgR.ok) return sjTgVista(sjTgR.razon);
  }

  const barra = { type: 'AppBar', mergeWithKinoBar: true, dense: true, title: 'Explorar', titleEn: 'Explore' };
  barra.leading = ruta === 'main'
    ? { type: 'IconButton', icon: 'close', labelText: es ? 'Cerrar' : 'Close', labelTextEn: 'Close', onPressed: { close: true } }
    : { type: 'IconButton', icon: 'arrow_back', labelText: es ? 'Atrás' : 'Back', labelTextEn: 'Back', onPressed: { event: 'back' } };

  let cuerpo;
  if (ruta === 'resultados') {
    const res = estado.resultados;
    if (res && Array.isArray(res.items) && res.items.length) {
      // Ítems pelados (el esquema de KinoItem es cerrado: un campo de más
      // tumba la pantalla entera — lección 0.3.1).
      cuerpo = { type: 'Column', gap: 12, padding: { compact: 12, expanded: 24 }, children: [
        { type: 'Text', text: res.titulo || (es ? 'Resultados' : 'Results'), textEn: res.titulo || 'Results', style: 'h3' },
        { type: 'titleGrid', items: res.items, columns: 3,
          onEndReached: res.next ? 'mas' : undefined,
          loadingMore: false, done: !res.next }
      ] };
    } else {
      cuerpo = { type: 'emptyState',
        title: es ? 'Nada por aquí' : 'Nothing here',
        textEn: 'No results were found for this search.',
        text: es ? 'No hubo resultados para esta búsqueda.' : 'No results were found for this search.',
        icon: 'search' };
    }
  } else if (ruta === 'plataformas') {
    const lista = listaPlataformas();
    cuerpo = { type: 'SingleChildScrollView', children: [{ type: 'Column', gap: 12, padding: { compact: 12, expanded: 24 }, children: [
      { type: 'Text', text: 'Plataformas', textEn: 'Platforms', style: 'h3' },
      filaDeBotones(lista.map(function (p) { return botonRef(p.nombre, 'plat:' + p.slug, es); }))
    ] } ] };
  } else if (ruta === 'anios') {
    const actual = new Date().getFullYear();
    const anos = [];
    for (let a = actual; a >= 1990; a--) anos.push(a);
    cuerpo = { type: 'SingleChildScrollView', children: [{ type: 'Column', gap: 12, padding: { compact: 12, expanded: 24 }, children: [
      { type: 'Text', text: 'Años', textEn: 'Years', style: 'h3' },
      filaDeBotones(anos.map(function (a) { return botonRef(String(a), 'anio:' + a, es); }))
    ] } ] };
  } else if (ruta === 'favoritos') {
    const f = leerFavs();
    const slugs = Object.keys(f);
    if (slugs.length) {
      cuerpo = { type: 'SingleChildScrollView', children: [{ type: 'Column', gap: 8, padding: { compact: 12, expanded: 24 }, children: [
        { type: 'Text', text: 'Favoritos', textEn: 'Favorites', style: 'h3' },
        { type: 'Text', text: 'Un toque abre el álbum; mantén pulsado para quitar el ♥.', textEn: 'Tap to open the album; press and hold to remove the ♥.', color: 'muted' },
        { type: 'TextField', key: 'favq',
          labelText: es ? 'Agregar por nombre: escribe el álbum' : 'Add by name: type the album',
          labelTextEn: 'Add by name: type the album',
          onSubmitted: 'agregarFavPorBusqueda' },
        { type: 'TextButton', key: 'b-agregar-fav', icon: 'add',
          labelText: es ? 'Agregar a favoritos' : 'Add to favorites', labelTextEn: 'Add to favorites',
          onPressed: 'agregarFavPorBusqueda' }
      ].concat(slugs.map(function (s) { return filaDeAlbum({ slug: s, titulo: f[s].titulo, poster: f[s].poster }, true, es); })) } ] };
    } else {
      cuerpo = { type: 'emptyState',
        title: es ? 'Sin favoritos' : 'No favorites',
        textEn: 'Open an album from Library and press and hold to add it here.',
        text: es ? 'Abre un álbum desde Biblioteca y mantén pulsado para agregarlo aquí.' : 'Open an album from Library and press and hold to add it here.',
        icon: 'heart' };
    }
  } else if (ruta === 'biblioteca') {
    const rec = leerRecientes();
    const f = leerFavs();
    if (rec.length) {
      cuerpo = { type: 'SingleChildScrollView', children: [{ type: 'Column', gap: 8, padding: { compact: 12, expanded: 24 }, children: [
        { type: 'Text', text: 'Biblioteca', textEn: 'Library', style: 'h3' },
        { type: 'Text', text: 'Los álbumes que abriste desde Explorar. Un toque abre; mantén pulsado para el ♥.', textEn: 'Albums you opened from Explore. Tap to open; press and hold for the ♥.', color: 'muted' }
      ].concat(rec.map(function (x) { return filaDeAlbum(x, !!f[x.slug], es); })) } ] };
    } else {
      cuerpo = { type: 'emptyState',
        title: es ? 'Biblioteca vacía' : 'Empty library',
        textEn: 'Albums you open from Explore will appear here.',
        text: es ? 'Los álbumes que abras desde Explorar aparecerán aquí.' : 'Albums you open from Explore will appear here.',
        icon: 'schedule' };
    }
  } else {
    // main: DOS PESTAÑAS estilo YouTube Music (1.0.0 «La cara nueva»).
    // «Para ti»: heroCard (álbum destacado con botón Reproducir) + carruseles
    // titleRail (Novedades / Top 40 / Recientes) con «Ver más» nativo por ref.
    // «Explorar»: búsqueda, favoritos/biblioteca, tipos, plataformas, años y letras.
    // La pestaña vive en state.tab (el TabBar NO es un campo: docs #tab-bar);
    // Novedades y Top 40 comparten la MISMA memoria conCache del Inicio.
    // 1.1.0 «El sofá»: el héroe es un CARRUSEL (PageView) de hasta 4 destacados
    // que ROTAN SOLOS (autoPlayMs 5000, se pausa al enfocar: cómodo en TV con
    // control) y la pestaña Explorar lleva BADGE con el número de favoritos.
    const tab = String(estado.tab) === 'explorar' ? 'explorar' : 'ti';
    const nFavs = Object.keys(leerFavs()).length;
    const pestanas = { type: 'TabBar', key: 'pestanas', value: tab, onChanged: 'cambiarTab', tabs: [
      { value: 'ti', label: es ? 'Para ti' : 'For you', labelEn: 'For you' },
      { value: 'explorar', label: es ? 'Explorar' : 'Explore', labelEn: 'Explore',
        badge: nFavs > 0 ? { text: String(nFavs) } : undefined }
    ] };
    let cuerpoTab;
    if (tab === 'ti') {
      let nv = null;
      let top = null;
      try { nv = await browse('nuevo', '1'); } catch (e) { nv = null; }
      try { top = await browse('top40', '1'); } catch (e) { top = null; }
      const hijos = [];
      const destacados = ((nv && nv.items) || []).filter(function (x) { return x && x.poster; }).slice(0, 4);
      if (destacados.length) {
        // El carrusel de Kino: páginas que se asoman a los lados y pasan solas;
        // en TV, Izquierda/Derecha pasan de página (docs #page-view). Vertical
        // alrededor está permitido (prohibido solo en desplazamiento LATERAL).
        hijos.push({ type: 'PageView', key: 'heroes', viewportFraction: 0.92, autoPlayMs: 5000,
          children: destacados.map(function (x) {
            return { type: 'heroCard', key: 'heroe-' + x.id,
              title: String(x.title || '').slice(0, 80),
              text: String(x.artist || ''), textEn: String(x.artist || ''),
              image: x.poster,
              h: { compact: 220, expanded: 280 },
              buttons: [
                { type: 'ElevatedButton', labelText: es ? 'Reproducir' : 'Play', labelTextEn: 'Play',
                  onPressed: irAlAlbum(String(x.id), String(x.title || '')) }
              ] };
          }) });
      }
      if (nv && nv.items && nv.items.length) {
        hijos.push({ type: 'titleRail', title: es ? 'Novedades' : 'New releases', titleEn: 'New releases',
          items: nv.items.slice(0, 12), ref: 'l:nuevo' });
      }
      if (top && top.items && top.items.length) {
        hijos.push({ type: 'titleRail', title: 'Top 40',
          items: top.items.slice(0, 12), ref: 'l:top40' });
      }
      const rec = leerRecientes().slice(0, 12);
      if (rec.length) {
        hijos.push({ type: 'titleRail', title: es ? 'Recientes' : 'Recent', titleEn: 'Recent',
          items: rec.map(function (x) {
            const it = { id: x.slug, ref: 'a:' + x.slug, title: x.titulo, kind: 'music' };
            if (x.poster) it.poster = x.poster;
            return it;
          }) });
      }
      if (!hijos.length) {
        hijos.push({ type: 'emptyState',
          title: es ? 'KHInsider no respondió' : 'KHInsider did not respond',
          text: es ? 'Revisa la conexión y abre Explorar de nuevo.' : 'Check the connection and open Explore again.',
          icon: 'wifi' });
      }
      cuerpoTab = { type: 'SingleChildScrollView', key: 'cuerpoTi', children: hijos };
    } else {
      const f = leerFavs();
      const letras = [];
      for (let c = 0; c < 26; c++) {
        const L = String.fromCharCode(65 + c);
        letras.push(botonRef(L, 'letra:' + L.toLowerCase(), es));
      }
      // 1.2.0: el tema propio de la app se activa desde aquí. activeTheme
      // dice si el nuestro ya está puesto (docs themes.md #use-theme) y el
      // mismo botón alterna: a null vuelve al tema de Kino.
      const temaOn = String(ctx.activeTheme || '') === 'ost-nocturno';
      const bTema = { type: 'TextButton', key: 'b-tema', icon: 'magic',
        labelText: temaOn ? (es ? 'Tema OST Nocturno ✓' : 'OST Nocturne theme ✓') : (es ? 'Poner tema OST' : 'Apply OST theme'),
        labelTextEn: temaOn ? 'OST Nocturne theme ✓' : 'Apply OST theme',
        onPressed: { go: { useTheme: { theme: temaOn ? null : 'ost-nocturno' } } } };
      cuerpoTab = { type: 'SingleChildScrollView', key: 'cuerpoExplorar', children: [
        { type: 'TextField', key: 'q',
          labelText: es ? 'Buscar álbumes o canciones' : 'Search albums or songs',
          labelTextEn: 'Search albums or songs',
          onSubmitted: 'buscar' },
        filaDeBotones([
          { type: 'TextButton', key: 'b-favoritos', icon: 'heart',
            labelText: es ? ('Favoritos' + (Object.keys(f).length ? ' (' + Object.keys(f).length + ')' : '')) : ('Favorites' + (Object.keys(f).length ? ' (' + Object.keys(f).length + ')' : '')),
            labelTextEn: 'Favorites', onPressed: 'irFavoritos' },
          { type: 'TextButton', key: 'b-biblioteca', icon: 'schedule',
            labelText: es ? 'Biblioteca' : 'Library', labelTextEn: 'Library', onPressed: 'irBiblioteca' },
          bTema
        ]),
        seccion('Tipos', 'Types', TIPOS_EXPLORAR.map(function (t) { return botonRef(t.nombre, 'tipo:' + t.slug, es); })),
        seccion('Plataformas', 'Platforms', listaPlataformas().slice(0, 11).map(function (p) {
          return botonRef(p.nombre, 'plat:' + p.slug, es);
        }).concat([{ type: 'TextButton', key: 'b-todas-plataformas', labelText: es ? 'Todas las plataformas' : 'All platforms', labelTextEn: 'All platforms', onPressed: 'verPlataformas' }])),
        seccion('Años', 'Years', [2026, 2025, 2024, 2023, 2022, 2021].map(function (a) {
          return botonRef(String(a), 'anio:' + a, es);
        }).concat([{ type: 'TextButton', key: 'b-mas-anios', labelText: es ? 'Todos los años' : 'All years', labelTextEn: 'All years', onPressed: 'verAnios' }])),
        seccion('Letras', 'Letters', letras)
      ] };
    }
    cuerpo = { type: 'Column', children: [pestanas, cuerpoTab] };
  }

  const pantalla = { type: 'Scaffold', appBar: barra, body: cuerpo };
  // El botón flotante «Buscar música» (solo en la pantalla principal).
  if (ruta === 'main') {
    pantalla.floatingActionButton = { type: 'FloatingActionButton', icon: 'search',
      labelText: es ? 'Buscar música' : 'Search music', onPressed: 'irBuscar' };
  }
  return pantalla;
}

export async function screenEvent(ev) {
  const es = String(ev.lang || '').toLowerCase().slice(0, 2) === 'es';
  const nombre = ev.name;

  if (nombre === 'back') return { route: { pop: true } };
  if (nombre === 'sjTgVerificar') {
    const rTg = await sjTgVerificar();
    return rTg.ok ? { go: { screen: {} } } : { state: { sjTgRazon: rTg.razon } };
  }
  if (!sjTgOk()) return { state: { sjTgRazon: (ev.state || {}).sjTgRazon || 'candado' } };

  // Pestañas (TabBar): su valor NO es un campo, llega en ev.value (docs #tab-bar).
  if (nombre === 'cambiarTab') return { state: { tab: String(ev.value) === 'explorar' ? 'explorar' : 'ti' } };
  // Botón flotante «Buscar música»: cambia a la pestaña Explorar (con el buscador arriba).
  if (nombre === 'irBuscar') return { state: { tab: 'explorar' } };

  if (nombre === 'open') {
    // Plataformas del menú real del sitio, una vez cada 7 días (populares como respaldo).
    const guardadas = plataformasGuardadas();
    const viejas = !guardadas || (Date.now() - guardadas.t) > 7 * 24 * 60 * 60 * 1000;
    if (viejas) {
      try {
        const lista = parseConsolas(await traer('/console-list'));
        if (lista.length) {
          try { kino.storage.set('so:' + VERSION + ':consolas', JSON.stringify({ t: Date.now(), lista: lista })); } catch (e2) { /* sin sitio */ }
        }
      } catch (e) { /* sin red ahora: quedan las populares */ }
    }
    return null;
  }

  if (nombre === 'buscar') {
    const q = String(ev.value !== undefined && ev.value !== null ? ev.value : ((ev.state && ev.state.inputs && ev.state.inputs.q) || '')).trim();
    if (q.length < 2) return { toast: es ? 'Escribe al menos 2 letras' : 'Type at least 2 letters' };
    let items = [];
    try { items = await search(q); } catch (e) {
      return { toast: es ? 'La búsqueda no respondió: ' + (e && e.message ? e.message : '?') : 'Search did not respond: ' + (e && e.message ? e.message : '?') };
    }
    return {
      state: { inputs: { q: '' }, resultados: { ref: null, titulo: '«' + q + '»', items: items, next: null } },
      route: { push: 'resultados' }
    };
  }

  if (nombre === 'explorar') {
    let ref = String(ev.arg || '');
    let titulo = '';
    try { const d = JSON.parse(ref); if (d && d.ref) { ref = String(d.ref); titulo = String(d.titulo || ''); } } catch (e) { /* arg plano */ }
    if (!ref) return null;
    if (!titulo) titulo = tituloAmable(ref);
    let r;
    try {
      r = await browse(ref, '1');
    } catch (e) {
      // Enlace que el sitio no conoce: aviso honesto CON el código exacto (ej. «KHInsider respondió 404»).
      return { toast: es ? 'Esa sección no respondió: ' + (e && e.message ? e.message : '?') + '. Corre «Sondear KHInsider».' : 'That section did not respond: ' + (e && e.message ? e.message : '?') + '. Run the sonde in settings.' };
    }
    return {
      state: { resultados: { ref: ref, titulo: titulo, items: r.items, next: r.next || null } },
      route: { push: 'resultados' }
    };
  }

  // Agregar a favoritos buscando por nombre: el primer resultado gana.
  if (nombre === 'agregarFavPorBusqueda') {
    const q = String(ev.value !== undefined && ev.value !== null ? ev.value : ((ev.state && ev.state.inputs && ev.state.inputs.favq) || '')).trim();
    if (q.length < 2) return { toast: es ? 'Escribe al menos 2 letras' : 'Type at least 2 letters' };
    let items = [];
    try { items = await search(q); } catch (e) {
      return { toast: es ? 'La búsqueda no respondió: ' + (e && e.message ? e.message : '?') : 'Search did not respond: ' + (e && e.message ? e.message : '?') };
    }
    if (!items.length) return { toast: es ? 'No encontré ese álbum' : 'Album not found', toastEn: 'Album not found' };
    const primero = items[0];
    const f = leerFavs();
    if (f[primero.id]) return { state: { t: Date.now() }, toast: (es ? 'Ya está en favoritos: ' : 'Already in favorites: ') + primero.title, toastEn: 'Already in favorites: ' + primero.title };
    f[primero.id] = { titulo: String(primero.title || primero.id), poster: String(primero.poster || ''), at: Date.now() };
    guardarFavs(f);
    return { state: { t: Date.now() }, toast: (es ? 'Agregado a favoritos ♥: ' : 'Added to favorites ♥: ') + primero.title, toastEn: 'Added to favorites ♥: ' + primero.title };
  }

  if (nombre === 'mas') {
    const res = ev.state && ev.state.resultados;
    if (!res || !res.ref || !res.next) return null;
    const r = await browse(res.ref, res.next);
    const vistos = {};
    const items = [];
    for (let i = 0; i < (res.items || []).length; i++) { vistos[res.items[i].id] = true; items.push(res.items[i]); }
    for (let i = 0; i < (r.items || []).length; i++) {
      if (!vistos[r.items[i].id]) { vistos[r.items[i].id] = true; items.push(r.items[i]); }
    }
    return { state: { resultados: { ref: res.ref, titulo: res.titulo, items: items, next: r.next || null } } };
  }

  if (nombre === 'verPlataformas') return { route: { push: 'plataformas' } };
  if (nombre === 'verAnios') return { route: { push: 'anios' } };
  if (nombre === 'irFavoritos') return { route: { push: 'favoritos' } };
  if (nombre === 'irBiblioteca') return { route: { push: 'biblioteca' } };

  // Abrir un álbum desde Explorar (y dejarlo en la biblioteca).
  if (nombre === 'verItem') {
    let d = null;
    try { d = JSON.parse(String(ev.arg || '')); } catch (e) { d = null; }
    if (!d || !d.slug) return null;
    registrarReciente(d);
    return irAlAlbum(String(d.slug), String(d.titulo || d.slug));
  }

  // ♥: pulsación larga en una fila de Biblioteca o Favoritos.
  if (nombre === 'favToggle') {
    let d = null;
    try { d = JSON.parse(String(ev.arg || '')); } catch (e) { d = null; }
    if (!d || !d.slug) return null;
    const puso = alternarFav(d);
    return {
      state: { t: Date.now() },
      toast: puso
        ? (es ? 'Agregado a favoritos ♥' : 'Added to favorites ♥')
        : (es ? 'Quitado de favoritos' : 'Removed from favorites'),
      toastEn: puso ? 'Added to favorites ♥' : 'Removed from favorites'
    };
  }

  return null;
}

/* ---------- Ajustes ---------- */

export async function settingsStatus() {
  try {
    await traer('/');
    return { status: 'KHInsider accesible ✓' };
  } catch (e) {
    return { status: 'Sin conexión con KHInsider' };
  }
}

// Pide una pista y confiesa qué trajo: status, tipo y primeros bytes (audio = ID3/FF, página = <!DOCTYPE).
async function olerMp3(url, etiqueta) {
  try {
    const r = await kino.fetch(url);
    let ct = '';
    try {
      const h = r.headers;
      ct = h ? (typeof h.get === 'function' ? (h.get('content-type') || '') : (h['content-type'] || '')) : '';
    } catch (e2) { ct = ''; }
    // 0.3.2: sin muestra de bytes — el sondeo debe caber completo en pantalla.
    return etiqueta + ': ' + r.status + ' ' + (ct || 'sin-tipo');
  } catch (e) {
    return etiqueta + ': FALLO ' + String(e && e.message ? e.message : '?').slice(0, 40);
  }
}

export async function action(key) {
  if (key !== 'sonda') return null;
  const lineas = [];
  // Las listas ya están probadas: una línea corta y al grano.
  let ok = 0;
  for (let i = 0; i < LISTAS.length; i++) {
    try {
      parseListado(await traer(LISTAS[i].ruta));
      ok++;
    } catch (e) { /* cuenta nada */ }
  }
  lineas.push('listas: ' + ok + '/' + LISTAS.length);
  // La portada mediana (/thumbs/): ¿existe y qué entrega el CDN?
  try {
    const lista = parseListado(await traer(LISTAS[0].ruta));
    const conFoto = lista.filter(function (x) { return x.poster; });
    if (conFoto.length) {
      const r = await kino.fetch(conFoto[0].poster);
      let ct = '';
      try {
        const h = r.headers;
        ct = h ? (typeof h.get === 'function' ? (h.get('content-type') || '') : (h['content-type'] || '')) : '';
      } catch (e2) { ct = ''; }
      let peso = 0;
      try { peso = String(await r.text()).length; } catch (e3) { peso = 0; }
      lineas.push('portada: ' + r.status + ' ' + (ct || 'sin-tipo') + ' ' + Math.round(peso / 1024) + 'KB');
    } else {
      lineas.push('portada: ninguna fila trajo imagen');
    }
  } catch (e) {
    lineas.push('portada: FALLO ' + (e && e.message ? e.message.slice(0, 40) : '?'));
  }
  try {
    const album = await conCache('sonda-album', async function () {
      return parseAlbum(await traer('/game-soundtracks/album/clannad-video-game-original-soundtrack'), 'x');
    });
    lineas.push('álbum prueba: ' + album.pistas.length + ' pistas');
    // La cadena completa del mp3: ¿qué es el enlace, qué entrega la página, qué hay en el CDN?
    const primera = album.pistas[0];
    if (primera) {
      lineas.push(await olerMp3(primera.url, 'pista1'));
      if (!esCdn(primera.url)) {
        try {
          const directa = await conCache('cancion:' + primera.url, async function () {
            return urlDirectaDePagina(primera.url);
          });
          lineas.push(directa ? await olerMp3(directa, 'pista1-cdn') : 'pista1-cdn: la página no entregó URL directa');
        } catch (e) {
          lineas.push('pista1-cdn: FALLO ' + String(e && e.message ? e.message : '?').slice(0, 40));
        }
      }
      if (primera.urlSonglist) lineas.push(await olerMp3(primera.urlSonglist, 'songlist'));
    }
  } catch (e) {
    lineas.push('álbum de prueba: FALLO ' + (e && e.message ? e.message.slice(0, 40) : '?'));
  }
  // Diagnóstico del script del reproductor en la página del álbum.
  try {
    const crudo = await conCache('sonda-crudo', async function () {
      return traer('/game-soundtracks/album/clannad-video-game-original-soundtrack');
    });
    const iTracks = crudo.search(/\btracks\b/);
    lineas.push('script: tracks=' + (iTracks >= 0 ? 'sí' : 'no')
      + ' packer=' + (crudo.indexOf('p,a,c,k,e') >= 0 ? 'sí' : 'no')
      + ' mediaPath=' + (/\bmediaPath\b/.test(crudo) ? 'sí' : 'no'));
  } catch (e) {
    lineas.push('script: FALLO ' + (e && e.message ? e.message.slice(0, 40) : '?'));
  }
  // 0.3.3: las URLs ya están verdadas (browse/ para letras, /game-soundtracks/ para tipos).
  // El sondeo ahora verifica que las páginas NUEVAS se PARSEEN, no solo que respondan.
  try {
    const la = parseListado(await traer('/game-soundtracks/browse/A'));
    lineas.push('letraA: ' + la.length + ' álbumes');
  } catch (e) {
    lineas.push('letraA: FALLO ' + String(e && e.message ? e.message : '?').slice(0, 30));
  }
  try {
    const to = parseListado(await traer('/game-soundtracks/ost'));
    lineas.push('tipoOst: ' + to.length + ' álbumes');
  } catch (e) {
    lineas.push('tipoOst: FALLO ' + String(e && e.message ? e.message : '?').slice(0, 30));
  }
  try {
    const tg = parseListado(await traer('/game-soundtracks/gamerips'));
    lineas.push('tipoGamerips: ' + tg.length + ' álbumes');
  } catch (e) {
    lineas.push('tipoGamerips: FALLO ' + String(e && e.message ? e.message : '?').slice(0, 30));
  }
  return { message: lineas.join(' | ') };
}


// ============================================================
// Letras (apiVersion 19, docs/contract.md #lyrics): LRCLIB.
// Kino muestra el botón «Letra» en el reproductor de música y
// llama lyrics(query) EN SEGUNDO PLANO (10 s, nunca «No responde»)
// solo cuando la persona activó la letra para esa canción.
// Nunca se envía la dirección del audio: solo título/artista/álbum.
// Devolver null = «nada para esta canción» (un fallo nunca se guarda).
var LRC_BASE = 'https://lrclib.net';

function lrcNormaliza(s) {
  return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

// "[mm:ss.xx] texto" (y variantes .x / .xxx, y dobles marcas por línea).
function lrcLineas(lrc) {
  const lineas = [];
  const filas = String(lrc || '').split('\n');
  for (let i = 0; i < filas.length && lineas.length < 800; i++) {
    const marcas = filas[i].match(/\[(\d+):(\d+)(?:[.:](\d{1,3}))?\]/g);
    if (!marcas) continue;
    const texto = filas[i].replace(/\[(\d+):(\d+)(?:[.:](\d{1,3}))?\]/g, '').trim();
    if (!texto) continue;
    for (let j = 0; j < marcas.length; j++) {
      const t = marcas[j].match(/\[(\d+):(\d+)(?:[.:](\d{1,3}))?\]/);
      const frac = t[3] ? Number(t[3]) : 0;
      const msFrac = !t[3] ? 0 : (t[3].length === 3 ? frac : (t[3].length === 2 ? frac * 10 : frac * 100));
      lineas.push({ ms: Number(t[1]) * 60000 + Number(t[2]) * 1000 + msFrac, text: texto });
    }
  }
  return lineas;
}

export async function lyrics(query) {
  if (!await sjTgVivo()) throw sjTgPorton();
  try {
    const q = query && typeof query === 'object' ? query : {};
    const titulo = String(q.title || '').trim();
    if (titulo.length < 2) return null;
    const artista = String(q.artist || '').trim();
    const ruta = '/api/search?track_name=' + encodeURIComponent(titulo)
      + (artista ? '&artist_name=' + encodeURIComponent(artista) : '');
    const r = await kino.fetch(LRC_BASE + ruta, { timeoutMs: 8000 });
    if (!r.ok) return null;
    let lista = [];
    try { lista = JSON.parse(await r.text()) || []; } catch (e2) { return null; }
    if (!lista.length) return null;
    // La mejor candidata: título exacto > parecido, artista igual, duración a menos de 3 s.
    const dur = q.durationMs ? Number(q.durationMs) / 1000 : 0;
    let mejor = null;
    let mejorP = -1;
    for (let i = 0; i < lista.length; i++) {
      const e = lista[i];
      let p = 0;
      const tn = lrcNormaliza(e.trackName);
      if (tn === lrcNormaliza(titulo)) p += 4;
      else if (tn.indexOf(lrcNormaliza(titulo)) >= 0 || lrcNormaliza(titulo).indexOf(tn) >= 0) p += 2;
      if (artista && lrcNormaliza(e.artistName) === lrcNormaliza(artista)) p += 2;
      if (dur && e.duration) {
        const d = Math.abs(Number(e.duration) - dur);
        if (d < 3) p += 3; else if (d < 10) p += 1;
      }
      if (p > mejorP) { mejorP = p; mejor = e; }
    }
    if (!mejor) return null;
    const res = { label: 'LRCLIB' };
    if (mejor.duration) res.matchDurationMs = Math.round(Number(mejor.duration) * 1000);
    if (mejor.instrumental) { res.instrumental = true; return res; }
    const sinc = lrcLineas(mejor.syncedLyrics);
    if (sinc.length) res.synced = sinc;
    const plano = String(mejor.plainLyrics || '');
    if (plano) res.plain = plano;
    if (!res.synced && !res.plain) return null;
    return res;
  } catch (e) {
    return null;
  }
}


// ============================================================
// El panel del reproductor (apiVersion 9, docs/player-panel.md):
// la cola visible estilo YouTube Music. Kino pone el botón «Cola»
// junto al de subtítulos mientras suena una pista nuestra. El
// elemento "episodes" dibuja la lista de pistas del álbum con la
// actual resaltada; tocar una la reproduce. Sin capacidad nueva.
function mmss(ms) {
  const s = Math.max(0, Math.round((ms || 0) / 1000));
  return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
}

// El slug del álbum desde el ref de pista. DOS formatos (0.8.0, la causa
// del «no veo nada de cola»): la página khinsider usa /album/SLUG/, pero
// desde 0.1.5 los refs de pista llevan la URL DIRECTA del CDN, que NO la
// tiene: vgmtreasurechest.com/soundtracks/SLUG/... (y vgmsite igual).
function albumDeRef(ref) {
  const s = String(ref || '');
  let m = /\/album\/([^/]+)\//.exec(s);
  if (m) return 'a:' + m[1];
  m = /\/soundtracks\/([^/]+)\//.exec(s);
  if (m) return 'a:' + m[1];
  return null;
}

// 0.8.0 «La elegancia»: el panel ya no se queda mudo si el índice
// no coincide (la causa del «no veo nada de cola»: si i<0 la lista
// de episodios NO se mostraba). Ahora la cola se muestra SIEMPRE
// que haya pistas, con portada arriba (elemento image), estado
// «Pista N de M · título · tiempo» (y ⏸ si está en pausa) y el
// botón «Auto»: reproducción automática de la siguiente pista
// (player.autoNext, docs #autonext) — la cola que se avanza sola,
// estilo YouTube Music. Sin capacidad nueva ni hosts nuevos.
export async function panel(context) {
  if (!await sjTgVivo()) throw sjTgPorton();
  const en = String((context && context.lang) || '').toLowerCase().indexOf('en') === 0;
  const elementos = [];
  let lineaPista = '';
  let pistaActual = '';
  let portada = null;
  const refAlbum = albumDeRef(context && context.ref);
  if (refAlbum) {
    try {
      const serie = await episodes(refAlbum); // conCache: barato tras la primera
      const eps = serie.episodes || [];
      if (eps.length) {
        let i = eps.findIndex(function (e) { return e.ref === context.ref; });
        if (i < 0) {
          // Plan B: emparejar por título (el ref llegó distinto).
          const t = String((context && context.episodeTitle) || '').toLowerCase();
          if (t) i = eps.findIndex(function (e) { return String(e.title || '').toLowerCase() === t; });
        }
        if (i >= 0) {
          pistaActual = String(eps[i].title || '');
          lineaPista = (en ? 'Track ' : 'Pista ') + (i + 1) + ' ' + (en ? 'of ' : 'de ') + eps.length;
        } else {
          lineaPista = (en ? 'Playing' : 'Sonando') + ' · ' + eps.length + (en ? ' tracks' : ' pistas');
        }
        if (eps[0] && eps[0].still && String(eps[0].still).indexOf('https://') === 0) {
          portada = eps[0].still; // elemento image: si falla, no ocupa lugar ni rompe
        }
        elementos.push({ type: 'episodes', ref: refAlbum }); // LA COLA, siempre
      }
    } catch (e) { /* sin lista el panel sigue honesto */ }
  }
  const pausado = !!(context && context.paused);
  if (!lineaPista) lineaPista = en ? 'Playing' : 'Sonando';
  const tiempos = context && context.durationMs
    ? ' · ' + mmss(context.positionMs) + ' / ' + mmss(context.durationMs) : '';
  // 1.2.0: la cola VIVA de Kino (kino.player.queue, de la 32): cuántas
  // vienen para el estado y los botones de Mezclar/Vaciar. Feature-detect
  // + try/catch: en un Kino sin cola (o con la capacidad apagada) el panel
  // queda exactamente como siempre.
  let cola = null;
  try {
    if (kino.player && kino.player.queue && typeof kino.player.queue.list === 'function') {
      cola = await kino.player.queue.list();
    }
  } catch (e) { cola = null; }
  let lineaCola = '';
  if (cola) {
    const n = cola.upcomingTotal || 0;
    const h = cola.historyTotal || 0;
    lineaCola = ' · ' + (en ? 'next: ' + n + ' · played: ' + h : '⏭ ' + n + (en ? '' : ' próximas') + ' · ' + h + (en ? '' : ' sonadas'));
  }
  elementos.unshift({
    type: 'status',
    text: ((pausado ? '⏸ ' : '▶ ') + (lineaPista + (pistaActual ? ' · ' + pistaActual : '') + tiempos + lineaCola)).slice(0, 200)
  });
  if (portada) {
    elementos.unshift({ type: 'image', url: portada, aspect: '1:1', alt: pistaActual || 'SusejingOst' });
  }
  // Auto (reproducción automática de la siguiente): el estado real
  // viene de context.player.autoNext (Kino lo guarda por plugin).
  const autoOn = !!(context && context.player && context.player.autoNext && context.player.autoNext.enabled);
  elementos.push({ type: 'row', gap: 'small', children: [
    { type: 'button', key: 'atras10', label: '−10 s' },
    { type: 'button', key: 'adelante10', label: '+10 s' },
    { type: 'button', key: 'auto', label: autoOn ? (en ? 'Auto: on ✓' : 'Auto: encendido ✓') : (en ? 'Auto: next ▶' : 'Auto: siguiente ▶') }
  ] });
  // 1.2.0: edición de la cola. «Mezclar» baraja las próximas; «Vaciar»
  // deja solo la que suena (con confirmación de Kino). Solo con cola viva.
  if (cola && (cola.upcomingTotal || 0) > 0) {
    const mezclar = { type: 'button', key: 'mezclar', label: '🔀 ' + (en ? 'Shuffle' : 'Mezclar') };
    if ((cola.upcomingTotal || 0) < 2) { mezclar.enabled = false; } // una sola: nada que barajar
    elementos.push({ type: 'row', gap: 'small', children: [
      mezclar,
      { type: 'button', key: 'vaciar', label: en ? 'Clear upcoming' : 'Vaciar próximas',
        confirm: en ? 'Remove everything after the track playing?' : '¿Quitar todo lo que viene después de la pista que suena?' }
    ] });
  }
  return {
    title: String((context && (context.episodeTitle || context.title)) || 'SusejingOst').slice(0, 60),
    refreshMs: 5000,
    elements: elementos
  };
}

export async function panelAction(event, context) {
  if (!await sjTgVivo()) throw sjTgPorton();
  if (event.key === 'atras10') return { player: { seekToMs: Math.max(0, (context.positionMs || 0) - 10000) } };
  if (event.key === 'adelante10') return { player: { seekToMs: Math.max(0, Math.min(context.durationMs || 0, (context.positionMs || 0) + 10000)) } };
  // 1.2.0: las escrituras de la cola valen solo dentro de panelAction (un
  // toque de la persona) — exactamente lo que exige el contrato de la 32.
  if (event.key === 'mezclar' || event.key === 'vaciar') {
    const en = String((context && context.lang) || '').toLowerCase().indexOf('en') === 0;
    try {
      if (event.key === 'vaciar') {
        const st = await kino.player.queue.clear();
        const n = st && st.upcomingTotal !== undefined ? st.upcomingTotal : 0;
        return { message: en ? 'Upcoming cleared' : 'Se vaciaron las próximas' + (n ? ' (' + n + ')' : '') };
      }
      // Mezclar: barajar las próximas. Algoritmo seguro con move(): se fija
      // el ORDEN final (Fisher-Yates sobre los queueId) y luego cada pista
      // se mueve A SU índice en orden ascendente: el i-ésimo move no toca
      // lo que ya quedó en 0..i-1. Tope de 30: ni castiga ni se pasa del
      // plazo de la llamada.
      let st = await kino.player.queue.list();
      const proximas = (st.upcoming || []).slice(0, 30);
      if (proximas.length < 2) {
        return { message: en ? 'Nothing to shuffle' : 'No hay nada que mezclar' };
      }
      const orden = proximas.map(function (u) { return u.queueId; });
      for (let i = orden.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = orden[i]; orden[i] = orden[j]; orden[j] = tmp;
      }
      for (let i = 0; i < orden.length; i++) {
        st = await kino.player.queue.move(orden[i], i);
      }
      return { message: en ? 'Queue shuffled (' + orden.length + ')' : 'Cola mezclada (' + orden.length + ')' };
    } catch (e) {
      const code = e && e.code ? e.code : '';
      if (code === 'not_allowed') return { message: en ? 'The queue is switched off in Settings' : 'La cola está apagada en Ajustes' };
      if (code === 'not_playing') return { message: en ? 'Nothing of this plugin is playing' : 'No está sonando nada de este plugin' };
      return { message: (en ? 'The queue did not budge' : 'La cola no se movió') + (code ? ' (' + code + ')' : '') };
    }
  }
  if (event.key === 'auto') {
    const on = !!(context && context.player && context.player.autoNext && context.player.autoNext.enabled);
    const en = String((context && context.lang) || '').toLowerCase().indexOf('en') === 0;
    if (on) {
      return { player: { autoNext: { enabled: false } }, message: en ? 'Autoplay off' : 'Reproducción automática apagada' };
    }
    return { player: { autoNext: { enabled: true, countdownS: 5 } }, message: en ? 'Autoplay on: next track in 5 s' : 'Reproducción automática: siguiente pista en 5 s' };
  }
  return null;
}

export { VERSION };

/* ---------- 1.2.0: la radio sin fin (upNext) y el widget del Home ---------- */

// Elige el PRÓXIMO álbum para la radio: primero uno distinto de los que la
// persona ya escuchó (Biblioteca), luego uno de sus favoritos y, si no hay
// nada propio, una novedad del sitio. Devuelve {slug, titulo} o null.
// El orden dentro de cada fuente es aleatorio (para no sonar siempre igual).
function elegirSiguiente(actual, rec, fav) {
  const vistos = {};
  if (actual) vistos[actual] = 1;
  const propios = [];
  for (let i = 0; i < (rec || []).length; i++) {
    const x = rec[i];
    if (x && x.slug && !vistos[x.slug]) { propios.push({ slug: x.slug, titulo: x.titulo }); vistos[x.slug] = 1; }
  }
  const clavesFav = Object.keys(fav || {});
  for (let i = 0; i < clavesFav.length; i++) {
    const s = clavesFav[i];
    if (!vistos[s]) { propios.push({ slug: s, titulo: fav[s].titulo }); vistos[s] = 1; }
  }
  if (propios.length) return propios[Math.floor(Math.random() * propios.length)];
  return null;
}

// upNext (apiVersion 32, ya concedida por enhancements["32"]): Kino lo llama
// cuando suena la ÚLTIMA pista y no queda nada próximo, y agrega al final lo
// que devolvamos. Le servimos un álbum entero (15 pistas por tandita) de los
// recientes/favoritos; si no hay propios, una novedad. Un álbum vacío o una
// red caída devuelven vacío y Kino deja de preguntar tras 3 tandas (honesto:
// sin red no hay radio). timeoutsMs.upNext: 20 s, sobrado con el conCache.
export async function upNext(ctx) {
  if (!await sjTgVivo()) return { tracks: [] };
  const actual = albumDeRef(ctx && ctx.current && ctx.current.ref);
  let elegido = null;
  try {
    elegido = elegirSiguiente(actual ? actual.slice(2) : null, leerRecientes(), leerFavs());
  } catch (e) { elegido = null; }
  if (!elegido) {
    // Nada propio: una novedad del sitio (la MISMA memoria del Inicio).
    try {
      const nv = await browse('nuevo', '1');
      const items = (nv && nv.items) || [];
      const sinActual = items.filter(function (x) { return actual ? ('a:' + x.id) !== actual : true; });
      const fuente = sinActual.length ? sinActual : items;
      if (fuente.length) {
        const x = fuente[Math.floor(Math.random() * Math.min(fuente.length, 12))];
        elegido = { slug: x.id, titulo: x.title };
      }
    } catch (e) { elegido = null; }
  }
  if (!elegido) return { tracks: [] };
  try {
    const serie = await episodes('a:' + elegido.slug);
    const eps = (serie && serie.episodes) || [];
    if (!eps.length) return { tracks: [] };
    const pistas = eps.slice(0, 15).map(function (e) {
      const t = { ref: e.ref, title: e.title };
      if (serie.title) t.artist = serie.title; // el álbum como artista: así sale en la cola
      if (e.still) t.still = e.still;
      return t;
    });
    return { tracks: pistas };
  } catch (e) {
    return { tracks: [] }; // sin red: Kino deja de preguntar (3 tandas), sin marcar «No responde»
  }
}

// widget (enhancements["35"], Kino 0.9.94+): las 6 OST recién agregadas para
// el widget genérico de la pantalla de inicio de Android. Kino lo llama como
// un job en segundo plano (20 s): conCache lo hace barato tras la primera.
// Un toque abre el álbum aquí mismo; las portadas viven en un host ya
// declarado. Título ≤ 40, ítems ≤ 6, subtítulo ≤ 60 (contrato kinoHomeWidget).
export async function widget() {
  if (!await sjTgVivo()) return { title: SJTG_NOMBRE, items: [] };
  const nv = await browse('nuevo', '1');
  const items = ((nv && nv.items) || []).filter(function (x) { return x && x.title; }).slice(0, 6);
  return {
    title: '🆕 OST recién agregadas',
    items: items.map(function (x) {
      const it = {
        title: String(x.title).slice(0, 60),
        ref: x.ref,
        kind: 'music',
        id: x.id
      };
      const sub = String(x.artist || '').slice(0, 60);
      if (sub) it.subtitle = sub;
      if (x.poster) it.image = x.poster;
      return it;
    })
  };
}
