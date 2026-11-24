# CHECKLIST-ALEJANDRO — Reddit's Game of the Day

- **Cierre:** 8-dic-2026, 18:00 PST (9-dic-2026, 03:00 CET)
- **Proyecto:** `app/` (Devvit Web + React + Hono + Redis)
- **Estado:** 85 % — juego completo, 20 tests, tipos, lint y build OK. Faltan cuenta, deploy, demo, vídeo y Devpost.

## Hecho

- [x] App Devvit Web sobre la plantilla oficial `devvit-template-react`.
- [x] Lógica pura (`src/shared/game.ts`): secreto diario determinista, scoring exacto/parcial, puntuación, rachas y texto de compartir.
- [x] 20 tests: lógica, estado con `MemoryStore`, estado corrupto, rate limiting y claves independientes (`npm run test:unit`), 20/20.
- [x] Servidor Hono con `/api/init`, `/api/guess`, `/api/leaderboard` y `/api/share`.
- [x] Redis: estado por jugador/día, rachas y leaderboard diario con TTL.
- [x] Rate limiting por usuario/minuto y `GameStore` inyectable para tests.
- [x] Comentario de resultado vía Reddit API (`submitComment`, `runAs: 'APP'`).
- [x] UI React + Tailwind: splash, juego expandido, paleta, teclado, leaderboard y checklist.
- [x] Segundo modo **Bongard Vault**: 366 problemas y tres variantes: Classic, Complete y Position; grupos equilibrados para evitar ambigüedad.
- [x] Tests de Bongard: 366, determinismo, regla, grupos, test único, huecos, opciones y explicación dinámica.
- [x] Accesibilidad básica: región de intentos y resultado con `aria-live`.
- [x] `npx tsc --build` limpio y `npm run build` OK (`dist/client` + `dist/server`).
- [x] `devvit.json` con permisos de Redis y Reddit, menú de moderador y trigger de instalación.
- [x] Auditoría de bundle: el secreto no aparece en el cliente.

## Bloqueantes (solo tú) — en este orden

### 1. Cuenta y app (15 min)
- [ ] Entra en <https://developers.reddit.com> con tu cuenta.
- [ ] Ejecuta `npm run login`.
- [ ] Crea la app `rune-vault` en <https://developers.reddit.com/new> o deja que el CLI la registre.
- [ ] Ejecuta `npm run deploy`.
- [ ] Instala: `npx devvit install <subreddit> rune-vault`.

### 2. Subreddit de demo (10 min)
- [ ] Crea un subreddit público nuevo para la demo.
- [ ] Comprueba que tiene **<200 miembros**.
- [ ] Si no puedes, instala `dr-admin-approve` y documenta el motivo.

### 3. Prueba real (20 min)
- [ ] Crea el post de la app en el subreddit.
- [ ] Abre el splash y entra al juego expandido.
- [ ] Prueba: acierto, fallo, 8 intentos, racha, leaderboard y comentario.
- [ ] Comprueba que el secreto solo aparece al terminar.

### 4. Vídeo <1 min (30 min)
- [ ] Sigue el guion de `SUBMISSION.md`.
- [ ] Graba en horizontal, 720p o 1080p.
- [ ] Muestra splash, una jugada, victoria y leaderboard.
- [ ] Súbelo a YouTube como “no listado” y guarda el enlace.

### 5. Devpost (20 min)
- [ ] Rellena título, descripción, repo, URL de la app y vídeo.
- [ ] Adjunta capturas del juego y del leaderboard.
- [ ] Revisa elegibilidad y reglas.
- [ ] Envía antes del **8-dic-2026 18:00 PST**.

## Notas

- El secreto nunca se envía al cliente hasta que la partida termina.
- El leaderboard es por instalación (subreddit), el ámbito correcto para un juego de comunidad.
- Los jugadores logged-out usan su LOID; pueden jugar, pero no aparecen en el leaderboard por username.
- No hace falta publicar la app: el hackathon permite dejarla privada durante el juicio.
