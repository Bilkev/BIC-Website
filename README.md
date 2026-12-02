# Baltic Industrial Composites: www.composites.lv

Statiska vietne (tīrs HTML, CSS un JS, bez ietvariem un bez būvēšanas soļa).

## Lokālā pārbaude

1. Atarhivē ZIP failu jebkurā mapē.
2. Dubultklikšķini uz `index.html`, un vietne atvērsies pārlūkā.
3. Lapu saites, galerijas un bilžu skatītājs strādā bez interneta.

YouTube video un Google karte ielādējas tikai tad, kad uz tiem uzklikšķina. Ja fails ir atvērts tieši no datora (`file://`), YouTube dažreiz atsakās rādīt video. Publicētajā vietnē tas strādā.

## Bilžu pievienošana un noņemšana

Bildes atrodas mapē `images/gallery/`, katram produktam sava mape:

| Mape | Lapa |
|---|---|
| `tanks/` | Tanks |
| `gas-purification/` | Gas Purification Equipment |
| `gas-ducts/` | Gas Ducts |
| `chemical-process-equipment/` | Chemical Process Equipment |
| `site-manufacturing/` | Site Manufacturing |

**Pievienot bildi:**
1. Iekopē bildi attiecīgajā mapē, piemēram, `images/gallery/tanks/jauna-tvertne.jpg`.
2. Atver `assets/js/gallery.js` (ar Notepad vai VS Code) un ieraksti faila nosaukumu attiecīgajā sarakstā, piemēram, `"jauna-tvertne.jpg"`.
3. Saglabā failu un pārlādē lapu. Secība sarakstā nosaka secību lapā.

**Noņemt bildi:** izdzēs tās rindu no `gallery.js`. Pašu failu no mapes var izdzēst arī.

Viens saraksts baro gan slīdni katra produkta lapā, gan kopējo galerijas lapu `gallery.html` (ar filtriem). Saite `gallery.html#tanks` atver galeriju ar jau izvēlētu kategoriju.

**Ieteikumi:**
- Ieteicamais bildes platums ir līdz ~1600 px un izmērs zem 500 KB. Telefona bildes pirms ielikšanas vēlams samazināt, piemēram, ar squoosh.app.
- Google labāk saprot bildes, kurām ir apraksts: `{ file: "tvertne.jpg", alt: "50 m³ FRP tvertne sālsskābei" }`.
- Mape `thumbs/` satur mazās priekšskatījuma bildes. Tās nav obligātas: ja priekšskatījuma nav, tiek rādīta pilnā bilde.

## Publicēšana (GitHub Pages)

1. Aizvieto repo `Bilkev/BIC-Website` saturu ar šīs mapes saturu.
2. Iesniedz izmaiņas (commit) un augšupielādē tās (push) uz `main` zaru. GitHub Pages vietni atjaunos pats, jo `CNAME` ar `www.composites.lv` ir saglabāts.
3. Pēc publicēšanas iesniedz `https://www.composites.lv/sitemap.xml` Google Search Console.

## Struktūra

```
index.html                     Sākumlapa
products.html                  Produktu pārskats
tanks.html, gas-purification.html, gas-ducts.html,
chemical-process-equipment.html, site-manufacturing.html   Produktu lapas
engineering-quality.html       Projektēšana un kvalitātes kontrole
gallery.html                   Kopējā galerija (filtri, masonry)
about.html, contact.html, 404.html
assets/css/style.css           Viss dizains
assets/js/main.js              Izvēlne, slīdnis, galerija, bilžu skatītājs
assets/js/gallery.js           BILŽU SARAKSTS (šo labo)
images/                        Logo, hero, galerijas
sitemap.xml, robots.txt, CNAME
```

Galvene un kājene ir atkārtota katrā HTML failā. Ja maini, piemēram, tālruņa numuru, izmanto meklēšanu un aizvietošanu visos failos (VS Code: Ctrl+Shift+H).

Krāsas tiek iestatītas faila `style.css` sākumā (`--green: #119562` ir BIC zaļā).
