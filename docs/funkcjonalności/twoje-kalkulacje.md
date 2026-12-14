### Dokumentacja funkcjonalna widoku „Twoje kalkulacje”

### 1. Zakres

- Widok: „Twoje kalkulacje”.
- Cel: przeglądanie, wyszukiwanie, sortowanie i zarządzanie (wczytanie, zapisanie zmian, zmiana nazwy,
  duplikacja, eksport, usunięcie) zapisanymi kalkulacjami hipotecznymi przechowywanymi lokalnie.

Kalkulacje są zapisywane lokalnie na dysku i mogą być eksportowane/importowane jako JSON. Szczegóły
techniczne warstwy persystencji — `docs/technikalia/persystencja-kalkulacji.md`.

---

### 2. Sekcja nagłówkowa (Hero)

#### 2.1 Statystyki

| #   | Etykieta          | Źródło wartości                                                                |
| --- | ----------------- | ------------------------------------------------------------------------------ |
| 1   | `zapisanych`      | łączna liczba zapisanych kalkulacji                                            |
| 2   | `ostatnia zmiana` | czas względny ostatnio zmodyfikowanej kalkulacji (np. `3 min temu`, `wczoraj`) |

#### 2.2 Przyciski akcji globalnych

| Przycisk          | Działanie                                                                                                                                       |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `Nowa kalkulacja` | przejście do kalkulatora z formularzem nowej kalkulacji; gdy bieżący formularz ma niezapisane zmiany — najpierw okno potwierdzenia (sekcja 7.4) |
| `Zapisz jako`     | zapisuje bieżący formularz kalkulatora pod podaną nazwą (gdy nazwa jest zajęta — pytanie o nadpisanie); zapisana kalkulacja staje się wczytaną  |
| `Importuj`        | import kalkulacji z pliku JSON — pojedynczej lub tablicy (dialog systemowy — patrz sekcja 9)                                                    |

---

### 3. Pasek narzędzi

| Element             | Typ                       | Działanie                                                                                         |
| ------------------- | ------------------------- | ------------------------------------------------------------------------------------------------- |
| Pole wyszukiwania   | tekst                     | filtruje po nazwie (bez rozróżniania wielkości liter, fragment); przycisk `×` czyści wyszukiwanie |
| Sortowanie          | lista                     | 5 opcji — patrz tabela poniżej                                                                    |
| Kierunek sortowania | przycisk (ikona strzałki) | odwraca kierunek; strzałka w górę = rosnąco, w dół = malejąco                                     |

#### 3.1 Opcje sortowania

| Etykieta               | Kierunek domyślny     |
| ---------------------- | --------------------- |
| ostatnio zmodyfikowane | malejąco              |
| data utworzenia        | malejąco              |
| nazwa                  | rosnąco (locale `pl`) |
| kwota kredytu          | malejąco              |
| wysokość raty          | rosnąco               |

Zmiana kryterium sortowania resetuje kierunek do domyślnego dla tego kryterium; przycisk obok odwraca
kierunek. Kryterium, kierunek oraz wpisana fraza wyszukiwania przeżywają przełączanie widoków w ramach
sesji.

---

### 4. Tabela kalkulacji — kolumny

| #   | Kolumna         | Zawartość                                                                                                                                                                                            | Format                                                          |
| --- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 1   | `Nazwa`         | nazwa kalkulacji; badge `bieżąca` gdy aktualnie załadowana (po najechaniu podpowiedź `Kalkulacja wczytana na zakładce „Kalkulator”`); badge `zmodyfikowana` gdy bieżący stan różni się od wczytanego | tekst                                                           |
| 2   | `Kwota · LTV`   | kwota kredytu + wartość nieruchomości w podwierszu + LTV%; LTV wyróżnione (czerwone) gdy `> 80%`                                                                                                     | PLN bez miejsc; LTV `X %`                                       |
| 3   | `Okres`         | liczba lat i miesięcy + typ raty w podwierszu                                                                                                                                                        | `X lat` lub `X l. Y m-cy`; badge `rata równa` / `rata malejąca` |
| 4   | `Oproc.`        | łączna stopa; w podwierszu `Wskaźnik referencyjny X,XX + marża X,XX` (stopa zmienna) lub `stała`                                                                                                     | 2 miejsca, `%`                                                  |
| 5   | `Pierwsza rata` | pierwsza rata miesięczna                                                                                                                                                                             | PLN, 2 miejsca                                                  |
| 6   | `Odsetki`       | suma odsetek przez cały okres                                                                                                                                                                        | PLN bez miejsc                                                  |
| 7   | `Zmodyfikowano` | czas względny; po najechaniu — pełna data i godzina; w podwierszu data bez godziny                                                                                                                   | `DD.MM.RRRR`                                                    |
| 8   | `Akcje`         | przycisk `Wczytaj` + menu `⋯`                                                                                                                                                                        | —                                                               |

#### 4.1 Wyróżnienie aktywnego wiersza

Wiersz odpowiadający aktualnie wczytanej kalkulacji otrzymuje lewy kolorowy pasek i badge `bieżąca`.
Po najechaniu kursorem na badge pojawia się podpowiedź `Kalkulacja wczytana na zakładce „Kalkulator”`.
Jeśli formularz został zmodyfikowany po wczytaniu, obok pojawia się dodatkowo badge `zmodyfikowana`.

Ten sam badge `bieżąca` (z tą samą podpowiedzią) oznacza bieżącą kalkulację w widoku porównania ofert.

#### 4.2 Wykrywanie modyfikacji

Po wczytaniu kalkulacji aplikacja zapamiętuje jej stan. Dowolna późniejsza zmiana parametrów formularza
oznacza kalkulację jako „zmodyfikowaną”; stan ten wraca do „niezmodyfikowanej” po zapisaniu zmian pod tą
samą nazwą oraz przy utworzeniu nowej kalkulacji.

#### 4.3 Czas względny

| Zakres różnicy czasu | Tekst          |
| -------------------- | -------------- |
| < 60 s               | `przed chwilą` |
| < 1 godz.            | `X min temu`   |
| < 24 godz.           | `X godz. temu` |
| < 48 godz.           | `wczoraj`      |
| < 7 dni              | `X dni temu`   |
| < 30 dni             | `X tyg. temu`  |
| ≥ 30 dni             | `X mies. temu` |

---

### 5. Stan pusty

Zamiast tabeli wyświetlany jest jeden z trzech komunikatów:

| Sytuacja                                     | Tytuł                                    | Opis / akcja                                                                                                                   |
| -------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| trwa wczytywanie listy                       | `Wczytywanie kalkulacji…`                | —                                                                                                                              |
| wyszukiwanie nie pasuje do żadnej kalkulacji | `Brak pasujących kalkulacji`             | `Zmień frazę wyszukiwania albo wyczyść pole szukania, aby zobaczyć wszystkie zapisane kalkulacje.` + przycisk `Wyczyść filtry` |
| brak zapisanych kalkulacji                   | `Nie masz jeszcze zapisanych kalkulacji` | `Przygotuj kalkulację w widoku „Kalkulator” i zapisz ją przyciskiem „Zapisz jako” albo zaimportuj plik z kalkulacjami.`        |

---

### 6. Akcje na wierszu

#### 6.1 Przycisk `Wczytaj`

- Ładuje pełny zestaw parametrów kalkulacji do formularza kalkulatora i przechodzi do widoku „Kalkulator”.
- Gdy bieżący formularz ma niezapisane zmiany, najpierw wyświetlane jest okno potwierdzenia
  (sekcja 7.4); „Anuluj” pozostawia formularz bez zmian.
- Po wczytaniu wyświetla toast: `Wczytano kalkulację „{nazwa}"`.

#### 6.2 Menu `⋯` (więcej akcji)

| Pozycja         | Działanie                                                                                                                                                                                                                                     |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Zapisz zmiany` | nadpisuje rekord aktualnym stanem formularza; widoczna tylko gdy kalkulacja jest wczytana **i** zmodyfikowana; toast: `Zapisano zmiany w „{nazwa}"`                                                                                           |
| `Zmień nazwę`   | otwiera modal zmiany nazwy (sekcja 7.1)                                                                                                                                                                                                       |
| `Duplikuj`      | tworzy kopię pod unikalną nazwą (sufiks „ — kopia”, a przy kolejnych kopiach „ — kopia (2)”, „ — kopia (3)”…); istniejące kopie nie są nadpisywane; toast: `Utworzono kopię „{nazwa}"`                                                        |
| `Eksportuj`     | otwiera okno konfiguratora eksportu (sekcja 7.3), w którym wybiera się **zakres** (`Parametry kalkulacji` / `Harmonogram spłaty`) i **format** (`JSON` / `CSV`); po zatwierdzeniu zapisuje plik; toast: `Wyeksportowano kalkulację „{nazwa}"` |
| `Usuń`          | otwiera modal potwierdzenia usunięcia (sekcja 7.2)                                                                                                                                                                                            |

Przy zapisaniu zmian zachowywana jest oryginalna data utworzenia, a aktualizowana data modyfikacji.

#### 6.3 Zachowanie menu ⋯

- Otwarcie menu zamyka każde inne otwarte menu.
- Kliknięcie poza obszarem menu zamyka menu.
- Klawisz `Escape` zamyka menu (jeśli nie jest aktywny żaden modal).

---

### 7. Okna modalne

#### 7.1 Modal zmiany nazwy

| Element               | Zachowanie                                                                                               |
| --------------------- | -------------------------------------------------------------------------------------------------------- |
| Pole nazwy            | wypełnione aktualną nazwą                                                                                |
| Przycisk `Zapisz`     | nieaktywny gdy pole puste LUB nazwa identyczna z aktualną LUB nazwa należy do innej zapisanej kalkulacji |
| Komunikat pod polem   | `Kalkulacja o tej nazwie już istnieje.` — gdy nazwa należy do innej zapisanej kalkulacji                 |
| `Enter`               | zatwierdza                                                                                               |
| `Escape` / klik w tło | zamyka bez zapisu                                                                                        |
| Toast po zapisie      | `Zmieniono nazwę na „{nowa nazwa}"`                                                                      |

#### 7.2 Modal potwierdzenia usunięcia

| Element                          | Zachowanie                                                               |
| -------------------------------- | ------------------------------------------------------------------------ |
| Podsumowanie                     | kwota kredytu · okres · oprocentowanie · data utworzenia                 |
| Treść                            | informacja, że usunięcie można cofnąć przez kilka sekund w powiadomieniu |
| Przycisk `Usuń kalkulację`       | destrukcyjny (czerwony); usuwa rekord                                    |
| `Anuluj` / `Escape` / klik w tło | zamyka bez usunięcia                                                     |
| Toast po usunięciu               | `Usunięto kalkulację „{nazwa}"` z akcją `Cofnij` (sekcja 8)              |

#### 7.3 Okno konfiguratora eksportu

Otwierane akcją `Eksportuj` w menu ⋯ pojedynczej kalkulacji.

| Element                          | Zachowanie                                                                                                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Zakres`                         | przełącznik: `Parametry kalkulacji` / `Harmonogram spłaty` (domyślnie `Parametry kalkulacji`)                                                                             |
| `Format`                         | przełącznik formatu, którego opcje zależą od zakresu: dla `Parametry kalkulacji` dostępny jest wyłącznie `JSON` (jedyna opcja), dla `Harmonogram spłaty` — `JSON` i `CSV` |
| Przycisk `Eksportuj`             | zapisuje plik zgodnie z wybranym zakresem i formatem (systemowy dialog zapisu)                                                                                            |
| `Anuluj` / `Escape` / klik w tło | zamyka bez eksportu                                                                                                                                                       |
| Toast po eksporcie               | `Wyeksportowano kalkulację „{nazwa}"`                                                                                                                                     |

Zawartość zapisywanych plików:

- `Parametry kalkulacji` + `JSON` — rekord kalkulacji (parametry wraz z metadanymi).
- `Harmonogram spłaty` + `CSV` — pełny harmonogram spłaty (miesiąc, rata, kapitał, odsetki, oprocentowanie, nadpłata, prowizja, pozostało do spłaty, koszty dodatkowe, łącznie).
- `Harmonogram spłaty` + `JSON` — pełny harmonogram spłaty jako tablica wierszy (te same dane co wariant `CSV`).

#### 7.4 Modal niezapisanych zmian

Wyświetlany przed operacją, która zastąpiłaby bieżący formularz (`Wczytaj`, `Nowa kalkulacja`), gdy
formularz ma niezapisane zmiany — wczytana kalkulacja została zmodyfikowana albo nowa kalkulacja różni
się od wartości startowych.

| Element                          | Zachowanie                                                                                                                  |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Treść                            | `Kalkulacja „{nazwa}” ma niezapisane zmiany.` albo `Bieżąca kalkulacja nie została zapisana.` + ostrzeżenie o utracie zmian |
| Przycisk `Porzuć zmiany`         | destrukcyjny (czerwony); kontynuuje operację                                                                                |
| `Anuluj` / `Escape` / klik w tło | przerywa operację, formularz pozostaje bez zmian                                                                            |

#### 7.5 Priorytet klawisza Escape

1. Aktywny modal niezapisanych zmian → zamknij go (operacja zostaje przerwana).
2. Aktywny modal zmiany nazwy → zamknij go.
3. W przeciwnym razie aktywny modal usunięcia → zamknij go.
4. W przeciwnym razie aktywne okno konfiguratora eksportu → zamknij je.
5. W przeciwnym razie → zamknij menu ⋯.

---

### 8. Toast (powiadomienie)

- Wyświetlany po każdej akcji: wczytanie, zapisanie zmian, zmiana nazwy, duplikacja, usunięcie.
- Powiadomienie o powodzeniu znika automatycznie po ~3,2 s.
- Powiadomienie z akcją (np. `Cofnij` po usunięciu) znika po ~6 s; akcja zamyka powiadomienie.
  `Cofnij` przywraca usuniętą kalkulację (gdy jej nazwa została w międzyczasie zajęta — pod unikalną
  nazwą z sufiksem „ — kopia”) i wyświetla `Przywrócono kalkulację „{nazwa}"`.
- Powiadomienie o błędzie (np. nieudany zapis pliku) nie znika samo — zamyka się je przyciskiem `×`.
- Nowe powiadomienie natychmiast zastępuje poprzednie.

---

### 9. Stopka i import/eksport

| Element                                | Treść                                                                              |
| -------------------------------------- | ---------------------------------------------------------------------------------- |
| Licznik                                | `Wyświetlono X z Y kalkulacji · dane przechowywane lokalnie` + ścieżka pliku       |
| Przycisk `Eksportuj wszystkie do JSON` | eksportuje wszystkie rekordy do jednego pliku JSON; nieaktywny gdy brak kalkulacji |

- **Eksport** — domyślna nazwa pliku to nazwa kalkulacji; znaki niedozwolone w nazwie pliku zastępowane
  są znakiem `_`. Pliki `CSV` zapisywane są w wariancie zgodnym z polskim Excelem: separator kolumn to
  średnik, separator dziesiętny to przecinek. Eksport pojedynczej kalkulacji konfiguruje się w osobnym
  oknie (zakres i format — sekcja 7.3); eksport wszystkich zapisuje wszystkie rekordy do jednego
  pliku JSON.
- **Błąd zapisu pliku** — gdy zapis pliku eksportu się nie powiedzie (np. brak uprawnień do katalogu),
  wyświetlany jest toast błędu `Nie udało się zapisać pliku`.
- **Unikalność nazw** — nazwa jest kluczem kalkulacji na liście: zmiana nazwy na nazwę innej kalkulacji
  jest zablokowana, duplikaty i importy dostają unikalne nazwy, a „Zapisz jako” z istniejącą nazwą pyta
  o nadpisanie. Jeśli starsze zapisy zawierały zdublowane nazwy, przy wczytaniu listy kolejne wystąpienia
  dostają sufiks „ — kopia”.
- **Kopia zapasowa** — przed każdą zmianą listy zapisywany jest jej poprzedni stan. Gdy lista kalkulacji
  jest pusta, a kopia zapasowa zawiera kalkulacje (np. po uszkodzeniu pliku z danymi albo po usunięciu
  wszystkich kalkulacji), nad listą pojawia się ostrzeżenie `Lista kalkulacji jest pusta, ale kopia
zapasowa zawiera N kalkulacji z poprzedniego zapisu.` z akcjami `Przywróć` (dopisuje kalkulacje z kopii)
  i `Odrzuć` (usuwa kopię, ostrzeżenie znika). Pusta lista nigdy nie nadpisuje kopii zapasowej.
- **Import** — obsługiwane są trzy kształty pliku JSON: pojedynczy rekord, tablica rekordów oraz plik
  z eksportu „wszystkich”. Przy kolizji nazwy z istniejącą kalkulacją rekord jest importowany jako kopia
  (sufiks „ — kopia”, „ — kopia (2)”, …) — nic nie jest nadpisywane.
