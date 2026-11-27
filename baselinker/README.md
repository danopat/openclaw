# Náhrada BaseLinkeru (Base.com)

**Cíl:** vlastní systém místo BaseLinkeru (kvůli poplatkům) a k tomu automatizace,
které BaseLinker neumí. Poběží na naší VPS, správu má na starosti Claude.

## Co dnes v BaseLinkeru používáme

| Oblast | Co | Poznámka |
|---|---|---|
| Moduly | Objednávky, Sklad a katalog | |
| Prodejní kanály | Allegro (allegro.cz), Alza Marketplace | jiný e-shop zatím ne |
| Doprava | GLS (jen Allegro), Alza–DPD (jen Alza) | Alza–DPD = štítky od Alzy na její smlouvu, vlastní smlouvu s DPD nemáme |
| Nastavení k převzetí | automatické akce, cenové skupiny, stavy, … | čte se přes API, viz níže |

## Postup (postupný přechod, BaseLinker běží vedle)

1. **Zrcadlo a automatizace.** Vlastní databáze plněná z API BaseLinkeru (jen čtení).
   Nad ní automatizace, které BaseLinker neumí. Hned užitečné a bez rizika.
2. **Přebírání po částech.** Napojíme napřímo dvě větve a v BaseLinkeru je vypneme.
   Při problému jde vrátit zpátky.
   - **Allegro + GLS:** objednávky z Allegra, štítky z MyGLS, sledovací číslo zpět do Allegra.
   - **Alza:** všechno přes Trade API, včetně štítků (režim Buyer), takže samostatné DPD není potřeba.
3. **Vypnutí BaseLinkeru.** Až poslední integrace běží napřímo.

## Integrace: jak jsou na tom (průzkum 2026-11-26)

- **Allegro:** veřejné REST API (`api.allegro.pl`), OAuth 2.0. allegro.cz je v API
  marketplace `allegro-cz` (CZK). Objednávky přes `GET /order/events` a
  `/order/checkout-forms`, sledovací čísla přes `.../shipments`, hromadná změna
  skladu a cen přes dávkové příkazy. Limit 9000 požadavků/min. **Snadné.**
  Potřeba: vlastní aplikace na apps.developer.allegro.pl (vyžaduje dvoufázové přihlášení).
  Ověřit: zda je GLS v `GET /order/carriers`.
  Zdroje: <https://developer.allegro.pl/about>, <https://developer.allegro.pl/tutorials/jak-obslugiwac-zamowienia-GRaj0qyvwtR>
- **Alza:** objednávky jdou přes **Trade API** (dříve Dropshipment). Alza volá náš server
  (nová objednávka, potvrzení, zrušení) a my voláme Alzu (sklad a ceny, zásilky, stavy).
  Potřebujeme veřejný HTTPS endpoint na VPS. **Proveditelné**, testovací prostředí existuje.
  Podrobnosti v [`docs/alza/README.md`](docs/alza/README.md).
- **Alza–DPD:** potvrzeno, že vlastní smlouvu s DPD nemáme. Odpovídá to režimu dopravy
  „Buyer“ v Trade API, kdy štítky vytvoří Alza přes *Create shipment*. Samostatná
  integrace DPD není potřeba.
- **Alza Servisní portál (reklamace):** zatím ho nepoužíváme, ale hodil by se.
  BaseLinker ho neumí, takže je to kandidát na automatizaci navíc. Podmínkou je, že nás
  Alza zařadí jako autorizovaný servis a pošle přihlašovací údaje.
- **GLS (CZ):** MyGLS API, SOAP služba `ParcelService` na `api.mygls.cz` s veřejnou
  dokumentací. Metody mimo jiné `PrintLabels`, `GetPrintedLabels`, `GetParcelStatuses`,
  `DeleteLabels`. Přístup řeší GLS CZ (it@gls-czech.com). **Proveditelné.**
  Zdroj: <https://api.mygls.cz/index_en.html>

## Napojení na BaseLinker

- API: `POST https://api.baselinker.com/connector.php`, token v hlavičce `X-BLToken`,
  limit 100 požadavků/min. Token se generuje v panelu: Účet a další → Můj účet → API.
- Token má plná práva (read-only tokeny API nenabízí). Proto Claude používá jen
  [`tools/bl_read.py`](tools/bl_read.py), který povolí pouze metody `get*`.
- Přes API jde přečíst: stavy objednávek, zdroje, doplňková pole, cenové skupiny,
  sklady, katalog, kurýrní účty, číselné řady faktur, šablony tisku a další.
- **Automatické akce přes API přečíst nejdou.** API je umí jen spustit
  (`runOrderMacroTrigger`). Jejich pravidla musíme opsat z panelu (screenshoty).

```bash
python3 tools/bl_read.py snapshot data/snapshot-$(date +%F)   # konfigurace účtu, bez objednávek
python3 tools/bl_read.py call getInventoryPriceGroups
```

Stažená data se ukládají do `data/`, která je v `.gitignore`.

## Otevřené otázky

- Které automatizace BaseLinkeru chybí (= první úkoly fáze 1)?
- Servisní portál Alzy: zjistit u Alzy podmínky pro autorizovaný servis.
- Repo `danopat/openclaw` je veřejné, takže kód a data náhrady patří do soukromého repa.
- Objem objednávek za měsíc (kvůli srovnání nákladů).
- Nasazení na VPS: návrh je, že GitHub Actions nasadí kód po pushi, takže Claude
  nepotřebuje přímý SSH přístup.
