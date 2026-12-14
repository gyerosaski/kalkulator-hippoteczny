# Wersja desktopowa (Tauri V2)

Kalkulator jest pakowany jako aplikacja desktopowa Windows przy użyciu Tauri V2. Niniejszy dokument opisuje sposób uruchomienia, konfigurację i kluczowe wybory architektoniczne.

## Wymagania środowiskowe (Windows)

- Node.js 20+
- Rust 1.94+ (`rustup-init.exe`, target `x86_64-pc-windows-msvc`) — wymagane przez `tauri-plugin-updater`
- Microsoft C++ Build Tools (komponent „Desktop development with C++") — zawiera `link.exe`, bez którego cargo nie zlinkuje natywnych zależności
- WebView2 Runtime (Windows 11 ma już z systemu)

## Polecenia

```bash
npm run tauri:dev     # Angular dev server (port 4200) + okno Tauri z HMR
npm run tauri:build   # Buduje frontend, kompiluje binarkę, pakuje MSI i NSIS
```

Po `tauri:build` artefakty znajdziesz w `src-tauri/target/release/bundle/`:

- `msi/Kalkulator Hippoteczny_<version>_x64_pl-PL.msi`
- `nsis/Kalkulator Hippoteczny_<version>_x64-setup.exe`
- `*.sig` — podpisy artefaktów aktualizacji (gdy ustawiono `TAURI_SIGNING_PRIVATE_KEY`)

## Deweloperskie narzędzia (DevTools)

`src-tauri/Cargo.toml` **nie włącza** feature `devtools` — build release nie zawiera inspektora
WebView. W buildzie debug (`tauri dev`) DevTools są dostępne domyślnie; dodatkowo `run()` w
`src-tauri/src/lib.rs` ustawia zmienną `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222`,
więc WebView2 wystawia Chrome DevTools Protocol na `localhost:9222` (kod wycięty w release przez
`#[cfg(debug_assertions)]` — instalator nie otwiera portu).

IntelliJ (konfiguracje współdzielone w `.run/`):

1. Uruchom `tauri dev` (lub `npm run tauri:dev`) i poczekaj na okno aplikacji.
2. Uruchom w trybie Debug konfigurację **Tauri WebView2 (attach)** (typ „Attach to Node.js/Chrome”, port 9222).
3. Breakpointy w `src/app/**/*.ts` działają dzięki source mapom z `ng serve`.

Kontrola: `http://localhost:9222/json` powinien zwrócić cel z adresem `http://localhost:4200/`. Port musi być wolny — np. Chrome uruchomiony z `--remote-debugging-port=9222` zablokuje go.

## Persystencja kalkulacji i ustawień

`@tauri-apps/plugin-store` trzyma dane w plikach JSON w katalogu danych aplikacji:

```
%APPDATA%/kalkulator-hippoteczny/calculations.json
%APPDATA%/kalkulator-hippoteczny/settings.json
```

Dostęp do kalkulacji przez `CalculationsStoreService` (`src/app/services/calculations-store/`). Klucz `calculations` przechowuje `SavedCalculationRecord[]`. Eksport do pliku (np. dla backupu lub współdzielenia) używa `@tauri-apps/plugin-dialog` (`save` / `open`) i `@tauri-apps/plugin-fs` (`writeTextFile` / `readTextFile`).

Ustawienia aplikacji (motyw, gęstość interfejsu, przełącznik hipopotama) obsługuje `AppSettingsStoreService` (`src/app/services/app-settings-store/`) — klucz `settings` przechowuje obiekt `AppSettings`. To samo uprawnienie `store:default` obejmuje oba pliki.

Pełny model rekordu, operacje serwisu, kształty importu/eksportu i logika listy kalkulacji — patrz `docs/technikalia/persystencja-kalkulacji.md`.

## Uprawnienia (`src-tauri/capabilities/default.json`)

- `core:default`, `store:default`, `dialog:default`
- `fs:allow-read-text-file` i `fs:allow-write-text-file` — **bez statycznego zakresu ścieżek**.
  Dozwolone polecenia odczytu/zapisu pliku są wąskie, ale dostęp do konkretnej ścieżki nadaje
  dopiero wtyczka `dialog`: po wybraniu pliku w systemowym oknie `open`/`save` dopisuje go do
  zakresu `fs` wyłącznie dla tej sesji (`allow_file`). Aplikacja nie ma więc z góry otwartego
  dostępu do żadnego katalogu użytkownika i nie może samodzielnie odczytać ani zapisać pliku,
  którego użytkownik nie wskazał w dialogu.
- `updater:default` — sprawdzanie, pobieranie i instalowanie aktualizacji.
- `process:default` — ponowne uruchomienie aplikacji po instalacji aktualizacji.

## Auto-aktualizacje

Aktualizacje obsługuje `tauri-plugin-updater` (Rust) + `@tauri-apps/plugin-updater` (frontend),
a ponowne uruchomienie po instalacji — `tauri-plugin-process` + `@tauri-apps/plugin-process`.
Oba pluginy są rejestrowane w `src-tauri/src/lib.rs`, a logika sprawdzania/instalacji żyje w
`UpdatesService` (`src/app/services/updates/`) i jest dostępna w oknie ustawień
(sekcja „Aktualizacje” — tylko w aplikacji desktopowej, w przeglądarkowym dev serverze ukryta).

### Konfiguracja

`src-tauri/tauri.conf.json`:

- `bundle.createUpdaterArtifacts: true` — bundler generuje podpisy `.sig` dla instalatorów NSIS/MSI;
- `plugins.updater.pubkey` — klucz publiczny (minisign) weryfikujący podpis pobranej aktualizacji;
- `plugins.updater.endpoints` — `https://github.com/gyerosaski/kalkulator-hippoteczny/releases/latest/download/latest.json`
  (statyczny plik `latest.json` publikowany w wydaniu GitHub);
- `plugins.updater.windows.installMode: "passive"` — instalator NSIS pokazuje pasek postępu bez
  wymagania interakcji.

### Klucze podpisu

Klucze generuje się raz, lokalnie, poza repozytorium:

```bash
npm run tauri signer generate -- -w ~/.tauri/kalkulator-hippoteczny.key
```

- **Klucz publiczny** (zawartość pliku `.key.pub`) trafia do `plugins.updater.pubkey` w
  `tauri.conf.json` — jest jawny i służy do weryfikacji podpisów u pobierającego.
- **Klucz prywatny** nigdy nie trafia do repozytorium. W GitHub Actions jest przechowywany jako
  sekret `TAURI_SIGNING_PRIVATE_KEY` (treść pliku `.key`), a jego ewentualne hasło jako
  `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`. Workflow `release.yml` przekazuje oba do `tauri-action`.
- Utrata klucza prywatnego uniemożliwia wydanie aktualizacji dla już zainstalowanych kopii —
  wymagałaby zmiany klucza publicznego w nowym wydaniu (i manualnej aktualizacji po stronie
  użytkowników). Klucza nie wolno rotować bez planu migracji.

### Przebieg wydania

Workflow `release.yml` wywołuje `tauri-action` z `uploadUpdaterJson: true` i
`updaterJsonPreferNsis: true` — akcja buduje i podpisuje instalatory (`.sig`), generuje `latest.json`
wskazujący na instalator NSIS i dołącza wszystkie te pliki do szkicu wydania (draft). Dodatkowy krok
weryfikuje obecność `latest.json` i plików `.sig` w wydaniu.

`latest.json` jest dostępny pod adresem `releases/latest/download/latest.json` dopiero po
**opublikowaniu** wydania (szkic i prerelease są pomijane przez `releases/latest`). Kolejność:
workflow tworzy szkic → weryfikacja → `gh release edit <tag> --draft=false` → aplikacje mogą
znaleźć aktualizację.

## Podpisywanie kodu instalatora Windows

Instalatory i plik portable nie są obecnie podpisane certyfikatem Authenticode — Windows SmartScreen
może wyświetlać ostrzeżenie przy pobraniu (stąd instrukcja „Więcej informacji → Uruchom mimo to” w
README). Podpis kodu to osobny mechanizm od podpisu aktualizacji (`TAURI_SIGNING_PRIVATE_KEY`
podpisuje tylko artefakty updatera i nie zastępuje certyfikatu Authenticode).

Wdrożenie wymaga zakupu certyfikatu code signing (OV/EV) i nie jest możliwe wyłącznie zmianą w kodzie:

1. Zaimportuj certyfikat (`.pfx`) do magazynu certyfikatów runnera Windows — w `release.yml`
   można dodać krok importujący certyfikat z sekretów `WINDOWS_CERTIFICATE` (base64 `.pfx`) i
   `WINDOWS_CERTIFICATE_PASSWORD` (wzór: dokumentacja Tauri „Windows Code Signing”).
2. Uzupełnij `bundle.windows` w `tauri.conf.json` o `certificateThumbprint`, `digestAlgorithm`
   (np. `sha256`) i `timestampUrl` (lub skonfiguruj `signCommand`).
3. Zweryfikuj podpis (`signtool verify /pa`) na wygenerowanych plikach przed publikacją wydania.

## Routing

Aplikacja używa `withHashLocation()` (`src/app/app.config.ts`) — to eliminuje problemy `base href` w obrębie `tauri://localhost/` i jest odporne na dodawanie kolejnych tras w przyszłości.

## Fonty

Aplikacja nie pobiera fontów zdalnie. Stylowanie opiera się o stack `'Inter Tight', system-ui, sans-serif` z fallbackiem na Segoe UI. Jeśli kiedyś będziesz chciał dodać konkretny font:

1. Wrzuć `.woff2` do `public/fonts/`.
2. Dodaj `@font-face` na początku `src/styles.scss` z `font-display: swap`.
3. Upewnij się, że CSP w `tauri.conf.json` ma `font-src 'self'` (już ma).

## Ikona aplikacji

Bieżący zestaw ikon w `src-tauri/icons/` jest **placeholderem** wygenerowanym przez `tauri init`. Aby podmienić:

```bash
npx tauri icon path/do/twoja-ikona-1024x1024.png
```

Polecenie nadpisze cały zestaw (PNG/ICO/ICNS) z jednego źródłowego PNG min. 1024×1024. Naturalne źródło to upscale `public/favicon.ico` albo render SVG z `src/app/components/icons/icon-calculator/`.

## CSP

W `tauri.conf.json`:

```
default-src 'self';
img-src 'self' data:;
style-src 'self' 'unsafe-inline';
font-src 'self';
script-src 'self' 'wasm-unsafe-eval';
connect-src 'self' ipc: http://ipc.localhost
```

`'unsafe-inline'` dla `style-src` jest wymagane przez Angulara (`OnPush` komponenty wstrzykują inline style do shadow DOM). `wasm-unsafe-eval` jest profilaktyczne — gdyby `chart.js` lub inna zależność potrzebowała WASM. Żądania updatera idą przez natywny klient HTTP w Rust, więc nie wymagają rozszerzania `connect-src`.

## Bundle (Windows)

`tauri.conf.json` → `bundle`:

- `targets: ["msi", "nsis"]`
- `createUpdaterArtifacts: true` — generowanie podpisanych artefaktów aktualizacji
- `bundle.windows.wix.language: ["pl-PL"]` — instalator MSI po polsku
- `bundle.windows.nsis.languages: ["Polish"]` — instalator NSIS po polsku
- `identifier: "kalkulator-hippoteczny"` — identyfikator aplikacji

### Nie wolno zmieniać `identifier`

Wartość `"identifier": "kalkulator-hippoteczny"` w `tauri.conf.json` jest kluczem tożsamości
aplikacji: od niej wywodzą się katalog danych (`%APPDATA%/kalkulator-hippoteczny/` z
`calculations.json`, `settings.json`, `draft.json` i kopią zapasową), katalog WebView2 oraz
tożsamość instalatora MSI/NSIS używana przy aktualizacji. Zmiana identyfikatora **osierociłaby dane
użytkowników** (aplikacja wystartowałaby z pustą listą kalkulacji i domyślnymi ustawieniami) oraz
sprawiłaby, że nowa wersja zainstalowałaby się obok starej zamiast ją zaktualizować. Identyfikator
musi pozostać niezmieniony we wszystkich wydaniach.

## Wersja aplikacji — jedno źródło

Jedynym źródłem wersji jest `package.json`:

- `src-tauri/tauri.conf.json` ma `"version": "../package.json"` — Tauri odczytuje z niego wersję
  instalatorów i artefaktów aktualizacji zamiast duplikować liczbę;
- pasek górny (`TopbarComponent`) i okno ustawień importują wersję bezpośrednio z `package.json`
  (brak wpisanej na sztywno wartości w szablonie);
- skrypt `scripts/release.mjs` podbija `package.json`, a następnie synchronizuje pola pochodne:
  `package-lock.json`, `src-tauri/Cargo.toml` i `src-tauri/Cargo.lock` (Cargo wymaga literalnej
  wersji w manifeście). Nie ma już osobnych reguł podmiany w `tauri.conf.json` ani w szablonie topbaru.

Przy ręcznej zmianie wersji należy zmienić `package.json` i uruchomić `npm run release -- X.Y.Z --dry-run`
(pełne wydanie robi `npm run release -- X.Y.Z`).
