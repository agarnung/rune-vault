# CHECKLIST-ALEJANDRO — Reddit's Game of the Day

- **Cierre:** 8-dic-2026, 18:00 PST (9-dic-2026, 03:00 CET)
- **Proyecto:** `app/` (Devvit Web + React + Hono + Redis)
- **Estado:** 99 % — juego completo, 32 tests, tipos, lint y build OK. App desplegada e instalada en `r/RuneVaultDaily`; post de demo probado y vídeo subido. Falta Devpost.

## Hecho

- [x] App Devvit Web sobre la plantilla oficial `devvit-template-react`.
- [x] Lógica pura (`src/shared/game.ts`): secreto diario determinista, scoring exacto/parcial, puntuación, rachas y texto de compartir.
- [x] 32 tests: lógica, estado con `MemoryStore`, estado corrupto, rate limiting y claves independientes (`npm run test:unit`), 32/32.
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
- [x] Developer account creada y app `rune-vault` desplegada (v0.0.1).
- [x] Subreddit público creado y funcionando: <https://www.reddit.com/r/RuneVaultDaily/>.
- [x] App listing: <https://developers.reddit.com/apps/rune-vault>.

## Bloqueantes (solo tú) — en este orden

### 0. Developer account y comandos (10 min)
- [ ] Abre <https://developers.reddit.com/create-account?cli=true> y crea la developer account con tu usuario de Reddit.
- [ ] Vuelve a la terminal y elige **“I have finished setting up my developer account; check again”**.
- [ ] Verifica el CLI con `npx devvit whoami`.

```bash
cd /opt/proyectos_personales/concursos/programacion/[ENVIADO] 12-reddit-game-of-the-day/app
npm run test:unit
npm run test:types
npm run lint
npm run build
npm run login
npm run deploy
npx devvit install <subreddit> rune-vault
npm run dev   # opcional: playtest con recarga
```

- [ ] Si `rune-vault` ya existe, cambia `name` en `devvit.json` y repite `npm run deploy`.


### 1. Cuenta y app (15 min)
- [x] Developer account creada.
- [x] `npm run login` y `npm run deploy` completados.
- [x] App `rune-vault` registrada y visible en <https://developers.reddit.com/apps/rune-vault>.
- [x] Instalada en `r/RuneVaultDaily` (v0.0.1).

### 2. Subreddit de demo (10 min)
- [x] Subreddit público creado y funcionando: <https://www.reddit.com/r/RuneVaultDaily/>.
- [ ] Comprueba que es público y tiene **<200 miembros**; si no, hazlo público en Settings → Public.
- [ ] Si no puedes, instala `dr-admin-approve` y documenta el motivo.

### 3. Prueba real (20 min)
- [x] App instalada en `r/RuneVaultDaily` (v0.0.1).
- [x] Post de demo probado y funcionando: https://www.reddit.com/r/RuneVaultDaily/comments/1y9aikr/rune_vault_todays_puzzle/
- [x] Si no hay post, créalo con el menú de moderador **Create today's vault**.
- [x] Splash y juego expandido abiertos y funcionando.
- [x] Probado: acierto, fallo, 8 intentos, racha, leaderboard y comentario.
- [x] Comprobado que el secreto solo aparece al terminar.

### 4. Vídeo <1 min (30 min)
- [x] Demo real montada: `video-edit/rune-vault-demo.mp4` (0:44, 1920×1080, empieza por Bongard Vault, UI real con backend local simulado, voz sintética, subtítulos aparte) y versión 3:2 para la app listing en `app/assets/promo/featuring.mp4`.
- [x] Guion de `SUBMISSION.md` respetado.
- [ ] Re-grabar la demo tras `npm run login`/`deploy` con el backend real de Reddit (opcional; la actual ya muestra la UI real).
- [x] Subido a YouTube: https://youtu.be/FRp3jX_bKXA

### 5. Devpost y app listing (20 min)
- [ ] Rellena título, descripción, repo, URL de la app y vídeo.
- [ ] Adjunta las 8 imágenes 3:2 de `video-edit/media/` (portada, Bongard Classic/Complete/Position, Code Vault, resultado, share y cierre).
- [ ] En la app listing, pon **Display name**: `Rune Vault`; **Description**: `Two daily deduction games inside Reddit: Bongard Vault and Code Vault.`; **App category**: Games/Puzzle; **NSFW**: No.
- [ ] Sube **Promotional icon**: `app/assets/promo/icon-512.png`; **Tile image**: `app/assets/promo/tile-560x256.png`; **Featuring asset**: vídeo MP4 `app/assets/promo/featuring.mp4` (3:2, 1500×1000, 0:12.5); **Fallback asset**: `app/assets/promo/fallback-1500x1000.png`.
- [ ] **Featuring description** (máx. 35): `Two daily deduction games`; **Tile tagline** (máx. 20): `Daily deduction`.
- [ ] In-app catalog: opcional para el hackathon; la app puede quedarse privada.
- [ ] Revisa elegibilidad y reglas.
- [ ] Additional info: username `aga0600`; app page `https://developers.reddit.com/apps/rune-vault`; test post `https://www.reddit.com/r/RuneVaultDaily/comments/1y9aikr/rune_vault_todays_puzzle/`; ported game: **No**; original: `N/A`.
- [ ] Envía antes del **8-dic-2026 18:00 PST**.

## Notas

- El secreto nunca se envía al cliente hasta que la partida termina.
- El leaderboard es por instalación (subreddit), el ámbito correcto para un juego de comunidad.
- Los jugadores logged-out usan su LOID; pueden jugar, pero no aparecen en el leaderboard por username.
- No hace falta publicar la app: el hackathon permite dejarla privada durante el juicio.
