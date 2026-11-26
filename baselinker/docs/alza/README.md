# Alza: přehled API (shrnutí, 2026-11-26)

Zdroj: dokumentace uložená ručně z prohlížeče (Alza automatické stahování blokuje).
Originály se do repa **neukládají**: repo je veřejné, jde o dokumentaci Alzy a uložené
stránky obsahovaly údaje přihlášeného uživatele.

Alza má **tři různá API**. Na sobě nezávisí a mají různé přihlašování.

## 1. Trade API (dříve „Dropshipment API“ / „Drop API“), hlavní tok objednávek

<https://trade-api-docs.alza.cz/>, OpenAPI 3.0.3, verze 1.185 z 20.10.2026.
Tohle API dnes používá BaseLinker: Supplier ID, Branch ID, Secret key a URL, která
je vložená v Alza Trade v „Nastavení logistiky“.

**Komunikace jde oběma směry. Alza volá náš server:**

| Zpráva | Metoda a cesta (u nás) | Význam |
|---|---|---|
| Insert order | `POST /order/{order}` | nová objednávka (rezervace); odpovídáme `validUntil` |
| Extend order | `POST /order/{order}/extend` | prodloužení rezervace |
| Cancel order | `DELETE /order/{order}` | zrušení (po potvrzení ho můžeme odmítnout) |
| Confirm order | `POST /order/{order}/confirm` | závazné potvrzení: dopravce, režim dopravy, adresa, dobírka, čas odjezdu |

**My voláme Alzu:**

| Zpráva | Metoda a cesta | Význam |
|---|---|---|
| Availability | `POST /availability` | sklad a ceny (`Update` průběžně, `PartialFull` v noci) |
| Create shipment | `POST /shipment` | **jen v režimu Buyer:** Alza vrátí číslo zásilky, čísla balíků a PDF štítky |
| Delete shipment | `DELETE /shipment/{shipment}` | smazání chybně vytvořené zásilky |
| Shipment departure | `POST /shipment/{shipment}/departure` | předání dopravci; vrací svozový list (PDF) |
| Track and Trace | `POST /track` | stav zásilky: `Depot`, `Delivery`, `Stored`, `Delivered`, `Rejected` |
| Delivery result | `POST /order/{order}/delivery` | výsledek: `Delivered`, `Rejected`, `Canceled` |

Ve specifikaci jsou cesty s prefixem `/trade-validator/v1/`. Testovací prostředí
`https://test.buyer.cz/trade-test/v2/...` umí i zavolat naše endpointy (Invoke Supplier API),
takže jde vše ověřit dřív, než přepneme ostrý provoz.

**Doprava: odpověď na „Alza–DPD“.** Režim dopravy určuje Alza v *Confirm order*
(`shipmentShippingMode`):
- **Buyer (ASM):** jede se na smlouvu Alzy. Čísla zásilek a štítky vytvoří Alza přes
  *Create shipment*. **Nejspíš právě tohle je „Alza–DPD“ v BaseLinkeru.**
  Samostatnou integraci DPD tedy nepotřebujeme.
- **Supplier (DSM):** štítky si řešíme sami, buď na smlouvu Alzy (DSMA), nebo na vlastní (DSMD),
  například GLS.

Dopravci v API: `ALZA`, `CZPOST`, `DHL`, `DPD` (`DPDPARCELSHOP`, `DPDBOX`, `DPDALZABOX`),
`GLS`, `PPL`, `ZASILKOVNA` a další.

**Pravidla, která musíme dodržet (vyžaduje je Alza):**
- Endpoint dostupný přes HTTPS (TLS 1.2+) aspoň 23 h denně, údržba jen mezi 22:00 a 3:00.
- Přihlášení tokenem HMAC-SHA1 v `?token=`, který se počítá z
  `{client}+{METHOD}+{api}{resource}+{TIMESTAMP}`. Pro nás je `client` Supplier ID, pro Alzu Buyer ID.
- Opakované zprávy musíme přijmout bez chyby (mění se jen `timestamp`).
- Chybové kódy jsou `0` a `-1` až `-7`. Neúspěšné zprávy se posílají znovu v předepsaných
  intervalech, jinak přijde chyba `-7` nebo HTTP 429.
- Paralelně nejvýš 5 požadavků stejného typu. Hlavička `User-Agent` je povinná.
- Ceny: **DPP** = posíláme prodejní cenu (`sellingPriceWithoutVat`, preferováno), nebo **APP** = nákupní cenu.

**Důsledek pro přechod:** Alza posílá objednávky jen na jednu URL. Převzetí Alzy je proto
jeden krok: v Alza Trade přepneme URL z BaseLinkeru na náš server. Předtím vše otestujeme
na `test.buyer.cz`.

## 2. AlzaTrade API (`portalapi.alza.cz`), doplňkové

<https://www.alza.cz/alzatrade-api>. Podle Alzy to **není** Drop API, jde o samostatnou službu.
- Přihlášení přes OAuth2 client credentials: `POST https://identity.alza.cz/connect/token`.
  Token platí 1 h. Při příliš častém získávání tokenu nebo opakovaně špatných údajích
  hrozí blacklist.
- Client ID a Secret se zakládají v Alza Trade v Nastavení → Uživatelé a práva → API klient.
- Endpointy: `GET /v2/orders` a `/v2/orders/unshipped`, `/v2/listings/categories` (také `/tree`),
  `/listings/templates`, `/listings/parameters`, `/listings/manufacturers` a `/v2/languages`.
  Stará URL `marketplaceapi.alza.cz` se ruší.
- Využití: čtení objednávek a podklady pro zalistování produktů (kategorie, šablony, parametry).

## 3. Servisní portál API (`service-center-connector.alza.cz`), reklamace

<https://www.alza.cz/servisni-portal-api>. Je určené pro **autorizované servisy**, které
vyřizují reklamace Alzy (servisní požadavky `SET…`). Metody: `POST /sign-in` a seznam,
detail i úprava servisního požadavku (oprava, výměna, zamítnutí, protokol o
neopravitelnosti, dobropis). Swagger je jen na testovacím prostředí.
Hodí se jen v případě, že reklamace z Alzy vyřizujete jako servis.
