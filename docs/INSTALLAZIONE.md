# Installazione su hosting Apache + PHP

Il sito è un insieme di pagine statiche (Next.js export) più un piccolo backend PHP, senza
dipendenze, per il pannello `/admin/`. Niente Node, niente MySQL sul server.

## Requisiti dell'hosting

- Apache con `.htaccess` abilitato e `mod_rewrite`
- PHP 8.1 o successivo, con le estensioni `pdo_sqlite` e `gd` (WebP); consigliate `exif`, `zip`, `mbstring`
- `upload_max_filesize` di almeno 16M (per le foto dallo smartphone)
- Certificato HTTPS (Let's Encrypt, di solito incluso)
- Il sito deve stare nella **radice del dominio** (`public_html`), non in una sottocartella

## Preparare i file

```powershell
cd site
$env:ADMIN_PASSWORD = "una-password-lunga"; $env:SITE_URL = "https://www.thunderstrength.com"; npm run package
```

Il risultato è `site/release/public_html/`. Se `ADMIN_PASSWORD` manca, la password viene generata e
scritta in `site/release/CREDENZIALI.txt`. Questo file non va caricato sull'hosting.

## Primo caricamento

1. Carica via FTP **tutto il contenuto** di `release/public_html/` dentro `public_html`, compresi
   i file nascosti `.htaccess`.
2. Apri `https://dominio/admin/` ed entra con le credenziali iniziali. Al primo accesso il pannello
   crea il database e pubblica il catalogo.
3. Da **Account e backup**, cambia subito la password.
4. Se l'hosting non forza già HTTPS, togli il `#` dalle tre righe indicate nel `.htaccess`.

## Aggiornare il sito (nuova build)

Ricarica i file di `release/public_html/` sovrascrivendo quelli esistenti. **Non cancellare** queste
cartelle sul server:

- `_private/`: database (catalogo, cronologia, password) e sessioni
- `content/`: catalogo pubblicato, sitemap e foto caricate dal pannello

La build non contiene queste cartelle, quindi una sovrascrittura normale non le tocca.

## Come funziona

- Ogni salvataggio nel pannello crea una nuova versione nel database SQLite
  (`_private/thunder.sqlite`), e le ultime 200 restano ripristinabili da **Cronologia**. Poi
  pubblica `content/catalog.json` e `content/sitemap.xml`.
- Il sito parte dal catalogo della build, poi legge `content/catalog.json`, quindi le modifiche
  sono visibili subito, senza nuova build.
- `/prodotti/<slug>/`, `/categoria/<slug>/` e `/linee/<slug>/` passano da `api/page.php`, che
  inserisce titolo, descrizione, anteprime social e dati strutturati aggiornati. Per gli elementi
  creati dopo la build usa la pagina "guscio" `__`.
- Le foto caricate vengono ricodificate in WebP (massimo 2000 px) in `content/uploads/AAAA/MM/`.

## Sicurezza

- La password è salvata con `password_hash`. Dopo 8 tentativi errati in 15 minuti l'accesso da
  quell'IP si blocca per 15 minuti.
- Sessione con cookie `HttpOnly` e `SameSite=Strict`, scadenza dopo 2 ore di inattività, token
  CSRF e controllo dell'origine su ogni modifica.
- I dati del pannello vengono validati lato server (campi, lunghezze, formati, riferimenti).
- `_private/` e `api/lib/` sono negati da `.htaccess`, e in `content/` nessuno script è eseguibile.
- Volendo, il database può stare fuori da `public_html`: imposta `data_dir` in `api/config.php`.

## Backup e ripristino

- **Account e backup → Scarica backup** scarica uno ZIP con `catalog.json` e le foto caricate.
- Ripristino: ricarica via FTP la cartella `content/uploads/` dello ZIP, poi
  **Importa catalog.json** dal pannello.
- Password dimenticata: via FTP cancella `_private/thunder.sqlite` (il catalogo va prima salvato
  con un backup) e ricarica `api/config.php` da una nuova `npm run package`. Al primo accesso
  valgono di nuovo le credenziali iniziali, poi reimporta il backup.

## Prova in locale

```powershell
cd site
npm run package
npm run serve:php
```

Il comando apre `http://localhost:8080`. Il PHP locale deve avere `pdo_sqlite` e `gd`; vedi la
configurazione `thunder-php` in `.claude/launch.json`.

## Anteprima GitHub Pages

Il workflow imposta `NEXT_PUBLIC_ADMIN_DEMO=1`: su Pages `/admin/` è una demo che lavora in memoria
(qualsiasi credenziale, nessun salvataggio). Il catalogo mostrato è `data/seed.json`.
`data/seed.json` è anche il catalogo iniziale del primo avvio in produzione.
