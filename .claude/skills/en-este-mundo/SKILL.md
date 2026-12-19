---
name: en-este-mundo
description: Hace videos 3D verticales de "En este mundo…" con muñecos de bloques. Úsala cuando la persona pida un video, una historia de "En este mundo", "hazme un video" o "sorpréndeme". Solo pregunta de qué quiere el video y entrega el video terminado.
---

# Motor "En este mundo" — instrucciones para Claude

Esta carpeta es un motor 3D que hace videos verticales (1080×1920) de historias "En este mundo…" con muñecos estilo bloques, con voz, subtítulos, efectos de sonido y el HUS HUS HUS. La persona que te habla **no sabe programar**: háblale en español simple y corto, y entrégale el **video terminado**. No le pidas que grabe nada ni que escriba comandos.

## 0. Primera vez
Si no existe la carpeta `.herramientas`, corre `./instalar.sh` (tarda 5–10 min, no pide contraseña: instala todo dentro de esta carpeta). Cuando diga "LISTO", avísale.

## 1. Cuando pida un video
- Lo ÚNICO que preguntas es: **"¿De qué quieres tu video?"**. Si ya te dio la idea, no preguntes nada. Si dice "sorpréndeme", inventa tú la idea.
- Tú decides TODO lo demás y lo adaptas a la idea: el mundo, los personajes, la ropa, los objetos, la luz, las cámaras. Siempre tiene que verse WOW.
- **Elige el mundo según la historia** (y que cada video sea distinto al anterior):
  - ciudad → `calleGrande(A_, {...})` · pueblo con plaza, casas y mar → el mundo de siempre en (0,0)
  - bosque, playa, desierto, nieve → `escenario(A_, 'bosque'|'playa'|'desierto'|'nieve')` (ver §3)
  - cualquier otro lugar (luna, castillo, barco, escuela, dentro de algo) → lo construyes tú en tomas.js con las piezas (cajas, esferas, conos, `E_.inst`), lejos de los otros mundos (x ≥ 6000).
- Los colores de la ciudad, las tiendas y la gente de fondo ya cambian solos en cada video.

Hazlo todo de corrido, sin preguntar:
1. Crea `videos/<tema-sin-espacios>/` y escribe `guion.txt` (ver §2).
2. Escribe `ficha.json`: `{"claves":[palabras que salen en amarillo, en minúsculas y con tilde], "cola":.4, "procesos":4, "elenco":{"yo":{...protagonista...}}}`.
3. Voz: `./video.sh voz videos/<tema> --gratis` (voz de IA gratis, ya incluida). Otras voces gratis: `--gratis es-MX-DaliaNeural` (mujer), `es-CO-GonzaloNeural`, `es-AR-TomasNeural`, `es-PE-AlexNeural`. Si la persona PIDE usar su propia grabación o su ElevenLabs, guarda ese audio como `videos/<tema>/voz_raw.mp3` y corre `./video.sh voz videos/<tema>` sin `--gratis`. Nunca escribas claves de API en archivos.
4. Escribe `tomas.js` (ver §3). Copia la FORMA de `ejemplo/tomas.js`, nunca su historia.
5. Revisa: `./video.sh hacer videos/<tema> ver tomas2 8 145` → mira `videos/<tema>/hoja.jpg` (inicio y fin de cada toma). Corrige lo que se vea mal (cortado, tapado, vacío, personaje fuera de cuadro) y vuelve a mirar solo esas: `ver t:0,3 9 200`.
6. Video: `./video.sh hacer videos/<tema> render` → `videos/<tema>/final.mp4` (≈1 s de espera por segundo de video).
7. Miniatura: `./video.sh cerrar videos/<tema> 0.5 "LÍNEA 1" "LÍNEA 2"` → `miniatura.jpg`.
8. Dile dónde está el video y dale un título y una descripción para TikTok. Para la música, recomiéndale agregar un sonido de la biblioteca de TikTok al subirlo (así no hay problemas de derechos).

## 2. El guion (60–90 s)
- Empieza SIEMPRE con "En este mundo, todos ___" + "¡Menos a mí!" y justo después `{HUS}`.
- Estructura: broma que se entiende en 2 s → "menos a mí" → `{HUS}` → confesión graciosa → la REGLA del mundo en una frase, con algo que se VE → 3 ejemplos que suben de absurdo (con nombres propios y cifras exactas) → "pero noté algo raro" → la regla ataca al protagonista (`{HUS}`) → descubre al culpable (alguien que ya salió antes) → venganza corta que usa la misma regla → última frase de 3–6 palabras que repite el inicio + `{HUS}`.
- Frases de 3–12 palabras. Sin moraleja, sin lágrimas, sin explicar de más.
- Temas que funcionan: un defecto que la gente usa para burlarse de un amigo ("eres bien ___"). La regla tiene que verse sin sonido (algo que crece, un número sobre la cabeza, hielo, dinero que cae).
- Son muñecos y los ven menores: nada de sexo ni doble sentido. Evitar: morir, matar, sangre, suicidio, ilegal.
- `[etiquetas]` entre corchetes (excited, laughs, serious…) no se leen en voz alta; sirven si la persona usa ElevenLabs.
- Inventa historias propias: nunca copies el tema ni las frases de otros canales.

## 3. tomas.js
`const hacerTomas = A_ => { ...; return { tomas, siempre, sfx } }`
- `tomas = [['', f0], ['palabra', f], ...]`: cada toma empieza en la siguiente vez que la voz dice esa palabra (sin tildes; `'hus'` = el siguiente HUS). `f(u, dt)`: u va de 0 a 1 en la toma, dt = segundos desde que empezó. Una toma nueva cada 1,5–3 s.
- `siempre()` corre antes de cada cuadro: debe llamar `E_.esconde(); nivelesOff(); C_.luz();`.
- `sfx = [[nº de toma, 'fuuu'|'bum'|'golpe'|'pop'|'tic'|'tics', retraso en s, volumen]]`.
- Mundos listos: `const M_ = escenario(A_, 'bosque'|'playa'|'desierto'|'nieve', {camino: true|false})` → `M_.camino`, `M_.pon`, `M_.nubes()`, `M_.luz()` (en `siempre()`), `M_.cosa(geo, x, y, z, w, h, d, color)` para agregar un objeto gigante propio. Mismas coordenadas que la calle: x=0 centro, personaje cerca de z=0, la cámara mira a z negativa.
- Calle gigante: `const C_ = calleGrande(A_, {hueco, autos, tiendas:[12 nombres]})`, `const { camino, pon } = C_, X0 = C_.X;`. x=0 es el centro de la avenida, la cámara suele mirar hacia z negativa. `C_.nubes()`.
- Personajes: elenco `P`: yo (protagonista, se define en ficha.json → elenco.yo), panadera, taxista, abuela, alcalde, vec1, vec2, novio, novia. Nuevos: `E_.nuevo('nombre', opciones)`.
- Opciones de muñeco: `ropa, pant, zap, piel, pelo` (colores 0xRRGGBB), `peinado` (nino|corto|largo|chongo|rapado|calvo), `deco` (0 lisa, 1 raya, 2 sudadera, 3 chamarra, 4 dibujo), `corta, falda, gorra, chef, copa, gorro, lentes, lentesSol, corbata, overol, delantal, mochila, bigote, barba, rubor, pestanas, celular`.
- `pon(nombre, x, z, giro, pose, cara, {y, s})`. Poses: `{bL:[..], bR:[..], nx, nz, tx}` o las de la lista: quieto, susurra, oye, festeja, senala, susto, vuela, baja, hundido, carga, celular, foto, pizza, habla. Caras: `{boca: feliz|triste|neutra|abre|oh|llora, ojos:'arco', ceja, cejaY, mira:[x,y]}`.
- HUS: `pon('yo', 0, 2, 0, husPose(X.hus ?? .61), HUSCARA)` con la cámara cerca (ver ejemplo).
- Cámara: `camino(pos0, mira0, pos1, mira1, fov0, fov1)` · `tiembla(k)` · `X.flash = 0..1` destello · `X.texto = [texto, y, tamaño, color, escala]` letrero grande.
- Multitud: `GT.pon([{x, z, y, ry, v, p, s}])` (x absoluta: suma X0) · miles baratas: `const m = E_.masa(n); m.put(i, x, y, z, ry, 0, s); m.on(n)`.
- Utilería: `E_.oculta(grp(sc))` crea un grupo que se esconde solo en cada cuadro; `msh(geometría, PL(color), grupo, x, y, z)`; `E_.letrero(padre, texto, w, h, {tam, color})`; `nivel(A_, P.yo, 99)` número sobre la cabeza; `perroR(sc)` perro; `cuartoR`, `mansionR`, `celularCerca` piezas listas en motor/js/calle.js; `E_.lluevenB` billetes.
- Copias baratas: `E_.inst(geo, mat, n)` → `.put(i, x, y, z, rx, ry, rz, s)` y `.on(cuántos)`. Nunca más de n copias o el grupo entero desaparece.

## 4. Reglas que evitan videos feos
- El cuadro 0 ya es una vista GIGANTE del mundo con cientos de personajes y UNA cosa imposible del tamaño de un rascacielos. Nunca empezar en una cara.
- Cada video con un inicio distinto (otro escenario, otro movimiento de cámara, otra luz).
- El subtítulo tapa la franja del 62–72 % del alto: la cara y el objeto clave van arriba de eso.
- Dos personajes lado a lado necesitan la cámara a 7 m o más; un letrero de tienda entero, a 13 m o más.
- Nada flotando entre la cámara y la cara.
- El protagonista es lo único de otro color.
