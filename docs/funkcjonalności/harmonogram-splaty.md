# 1. Harmonogram spłaty — tabela (agregacja roczna i szczegóły miesięczne)

- Kolumny (warstwa miesięczna):
  - Data,
  - Rata,
  - Kapitał,
  - Odsetki,
  - **Oprocentowanie** _(kolumna warunkowa — patrz § 1.1)_,
  - Nadpłaty,
  - Koszty okołokredytowe,
  - **Łącznie** _(kolumna warunkowa — patrz § 1.2)_,
  - Pozostało do spłaty.
- „Rata” to zawsze rata umowna: `Kapitał + Odsetki`. Nadpłaty, prowizje i koszty okołokredytowe nie są
  do niej wliczane — łączny miesięczny wypływ pokazuje kolumna „Łącznie”.
- Widok roczny: wiersze „+ RRRR …” z możliwością rozwinięcia do miesięcy.
- Sposób wyliczania (miesiąc m, efektywna stopa roczna r miesiąca — oprocentowanie z sekcji
  „Oprocentowanie” powiększone o ubezpieczenie pomostowe i niskiego wkładu, pomniejszone o promocję —
  miesięczna `i_m = r/12`):
  - Tryb „równe” (dla okresu o stałej efektywnej stopie r):
    - Rata stała `R = saldo × i_m / (1 − (1 + i_m)^(−n_okresu))`,
    - `Odsetki_m = Saldo_{m−1} × i_m`,
    - `Kapitał_m = R − Odsetki_m`,
    - `Saldo_m = Saldo_{m−1} − Kapitał_m`.
  - Tryb „malejące”:
    - `Kapitał_m = saldo / n_pozostałe`,
    - `Odsetki_m = Saldo_{m−1} × i_m`,
    - `Rata_m = Kapitał_m + Odsetki_m`,
    - `Saldo_m = Saldo_{m−1} − Kapitał_m`.
  - Rata jest przeliczana z bieżącego salda na pozostałą liczbę rat, gdy zmienia się efektywna stopa
    (nowy okres oprocentowania, początek lub koniec ubezpieczenia pomostowego, spadek LTV poniżej progu
    ubezpieczenia niskiego wkładu, początek lub koniec promocji) oraz w miesiącu po uruchomieniu kolejnej
    transzy. Dzięki temu rata zawsze pokrywa odsetki, a kapitał jest spłacany w umownym terminie.
  - Ostatnia rata kapitałowo-odsetkowa spłaca całe pozostałe saldo — po ostatniej racie „Pozostało do
    spłaty” wynosi 0,00.
  - Nadpłaty (jeśli skonfigurowane) zmniejszają saldo i modyfikują kolejne wyliczenia.
  - Koszty okołokredytowe przypisywane do miesięcy zgodnie z konfiguracją (domyślnie 0,00).

## 1.0.1. Rozbicie odsetek na składniki

Kwota odsetek danego miesiąca może być rozbita na addytywne składniki efektywnej stopy (suma składników
jest dokładnie równa odsetkom):

- **Odsetki bazowe** — odsetki z bazowej stopy (wskaźnik referencyjny + marża albo oprocentowanie stałe
  z sekcji „Oprocentowanie”).
- **Ubezpieczenie pomostowe** — część odsetek wynikająca z podwyższenia stopy o ubezpieczenie pomostowe
  (`saldo × podwyżka_pomostowa / 12 / 100`).
- **Ubezpieczenie niskiego wkładu** — część odsetek z podwyższenia o ubezpieczenie niskiego wkładu (gdy LTV > 80%).
- **Promocja oprocentowania** — **ujemna** kwota obniżenia odsetek przez promocyjne oprocentowanie (w oknie promocji).

Składniki zerowe są pomijane; ujemna pozycja promocji jest zachowywana. Rozbicie zasila rozwijaną pozycję
„Odsetki” w legendzie donutów (patrz `docs/funkcjonalności/wykresy.md` §5.1–5.2).

## 1.1. Kolumna „Oprocentowanie” (warunkowa)

Kolumna pojawia się **wyłącznie** wtedy, gdy w symulacji występuje zmiana oprocentowania w czasie.
Warunki uruchamiające:

- istnieje więcej niż jeden okres oprocentowania i okresy różnią się od siebie,
- niezerowe **ubezpieczenie pomostowe**,
- niezerowe **ubezpieczenie niskiego wkładu**,
- niezerowa **promocja oprocentowania**.

Prezentacja:

- **Warstwa roczna** — jeżeli wszystkie miesiące roku mają tę samą stopę, wyświetla się pojedyncza wartość
  (`7,90 %`). Jeśli w roku występuje zmiana — wyświetla się zakres ze strzałką (`9,10 % → 7,90 %`, kierunek
  zgodny z czasem: pierwsza wartość to oprocentowanie w pierwszym miesiącu roku, druga w ostatnim).
- **Warstwa miesięczna** — wartość miesięczna w formacie `0,00 %`. Komórka komunikuje skok wizualnie:
  oprocentowanie niższe niż w poprzednim miesiącu ma kolor zielony i strzałkę w dół, wyższe —
  czerwony i strzałkę w górę. Kierunek zmiany jest też odczytywany przez czytniki ekranu
  (słownie: „spadek” albo „wzrost względem poprzedniego miesiąca”).

Kolejność kolumny: bezpośrednio po „Odsetki” (przy oglądaniu kwoty odsetek widoczna jest stopa, z której powstała).

## 1.2. Kolumna „Łącznie” (warunkowa)

Kolumna pokazuje łączną kwotę płaconą w danym miesiącu (warstwa miesięczna) lub roku (warstwa roczna — suma
miesięcy):

```
Łącznie_m = Rata_m + Nadpłata_m + Prowizja za wcześniejszą spłatę_m + Koszty okołokredytowe_m
```

- Pojawia się, gdy włączona jest sekcja „Nadpłaty” lub „Koszty okołokredytowe i promocje” (w przeciwnym razie
  byłaby równa kolumnie „Rata”).
- Obejmuje prowizję za wcześniejszą spłatę, która nie ma w tabeli osobnej kolumny.
- W pierwszym miesiącu obejmuje także koszty jednorazowe (prowizję za udzielenie kredytu i wycenę
  nieruchomości), ujęte w kolumnie „Koszty okołokredytowe” tego miesiąca.
- Przy aktywnej nadpłacie „docelowa rata” wartość (bez kosztów i prowizji) równa się kwocie docelowej.
- Suma kolumny za cały okres jest równa „Sumie wszystkich płatności”.
- Kolorystyka: neutralna (bez znacznika koloru), kolejność: bezpośrednio przed „Pozostało do spłaty”.
- Eksport harmonogramu do `CSV` zawiera odpowiadającą kolumnę „Łącznie”.
