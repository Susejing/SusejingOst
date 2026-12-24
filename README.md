# SusejingOst — la banda sonora de tus juegos en Kino

Un plugin para la app [Kino](https://github.com/kinotvapp) que trae los álbumes de
[downloads.khinsider.com](https://downloads.khinsider.com) (KHInsider): soundtracks de
galgames, JRPGs, gamerips y más. Portadas, búsqueda, el álbum completo como cola de
reproducción, letras y descargas para escuchar sin conexión. MP3 directo, sin cuentas.

## Qué hace

| Función | Cómo |
| --- | --- |
| `search` | Busca álbumes en KHInsider por cualquier título y devuelve fichas con portada. |
| `home` | Filas de álbumes del sitio para el Inicio de Kino, con «Ver más» al final de cada una. |
| `browse` | «Ver más» de una fila: misma consulta, página por página. |
| `episodes` | Las pistas de un álbum, en el orden del sitio, con número y duración. |
| `resolve` | La URL directa del CDN (`vgmtreasurechest.com` / `vgmsite.com`) que el reproductor del álbum trae escondida en su script: es la que de verdad suena, no el enlace del listado. |
| `download` | Declarativo, sin código: Kino ofrece los álbumes para escucharlos sin conexión (MP3, o FLAC si el álbum lo tiene y eliges esa calidad). |
| Pantalla «Explorar» | Búsqueda propia con campo de texto, navegación por plataforma (el menú real del sitio) y por año (1990 a hoy), con «cargar más». |
| Panel «Cola» | El álbum en reproducción como cola: saltar pista, −10 s, +10 s y reproducción automática de la siguiente. |
| Letras | Cuando Kino pide la letra de una pista, se busca en `lrclib.net`. |
| Radio sin fin | Con la cola vacía, Kino pregunta qué sigue y el plugin sirve otro álbum (tus recientes, tus favoritos o una novedad): la música no se acaba. |
| Cola editable | El panel «Cola» baraja lo que viene («Mezclar»), vacía las próximas y dice cuántas pistas quedan. |
| Widget del Home | El widget genérico de Kino para la pantalla de inicio de Android, con las 6 OST recién agregadas (Kino 0.9.94+). |
| Tema de la app | «OST Nocturno»: el cielo púrpura del arte, para toda la app. Se activa en Ajustes ▸ Apariencia o con el botón de Explorar, y se personaliza (acento, esquinas, tamaño del texto, fondo). |

## Ajustes

En Ajustes > Plugins > SusejingOst:

- **Estado**: el resumen de la memoria del plugin (qué tiene cacheado, desde qué versión).
- **Sondear KHInsider**: diagnóstico de la fuente: el menú de plataformas, un álbum de
  prueba, y olfatea la URL real de una pista (código HTTP, tipo de contenido y primeros
  bytes) para ver qué recibe Kino.
- **Calidad de audio**: MP3 (compatible con todo) o FLAC (sin pérdida, cuando el álbum lo trae).

## Hosts

El manifiesto declara `downloads.khinsider.com`, `vgmtreasurechest.com`,
`vgmsite.com` (con sus comodines) y `lrclib.net`: el plugin solo habla con esos.
Kino muestra la lista antes de instalar.

## Instálalo en Kino

En Kino abre Ajustes > Plugins > Añadir plugin y escribe la dirección de este repositorio:

```
Susejing/SusejingOst
```

Kino lee `kino-plugin.json` y `plugin.js` de la raíz, muestra los hosts y pide
aprobación antes de ejecutar nada. Desde la 1.1.3 el manifiesto declara su `icon.png`,
así que la tarjeta lleva el arte propio del plugin.

## Verificación de Telegram

SusejingOst usa la verificación oficial de Kino: para usarlo hay que estar verificado en el [grupo de Telegram de Kino](https://t.me/Kinoapptv). Al instalar o actualizar, Kino te invita a unirte y vincular tu cuenta de Telegram (una sola vez por aparato); la primera vez que abras SusejingOst verás un candado con un botón **«Verificar ahora»** y otro para unirte al grupo.

- La verificación vale ~24 horas y Kino la re-chequea sola con su bóveda: si sales del grupo de Telegram, SusejingOst vuelve a cerrarse en máximo un día. También se repite si reinstalas o apagas «Dejar que sepa mi usuario de Telegram» en Ajustes.
- Kino le da al plugin un identificador estable de tu Telegram (un pseudónimo), nunca tu nombre ni tu número.


## Historia corta

- **1.1.3** — El icono que faltaba: el manifiesto declara `icon.png` (el arte nuevo,
  512×512) y el repositorio queda limpio del material del ejemplo que le sirvió de base.
- **1.2.0** — La noche es joven: tema «OST Nocturno» para toda la app (con botón en
  Explorar), radio sin fin cuando el álbum se acaba, cola editable en el panel
  (mezclar/vaciar) y widget del Home con las novedades.
- **1.1.2** — El plugin no cargaba: la línea 1 había perdido el `/*` de su cabecera.
- **1.1.0 / 1.1.1** — Cola «panel», pantalla «Explorar», letras y descargas.
- **0.1.x / 0.2.0** — Los primeros pasos: ids válidos, la URL verdadera del CDN,
  el extractor del reproductor del sitio.

## Licencia

El código de este repositorio está bajo la [Apache License 2.0](LICENSE).
Copyright 2026 Susejing. SusejingOst salió del plugin de ejemplo de
[kinotvapp](https://github.com/kinotvapp) para Kino; el audio que reproduce pertenece
a KHInsider y a quien subió cada álbum: escúchalo, no lo redistribuyas.
