(() => {
  const lang = document.documentElement.lang === "en" ? "en" : "cs";
  const copy = {
    cs:{eyebrow:"Report / Obrana",titleLead:"Výdaje",titleEm:"na obranu",intro:"Všech 32 členů NATO vedle Ruska, Číny a Ukrajiny. V dolarech, v podílu na HDP a v čase od roku 1990.",countryLabel:"Země",countryProfile:"Otevřít celý profil země",blocksNav:"Bloky",compareNav:"Žebříček",trajectoryNav:"Vývoj",detailNav:"Detail země",linesNav:"Rozpočet",methodNav:"Metodika",
      sourceBreak:"Do roku 2025 SIPRI, rok 2026 odhady NATO a národní rozpočty. Skok mezi roky 2025 a 2026 je zčásti jen změna zdroje.",goalRankNote:"Tmavá čára označuje cíl 3,5 % HDP na jádrovou obranu do roku 2035.",
      bShows:"Co ukazuje",bPrices:"Ceny",bSource:"Zdroj",
      shareTopic:"vojenské výdaje USA jako část součtu dnešních 32 členů NATO",blocksTopic:"vojenské výdaje za jeden rok",
      pCurrent:"běžné dolary a tržní kurzy daného roku; část změny v čase je tedy inflace a pohyb kurzů",pCurrent2026:"běžné dolary a tržní kurzy roku 2026",pConstant:"stálé dolary roku 2024, bez inflace a pohybu kurzů",pShare:"podíl, ne částka v dolarech",pShareNato:"podíl, ne částka v dolarech; NATO ho počítá v cenách roku 2021",pCapita:"stálé dolary roku 2024 na obyvatele",pCapita2026:"běžné dolary roku 2026 na obyvatele; hodnoty s * jsou ve stálých dolarech roku 2024, porovnávejte je opatrně",
      sSipri:"SIPRI, vydání z dubna 2026",sSipriShare:"SIPRI, 1990–2025. Před rokem 2005 některým členům údaj chybí",sOutlookBlocks:"členové NATO podle NATO (červenec 2026), Ukrajina z rozpočtu, Rusko z odhadu SIPRI, Čína SIPRI za rok 2025",sOutlookRank:"členové NATO podle NATO (červenec 2026), ostatní z národních zdrojů; * = SIPRI za rok 2025",sCapita2026:"výdaje podle NATO (červenec 2026) a národních zdrojů, dělené počtem obyvatel podle MMF (duben 2026); * = SIPRI za rok 2025",imfPeople:"obyvatelé podle MMF",sGovt2026:"SIPRI za rok 2025 pro všechny země; za rok 2026 tento podíl nemáme",sTrajectory:"SIPRI, 1990–2025. Odhady NATO pro rok 2026 v grafu nejsou, protože počítají výdaje jinak",
      tGdp:"kolik ze všeho, co ekonomika za rok vyprodukuje (HDP), jde na obranu",tAbs:"kolik země vydá na obranu celkem",tCapita:"výdaje na obranu na jednoho obyvatele",tGovt:"jaká část všech výdajů státu jde na armádu",tConst:"vojenské výdaje za rok",
      linesHeading:"Co znamenají 2 % a 3,5 %",gdpPlain:"HDP je hodnota všeho, co ekonomika za rok vyprodukuje. Dvě procenta jsou dvě koruny z každé stovky.",line2Title:"2 %: dřívější cíl",line2Text:"Doporučení z roku 2006. V roce 2014 se lídři zavázali k 2 % směřovat, od roku 2023 šlo o minimum.",line35Title:"3,5 %: cíl pro rok 2035",line35Text:"Dohoda z Haagu, červen 2025. Počítají se vojáci, výzbroj, provoz armády i vojenské penze. Dalších až 1,5 % na širší bezpečnost doplňuje celek na 5 %; ta v tomto grafu nejsou.",lineSource:"NATO o obou závazcích ↗",
      bandReached:"3,5 % a víc",bandFloor:"2 až 3,5 %",bandBelow:"pod 2 %",oldTarget:"dřívější cíl",newGoal:"cíl 2035",goalLabel:"Cíl na jádrovou obranu pro rok 2035",
      outsideNato:"Je mimo NATO, cíle pro ni neplatí.",toDetail:"Historie a rozpočet ↓",showFewer:"Zobrazit méně",csv:"Stáhnout tabulku (CSV)",
      icelandOut:"Island nemá armádu a NATO ho neuvádí",
      wholeUs:"Jde o celý vojenský rozpočet USA po celém světě, ne o příspěvek do pokladny NATO.",
      trajIntroConst:"Dolary roku 2024: bez inflace a pohybu kurzů, takže lze srovnat rok 1995 s rokem 2025. Kliknutím na název pod grafem linku vypnete nebo zapnete.",trajIntroGdp:"Jak velkou část své ekonomiky každá země vydává na armádu. Kliknutím na název pod grafem linku vypnete nebo zapnete.",
      trendSource:"Řada SIPRI do roku 2025, jedna definice pro všechny roky. Dlaždice nahoře ukazují rok 2026 podle jiného zdroje, proto se od konce řady mohou lišit. Mezery nejsou nuly.",
      nationalBudgetTotal:"národní rozpočet obrany",stage:"fáze",currentPrices:"běžné ceny",prices2024:"ceny roku 2024",covers:"Národní rozpočet zahrnuje",
      ownRules:"Národní rozpočet se řídí pravidly dané země, proto se jeho součet liší od údajů NATO a SIPRI výše.",specialFund:"Součet obsahuje oddíl 14 spolkového rozpočtu i přílohu s plánem zvláštního fondu Bundeswehru",otherGroups:"Ostatní",net:"po odečtení příjmů",groupHint:"Kliknutím na skupinu zobrazíte její řádky.",
      seriesTitle:"Který graf používá který zdroj",definitionSipri:"SIPRI: definice a metody ↗",definitionNato:"NATO: definice a závazky ↗",
      blocksKicker:"Kolik to je",blocksTitle:"Jeden blok je jedna miliarda dolarů",blocksIntro:"Každý čtvereček je jedna miliarda dolarů. Porovnejte velikost čtyř skupin nebo změňte rok. Najetím nebo klepnutím na čtvereček zjistíte, které zemi patří.",yearLabel:"Rok",playLabel:"Přehrát roky",pauseLabel:"Zastavit",includeUS:"Počítat i Spojené státy",
      blocksNote:"Jeden blok odpovídá miliardě dolarů v běžných cenách a tržních kurzech daného roku. Odstíny modré oddělují sousední země, identitu nese popisek a legenda. Počty bloků jsou zaokrouhlené na celé miliardy.",exchangeNote:"Tržní kurzy podhodnocují nákupní sílu zemí s nižšími cenami. Ruské a čínské výdaje by v paritě kupní síly byly výrazně vyšší; SIPRI takový přepočet nezveřejňuje.",
      natoLabel:"NATO",allNato:"Všichni členové NATO",natoNoUS:"Členové NATO bez USA",natoNoUSShort:"NATO bez USA",natoNav:"NATO",natoKicker:"NATO v čase",natoTitle:"Kdo platí výdaje členů NATO na obranu",natoIntro:"Kruh jsou veškeré výdaje dnešních 32 členů NATO na obranu za jeden rok. Každé pole je jedna země a jeho plocha je její podíl. Posuňte rok nebo přehrajte celé období.",natoEurope:"Evropa a Kanada",natoLater:"Tehdy ještě mimo NATO",natoGrew:"Kdo a kdy vstoupil",natoTopic:"výdaje na obranu podle členských zemí; plocha odpovídá částce",pNato:"běžné dolary a tržní kurzy daného roku; podíly proto mění i pohyb kurzů",sNatoOutlook:"NATO, červenec 2026, odhad za rok 2026",natoSameSize:"Kruh je v každém roce stejně velký: ukazuje podíly, ne růst. Celková částka je nahoře.",natoSourceBreak:"Rok 2026 je z jiného zdroje než roky předtím.",natoSince:"V NATO od",natoShare:"Podíl na NATO",natoAmount:"Výdaje",shareNav:"Podíl USA",shareKicker:"Podíl USA",shareTitle:"Kolik z výdajů NATO připadá na Spojené státy",shareIntro:"Ze sta dolarů, které členové NATO dohromady vydají na armádu, kolik jich vydají Spojené státy? Tmavá plocha jsou USA, světlá všichni ostatní.",usShareLabel:"Podíl USA",usSpendLabel:"Spojené státy",othersLabel:"Ostatní členové",shareHigh:"Nejvyšší podíl",shareNote:"Běžné ceny a tržní kurzy. Součet je vždy sto procent výdajů aliance v daném roce; osa proto vede od nuly do sta.",ofNato:"z NATO",blockUnit:"bloků",otherMembers:"Ostatní členové",underOneBlock:"pod jednu miliardu dolarů",memberStates:"členských států",legendTitle:"Členské státy NATO, od největšího",legendTitleNoUS:"Členské státy NATO bez USA, od největšího",selectedCountry:"Vybraná země",
      compareKicker:"Žebříček zemí",compareTitle:"Všech 32 členů NATO a šest zemí mimo alianci",compareIntro:"Výdaje lze porovnat v dolarech, na obyvatele nebo jako podíl na HDP či výdajích státu.",
      trajectoryKicker:"Od roku 1990",trajectoryTitle:"NATO, Rusko, Čína a Ukrajina v čase",trajectoryIntro:"Stálé ceny roku 2024 odstraňují inflaci i pohyb kurzů, takže roky jsou srovnatelné mezi sebou. Vybraná země se přidá jako samostatná linka.",trajectoryNote:"Agregáty NATO počítají dnešních 32 členů zpětně.",completeFrom:"Všech 32 zemí vykazuje od roku",hiddenSeries:"Vypnuto v legendě, aby ostatní linky zůstaly čitelné:",mConst:"Stálé ceny",
      detailKicker:"Detail země",detailTitle:"v čase a v rozpočtu",trendKicker:"Historie",trendTitle:"Vojenské výdaje jako % HDP",trendNote:"Změna v čase používá jednu harmonizovanou řadu. Mezery nejsou nuly.",
      linesKicker:"Národní rozpočet",linesTitle:"Na co jde rozpočet obrany",searchLabel:"Hledat v rozpočtu",shownLabel:"Zobrazeno",codeHeader:"Kód",parentHeader:"Program / kapitola",lineHeader:"Rozpočtový řádek",classHeader:"Klasifikace",amountHeader:"Částka",
      methodKicker:"Co lze srovnávat",methodTitle:"Metodika a zdroje",methodIntro:"Historické řady vycházejí ze SIPRI do roku 2025. Srovnání za rok 2026 kombinuje odhady NATO, národní rozpočty a nezávislé odhady. Hvězdička označuje údaj SIPRI za rok 2025.",
      methodRussiaTitle:"Rusko",
      methodChinaTitle:"Čína",
      methodRussiaLink:"SIPRI · říjnový odhad ruských výdajů na rok 2026",
      methodChinaLink:"Čínské ministerstvo obrany · rozpočet na rok 2026",
      methodChinaHistory:"SIPRI · světové vojenské výdaje 2025, tabulka 1",
      methodChinaIiss:"IISS · rozsah čínských obranných výdajů",
      methodImfLink:"MMF · World Economic Outlook, duben 2026",
      methodRussia:"Říjnová analýza SIPRI odhaduje celkové vojenské výdaje Ruska v roce 2026 na zhruba 17 bilionů rublů, včetně výdajů mimo kapitolu obrany. Při kurzu odvozeném z dubnové predikce MMF (83,80 RUB/USD) jde přibližně o 203 miliard dolarů.",methodChina:"Čína na rok 2026 vyčlenila 1,94 bilionu jüanů na obranu, zhruba 277 miliard dolarů při kurzu odvozeném z dubnové predikce MMF. Poslední širší odhad SIPRI činí 336 miliard dolarů za rok 2025. Zahrnuje také výdaje mimo oficiální rozpočet, například na ozbrojenou policii a vojenský výzkum.",
      methodCompare:"Databáze vojenských výdajů, vydání z dubna 2026. Pět ukazatelů pro 1949–2025; pracujeme s roky od 1990.",methodNato:"Červená čára vyznačuje dřívější hranici NATO ve výši 2 % HDP. V Haagu se spojenci zavázali do roku 2035 vydávat 5 % HDP ročně, z toho nejméně 3,5 % na obranu a až 1,5 % na širší obranu a bezpečnost.",nationalTitle:"Národní rozpočty",methodNational:"Nejjemnější legálně a veřejně dostupná strojově čitelná vrstva, kterou máme pro danou zemi staženou.",
      natoMembers:"Členové NATO",otherCountries:"Mimo NATO",benchmarkLabel:"Dřívější hranice NATO",benchmarkNote:"Červená čára označuje dřívější hranici NATO ve výši 2 % HDP.",
      axisCapped:"Osa je kvůli čitelnosti zastropovaná; hodnoty nad strop jsou vypsané celé.",gdpShare:"vojenské výdaje / HDP",budgetTotal:"součet zobrazených řádků",budgetPeriod:"období rozpočtu",noLines:"Žádný řádek neodpovídá hledání.",loadError:"Data obranného profilu se nepodařilo načíst.",nato:"NATO",notNato:"mimo NATO",noBudget:"Pro tuto zemi zatím nemáme stažený strojově čitelný rozpočtový zdroj. Mezinárodní ukazatele výše platí i tak.",
      mGdp:"% HDP",mAbs:"Dolary",mCapita:"Na obyvatele",mGovt:"% výdajů státu",perPerson:"na obyvatele",ofGovt:"z výdajů státu",
      outlookNote:"Rok 2026 zahrnuje odhady NATO, národní rozpočty a nezávislé odhady s různým rozsahem. * = údaj SIPRI za rok 2025, pokud pro daný ukazatel chybí hodnota za rok 2026.",outlookSources:"Odhady NATO pro rok 2026 ↗",natoEstimate:"odhad NATO",nationalBudget:"národní rozpočet",nationalEstimate:"rozpočtový odhad",nationalActual:"vykázaná skutečnost",fallback:"údaj SIPRI za rok 2025",estimate:"odhad SIPRI",uncertain:"vysoce nejistý údaj",since:"v NATO od",noArmy:"Island nemá stálou armádu; SIPRI vykazuje nulu.",
      caveatsTitle:"Co tato čísla neříkají",caveat1Title:"Kurzy, ne kupní síla",caveat2Title:"Definice se liší",caveat2:"SIPRI počítá vojenské výdaje po své vlastní definici. NATO, národní rozpočty a zákon o státním rozpočtu se s ní nekryjí. Číslo z jedné vrstvy nelze dosadit do druhé.",caveat3Title:"Odhady jsou označené",caveat3:"Modře tištěné hodnoty ve zdroji jsou odhady SIPRI, červeně tištěné jsou vysoce nejisté. Označení cestuje s čísly až do grafů a popisků.",caveat4Title:"Výdaje nejsou schopnosti",caveat4:"Rozpočet neměří výcvik, zásoby munice, stav techniky ani to, co armáda dokáže. Stejná částka koupí v každé zemi jiné množství sil."},
    en:{eyebrow:"Report / Defense",titleLead:"Defense",titleEm:"spending",intro:"All 32 NATO members next to Russia, China and Ukraine. In dollars, as a share of GDP, and over time since 1990.",countryLabel:"Country",countryProfile:"Open full country profile",blocksNav:"Blocks",compareNav:"Ranking",trajectoryNav:"Over time",detailNav:"Country detail",linesNav:"Budget",methodNav:"Method",
      sourceBreak:"SIPRI up to 2025, NATO estimates and national budgets for 2026. Part of the step from 2025 to 2026 is only the change of source.",goalRankNote:"The dark line marks the goal of 3.5% of GDP on core defense by 2035.",
      bShows:"Shows",bPrices:"Prices",bSource:"Source",
      shareTopic:"US military spending as a part of the total of today's 32 NATO members",blocksTopic:"military spending in one year",
      pCurrent:"current dollars at that year's market exchange rates, so part of any change over time is inflation and currency moves",pCurrent2026:"current 2026 dollars at market exchange rates",pConstant:"constant 2024 dollars, with inflation and currency moves taken out",pShare:"a share, not a dollar amount",pShareNato:"a share, not a dollar amount; NATO works it out in 2021 prices",pCapita:"constant 2024 dollars per person",pCapita2026:"current 2026 dollars per person; values with * are in constant 2024 dollars, so compare them with care",
      sSipri:"SIPRI, April 2026 edition",sSipriShare:"SIPRI, 1990–2025. Before 2005 some members have no figure",sOutlookBlocks:"NATO (July 2026) for its members, the national budget for Ukraine, a SIPRI estimate for Russia, SIPRI 2025 for China",sOutlookRank:"NATO (July 2026) for its members, national sources for the others; * = SIPRI 2025",sCapita2026:"spending from NATO (July 2026) and national sources, divided by the IMF population (April 2026); * = SIPRI 2025",imfPeople:"IMF population",sGovt2026:"SIPRI 2025 for every country; we have no 2026 figure for this share",sTrajectory:"SIPRI, 1990–2025. NATO's 2026 estimates are left out because they count spending differently",
      tGdp:"how much of everything the economy produces in a year (GDP) goes to defense",tAbs:"how much a country spends on defense in total",tCapita:"defense spending for each inhabitant",tGovt:"how much of all government spending goes to the military",tConst:"military spending per year",
      linesHeading:"What 2% and 3.5% mean",gdpPlain:"GDP is the value of everything an economy produces in a year. Two percent is two dollars in every hundred.",line2Title:"2%: the earlier target",line2Text:"A guideline since 2006. In 2014 leaders pledged to move toward it, and from 2023 it was a minimum.",line35Title:"3.5%: the goal for 2035",line35Text:"Agreed in The Hague in June 2025. It counts soldiers, weapons, running the forces and military pensions. Up to 1.5% more for wider security brings the total to 5%; that part is not in this chart.",lineSource:"NATO on both commitments ↗",
      bandReached:"3.5% and over",bandFloor:"2 to 3.5%",bandBelow:"below 2%",oldTarget:"earlier target",newGoal:"2035 goal",goalLabel:"Core defense goal for 2035",
      outsideNato:"It is outside NATO, so the goals do not apply.",toDetail:"History and budget ↓",showFewer:"Show fewer",csv:"Download the table (CSV)",
      icelandOut:"Iceland has no army and is not in NATO's table",
      wholeUs:"This is the whole US military budget worldwide, not a payment into a NATO fund.",
      trajIntroConst:"Dollars of 2024: inflation and currency moves are taken out, so 1995 can be compared with 2025. Click a name below the chart to switch its line on or off.",trajIntroGdp:"How large a part of its economy each country spends on the military. Click a name below the chart to switch its line on or off.",
      trendSource:"SIPRI series to 2025, one definition for every year. The tiles above show 2026 from another source, so they can differ from the end of this line. Gaps are not zeroes.",
      nationalBudgetTotal:"national defense budget",stage:"stage",currentPrices:"current prices",prices2024:"2024 prices",covers:"The national budget covers",
      ownRules:"National budgets follow each country's own rules, so this total differs from the NATO and SIPRI figures above.",specialFund:"The total holds section 14 of the federal budget and the annexed plan of the special fund for the Bundeswehr",otherGroups:"Other",net:"net of receipts",groupHint:"Click a group to see its lines.",
      seriesTitle:"Which chart uses which source",definitionSipri:"SIPRI: definition and methods ↗",definitionNato:"NATO: definition and commitments ↗",
      blocksKicker:"The size of it",blocksTitle:"One block is one billion dollars",blocksIntro:"Each square is one billion dollars. Compare the size of the four groups, or change the year. Point at a square or tap it to see which country it belongs to.",yearLabel:"Year",playLabel:"Play the years",pauseLabel:"Stop",includeUS:"Count the United States",
      blocksNote:"One block is a billion dollars at the prices and market exchange rates of that year. The blue steps separate neighbouring countries; identity comes from the labels and the legend. Block counts are rounded to whole billions.",exchangeNote:"Market exchange rates understate what a dollar buys in cheaper economies. Russian and Chinese spending would be markedly higher at purchasing-power parity, which SIPRI does not publish.",
      natoLabel:"NATO",allNato:"All NATO members",natoNoUS:"NATO members without the US",natoNoUSShort:"NATO without the US",natoNav:"NATO",natoKicker:"NATO over time",natoTitle:"Who does the defense spending in NATO",natoIntro:"The circle is all defense spending by today's 32 NATO members in one year. Each field is one country, and its area is its share. Move the year or play the whole period.",natoEurope:"Europe and Canada",natoLater:"Not yet in NATO that year",natoGrew:"Who joined and when",natoTopic:"defense spending by member country; area matches the amount",pNato:"current dollars at that year's market exchange rates, so currency moves also shift the shares",sNatoOutlook:"NATO, July 2026, estimate for 2026",natoSameSize:"The circle is the same size in every year: it shows shares, not growth. The total is printed at the top.",natoSourceBreak:"The figures for 2026 come from another source than the years before.",natoSince:"In NATO since",natoShare:"Share of NATO",natoAmount:"Spending",shareNav:"US share",shareKicker:"The American share",shareTitle:"How much of NATO spending is the United States",shareIntro:"Of every hundred dollars NATO members together spend on the military, how many does the United States spend? The dark area is the US, the light area everyone else.",usShareLabel:"US share",usSpendLabel:"United States",othersLabel:"Other members",shareHigh:"Highest share",shareNote:"Current prices and market exchange rates. The two bands always sum to the whole alliance budget for that year, which is why the axis runs from zero to a hundred.",ofNato:"of NATO",blockUnit:"blocks",otherMembers:"Other members",underOneBlock:"under one billion dollars",memberStates:"member states",legendTitle:"NATO member states, largest first",legendTitleNoUS:"NATO member states without the US, largest first",selectedCountry:"Selected country",
      compareKicker:"Country ranking",compareTitle:"All 32 NATO members and six countries outside the alliance",compareIntro:"Compare spending in dollars, per person, or as a share of GDP or government spending.",
      trajectoryKicker:"Since 1990",trajectoryTitle:"NATO, Russia, China and Ukraine over time",trajectoryIntro:"Constant 2024 prices strip out inflation and exchange-rate moves, so the years can be compared with each other. The selected country joins as its own line.",trajectoryNote:"NATO aggregates apply today's 32 members backwards.",completeFrom:"All 32 report from",hiddenSeries:"Switched off in the legend so the other lines stay readable:",mConst:"Constant prices",
      detailKicker:"Country detail",detailTitle:"over time and in the budget",trendKicker:"History",trendTitle:"Military expenditure as % of GDP",trendNote:"The time series uses one harmonised measure. Gaps are not zeroes.",
      linesKicker:"National budget",linesTitle:"What the defense budget pays for",searchLabel:"Search the budget",shownLabel:"Showing",codeHeader:"Code",parentHeader:"Programme / chapter",lineHeader:"Budget line",classHeader:"Classification",amountHeader:"Amount",
      methodKicker:"What is comparable",methodTitle:"Methodology and sources",methodIntro:"Historical data through 2025 come from SIPRI. The 2026 comparison draws on NATO estimates, national budgets and independent estimates. An asterisk marks a 2025 SIPRI figure.",
      methodRussiaTitle:"Russia",
      methodChinaTitle:"China",
      methodRussiaLink:"SIPRI · October estimate for Russia in 2026",
      methodChinaLink:"China Ministry of National Defense · 2026 budget",
      methodChinaHistory:"SIPRI · World Military Expenditure 2025, Table 1",
      methodChinaIiss:"IISS · scope of Chinese defense spending",
      methodImfLink:"IMF · World Economic Outlook, April 2026",
      methodRussia:"SIPRI’s October analysis estimates about 17 trillion rubles in Russian military spending in 2026, including spending outside the defense chapter. At 83.80 RUB per USD, implied by the IMF’s April GDP forecasts, that is about $203 billion.",methodChina:"China budgeted 1.94 trillion yuan for defense in 2026, about $277 billion at the rate implied by the IMF’s April GDP forecasts. SIPRI’s latest broader estimate is $336 billion for 2025. It includes spending outside the published defense budget, such as armed police and military research.",
      methodCompare:"The military expenditure database, April 2026 edition. Five measures covering 1949–2025; we use the years from 1990.",methodNato:"The red line marks NATO’s historical 2% of GDP benchmark. The Hague commitment is 5% of GDP annually by 2035, with at least 3.5% for core defense and up to 1.5% for broader defense and security.",nationalTitle:"National budgets",methodNational:"The finest legal, public and machine-readable layer currently downloaded for each country.",
      natoMembers:"NATO members",otherCountries:"Outside NATO",benchmarkLabel:"Historical NATO benchmark",benchmarkNote:"The red line marks NATO’s historical 2% of GDP benchmark.",
      axisCapped:"The axis is capped for readability; values above the cap are printed in full.",gdpShare:"military expenditure / GDP",budgetTotal:"sum of displayed lines",budgetPeriod:"budget period",noLines:"No budget line matches the search.",loadError:"Defense profile data could not be loaded.",nato:"NATO",notNato:"non-NATO",noBudget:"No machine-readable budget source is downloaded for this country yet. The international measures above still apply.",
      mGdp:"% of GDP",mAbs:"Dollars",mCapita:"Per person",mGovt:"% of state spending",perPerson:"per person",ofGovt:"of state spending",
      outlookNote:"The 2026 view uses NATO estimates, national budgets and independent estimates with varying coverage. * = SIPRI figure for 2025 where the 2026 measure is unavailable.",outlookSources:"NATO 2026 estimates ↗",natoEstimate:"NATO estimate",nationalBudget:"national budget",nationalEstimate:"budget estimate",nationalActual:"reported outturn",fallback:"2025 SIPRI figure",estimate:"SIPRI estimate",uncertain:"highly uncertain figure",since:"in NATO since",noArmy:"Iceland has no standing army; SIPRI reports zero.",
      caveatsTitle:"What these figures do not say",caveat1Title:"Exchange rates, not purchasing power",caveat2Title:"The definitions differ",caveat2:"SIPRI counts military spending on its own definition. NATO, national budgets and the budget act do not line up with it. A number from one layer cannot be dropped into another.",caveat3Title:"Estimates are flagged",caveat3:"Values printed blue in the source are SIPRI estimates, red ones are highly uncertain. The flag travels with the number into the charts and readouts.",caveat4Title:"Spending is not capability",caveat4:"A budget does not measure training, ammunition stocks, the state of the equipment or what an army can do. The same sum buys a different force in every country."}
  }[lang];
  document.querySelectorAll("[data-defense-copy]").forEach(node => { const value = copy[node.dataset.defenseCopy]; if (value) node.textContent = value.replaceAll(" %", "\u00a0%"); });

  const $ = selector => document.querySelector(selector);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const locale = lang === "en" ? "en-US" : "cs-CZ";
  const number = (value, digits = 1) => new Intl.NumberFormat(locale, {maximumFractionDigits:digits, minimumFractionDigits:digits}).format(value);
  const integer = value => new Intl.NumberFormat(locale, {maximumFractionDigits:0}).format(value);
  // SIPRI money arrives in US$ millions; every readout on this page speaks billions.
  const usd = millions => {
    const bn = millions / 1000;
    const digits = bn === 0 || Math.abs(bn) >= 100 ? 0 : Math.abs(bn) >= 10 ? 1 : 2;
    return lang === "en" ? `$${number(bn, digits)}bn` : `${number(bn, digits)} mld. $`;
  };
  const dollars = value => lang === "en" ? `$${integer(value)}` : `${integer(value)} $`;
  const percent = (value, digits = 2) => lang === "en" ? `${number(value, digits)}%` : `${number(value, digits)} %`;

  // Validated with the dataviz palette checker against this page's paper surface (#f1ede3):
  // four blocs all-pairs, and the NATO section ramp as an ordinal single-hue scale.
  const BLOC_COLOUR = {nato:"#0b6aad", china:"#b3840d", russia:"#ad2f2f", ukraine:"#0f8f74"};
  const NATO_RAMP = ["#1b6aa4", "#4689c0", "#74a7cf"];
  const US_COLOUR = "#0a4c78";
  const OTHER_COLOUR = "#96a39b";
  const BLOCK_VALUE = 1000;          // US$ millions represented by one block
  const MEASURES = ["gdp_share", "current_usd", "per_capita", "govt_share"];
  const MEASURE_LABEL = {gdp_share:copy.mGdp, current_usd:copy.mAbs, per_capita:copy.mCapita, govt_share:copy.mGovt, constant_usd:copy.mConst};
  const CAP = {gdp_share:6, govt_share:22};
  const TRAJECTORY_MEASURES = ["constant_usd", "gdp_share"];

  let comparison, detail, outlook, viewYears;
  const state = {code:"USA", year:2025, measure:"gdp_share", trajectory:"constant_usd", rankingOpen:false, includeUS:true, search:"", hidden:{constant_usd:new Set(), gdp_share:new Set(["UKR"])}, playing:null};

  const byCode = code => comparison.countries.find(item => item.code === code);
  const aggregate = id => comparison.aggregates.find(item => item.id === id);
  const name = item => item[lang === "en" ? "name_en" : "name_cs"];
  const label = item => item[lang === "en" ? "label_en" : "label_cs"];
  const yearIndex = year => comparison.years.indexOf(year);
  const valueAt = (item, measure, year) => item.series[measure]?.[yearIndex(year)] ?? null;
  const statusAt = (item, measure, year) => ({e:copy.estimate, u:copy.uncertain}[item.flags?.[measure]?.[yearIndex(year)]] || "");
  const formatMeasure = (measure, value) => value == null ? "—"
    : measure === "current_usd" || measure === "constant_usd" ? usd(value)
    : measure === "per_capita" ? dollars(value)
    : percent(value);

  // Whole-number gridlines: a rounded label must never sit on an unrounded line.
  function axisTicks(peak) {
    const power = Math.pow(10, Math.floor(Math.log10(peak)) - 1);
    const step = Math.max(1, [1, 2, 5, 10, 20, 50].map(unit => unit * power).find(unit => peak / unit <= 5));
    return Array.from({length:Math.ceil(peak / step) + 1}, (_, index) => index * step);
  }

  const say = (en, cs) => lang === "en" ? en : cs;
  const billions = budget => budget.unit.startsWith("billion") ? 1 : 1 / 1000;
  const budgetBn = (budget, bn) => `${number(bn, bn >= 1000 ? 0 : 1)} ${say(`${budget.currency} bn`, `mld. ${budget.currency}`)}`;
  // The one-line label every chart carries: what it shows, in which prices, from which source.
  function renderBasis(selector, shows, prices, source) {
    $(selector).replaceChildren(...[[copy.bShows, shows], [copy.bPrices, prices], [copy.bSource, source]].map(([term, text]) => {
      const row = document.createElement("div");
      const dt = document.createElement("dt"); dt.textContent = term;
      const dd = document.createElement("dd"); dd.textContent = (text[0].toLocaleUpperCase(locale) + text.slice(1)).replaceAll(" %", "\u00a0%");
      row.append(dt, dd);
      return row;
    }));
  }
  // Charts are drawn at the width they are shown, so their text keeps its size on a phone.
  function innerWidthOf(host) {
    const style = getComputedStyle(host);
    return Math.max(280, Math.round((host.clientWidth || 900) - parseFloat(style.paddingLeft || 0) - parseFloat(style.paddingRight || 0)));
  }
  const yearTicks = (years, narrow) => [...new Set([...years.filter(year => year % (narrow ? 10 : 5) === 0), years.at(-1)])];
  // One reading per year by mouse, tap or arrow keys. A tapped reading stays until the next tap.
  function bindYears(svg, years, xOf, width, show, hide) {
    let index = years.length - 1;
    const read = event => {
      const box = svg.getBoundingClientRect();
      const position = (event.clientX - box.left) / box.width * width;
      index = years.reduce((best, year, at) => Math.abs(xOf(year) - position) < Math.abs(xOf(years[best]) - position) ? at : best, 0);
      show(years[index], event);
    };
    const readAt = () => {
      const box = svg.getBoundingClientRect();
      show(years[index], {clientX:box.left + xOf(years[index]) / width * box.width, clientY:box.top + box.height / 2});
    };
    svg.setAttribute("tabindex", "0");
    svg.addEventListener("pointermove", read);
    svg.addEventListener("pointerdown", read);
    svg.addEventListener("pointerleave", event => { if (event.pointerType !== "touch") hide(); });
    svg.addEventListener("blur", hide);
    svg.addEventListener("keydown", event => {
      if (event.key === "Escape") return hide();
      const next = {ArrowLeft:index - 1, ArrowRight:index + 1, Home:0, End:years.length - 1}[event.key];
      if (next == null) return;
      event.preventDefault();
      index = Math.min(Math.max(next, 0), years.length - 1);
      readAt();
    });
  }

  /* ---------------------------------------------------------------- tooltip */
  const isOutlook = year => outlook != null && outlook.year === year;
  const sourceStatus = status => ({
    nato_estimate:copy.natoEstimate, national_budget:copy.nationalBudget,
    national_estimate:copy.nationalEstimate, national_actual:copy.nationalActual,
  })[status];
  function observation(item, measure, year) {
    if (isOutlook(year)) {
      const row = outlook.countries[item.code];
      const current = row?.measures?.[measure];
      if (Number.isFinite(current)) return {value:current, year, note:sourceStatus(row.status)};
      const value = valueAt(item, measure, year - 1);
      return {value, year:year - 1, fallback:value != null, note:copy.fallback};
    }
    return {value:valueAt(item, measure, year), year, note:statusAt(item, measure, year)};
  }
  const readoutFor = (measure, point) => formatMeasure(measure, point.value) + (point.fallback ? "*" : "");
  const outlookAggregate = (id, measure) => outlook?.aggregates?.[id]?.[measure] ?? null;

  const tooltip = $("#defense-tooltip");
  function showTooltip(event, rows) {
    tooltip.replaceChildren(...rows.map(row => {
      const line = document.createElement("div");
      line.className = row.head ? "tip-head" : "tip-row";
      if (row.colour) { const key = document.createElement("i"); key.style.background = row.colour; line.append(key); }
      const text = document.createElement("span");
      text.textContent = row.label;                       // source labels stay untrusted text
      const value = document.createElement("strong");
      value.textContent = row.value ?? "";
      line.append(text, value);
      return line;
    }));
    tooltip.hidden = false;
    const width = tooltip.offsetWidth, height = tooltip.offsetHeight;
    const x = Math.min(Math.max(12, event.clientX + 16), innerWidth - width - 12);
    const y = event.clientY - height - 14 < 12 ? event.clientY + 20 : event.clientY - height - 14;
    tooltip.style.transform = `translate(${x}px, ${y}px)`;
  }
  const hideTooltip = () => { tooltip.hidden = true; };
  addEventListener("scroll", hideTooltip, {passive:true});

  function countryTooltip(item, year) {
    const rows = [{head:true, label:`${name(item)} · ${year}`, value:""}];
    for (const measure of MEASURES) {
      const point = observation(item, measure, year);
      const note = point.value != null && point.note ? ` (${point.note})` : "";
      rows.push({label:MEASURE_LABEL[measure] + note, value:readoutFor(measure, point)});
    }
    if (item.nato_member) rows.push({label:copy.since, value:String(item.nato_since)});
    return rows;
  }

  /* ----------------------------------------------------------- block chart */
  // Cumulative rounding keeps the sum of the country blocks equal to the rounded
  // bloc total, so no country is inflated to a full block and none silently vanishes.
  function allocate(entries) {
    let running = 0, placed = 0;
    return entries.map(entry => {
      running += entry.value;
      const end = Math.round(running / BLOCK_VALUE);
      const blocks = Math.max(0, end - placed);
      placed = end;
      return {...entry, blocks};
    });
  }

  function blocConfig() {
    const members = aggregate(state.includeUS ? "nato_total" : "nato_europe_canada");
    const natoEntries = members.members
      .map(code => byCode(code))
      .map(item => ({code:item.code, label:name(item), ...observation(item, "current_usd", state.year), item}))
      .filter(entry => entry.value > 0 && !entry.fallback)
      .sort((a, b) => b.value - a.value);
    const single = (code, key) => {
      const item = byCode(code);
      const point = observation(item, "current_usd", state.year);
      return {id:key, label:name(item), flag:item.flag, total:point.value, fallback:point.fallback, colour:BLOC_COLOUR[key],
        entries:point.value > 0 ? [{code, label:name(item), ...point, item}] : []};
    };
    // Ukraine sits next to the alliance it is supplied by; Russia and China follow.
    return [
      {id:"nato", label:state.includeUS ? copy.allNato : copy.natoNoUS, flag:"nato", colour:BLOC_COLOUR.nato,
       total:natoEntries.reduce((sum, entry) => sum + entry.value, 0),
       members:members.member_count, entries:natoEntries},
      single("UKR", "ukraine"), single("RUS", "russia"), single("CHN", "china"),
    ];
  }

  // The four grids share a block size and a row count, so they stand side by side and their
  // widths carry the comparison. Both are searched rather than estimated: the largest block
  // that lets the whole cluster fit the row without passing the height budget, counting the
  // width each caption needs under a narrow column.
  function blockGeometry(counts, width, blocs, gutter, captionMin, maxHeight) {
    const total = Math.max(1, counts.reduce((sum, count) => sum + count, 0));
    const usable = Math.max(200, width - gutter * (blocs - 1) - 6);
    const rowWidth = (cell, rows) => counts.reduce((sum, count) =>
      sum + Math.max(Math.max(1, Math.ceil(count / rows)) * cell - 2, captionMin), 0);
    for (let cell = 13; cell >= 4; cell -= 1) {
      const maxRows = Math.max(8, Math.floor(maxHeight / cell));
      for (let rows = Math.max(8, Math.ceil(total * cell / usable)); rows <= maxRows; rows += 1) {
        if (rowWidth(cell, rows) <= usable) return {cell, rows};
      }
    }
    return {cell:4, rows:Math.max(8, Math.floor(maxHeight / 4))};
  }

  const blocReadout = bloc => readoutFor("current_usd", {value:bloc.total, fallback:bloc.fallback});

  function renderBlocks() {
    const blocs = blocConfig();
    const natoTotal = blocs[0].total;
    let natoRuns = [];
    const host = $("#defense-blocks");
    const padding = getComputedStyle(host);
    // clientWidth still carries the card's padding; the grids only get what is inside it.
    const width = Math.max(220, (host.clientWidth || 900)
      - parseFloat(padding.paddingLeft || 0) - parseFloat(padding.paddingRight || 0));
    const gutter = width >= 900 ? 26 : 14;
    const captionMin = width >= 620 ? 74 : 62;
    const maxHeight = width >= 900 ? 430 : width >= 620 ? 370 : 320;
    const counts = blocs.map(bloc => Math.round((bloc.total ?? 0) / BLOCK_VALUE));
    const {cell, rows} = blockGeometry(counts, width, blocs.length, gutter, captionMin, maxHeight);
    const size = Math.max(2, cell - (cell >= 8 ? 2 : 1));
    host.replaceChildren();
    host.style.gap = `${gutter}px`;

    const highlight = (code, scope) => {
      const marks = scope ? scope.querySelectorAll("path") : host.querySelectorAll("path");
      [...marks, ...$("#blocks-legend").querySelectorAll("button")]
        .forEach(node => node.classList.toggle("dimmed", Boolean(code) && node.dataset.code !== code));
    };

    for (const [position, bloc] of blocs.entries()) {
      const allocated = allocate(bloc.entries);
      const cols = Math.max(1, Math.ceil(counts[position] / rows));
      const figure = document.createElement("figure");
      figure.className = "defense-bloc";

      let cursor = 0, shade = 0;
      const runs = [];
      for (const entry of allocated) {
        if (!entry.blocks) continue;
        const segments = [];
        for (let block = 0; block < entry.blocks; block += 1, cursor += 1) {
          const x = Math.floor(cursor / rows) * cell, y = (rows - 1 - (cursor % rows)) * cell;
          segments.push(`M${x},${y}h${size}v${size}h-${size}z`);
        }
        runs.push({...entry, start:cursor - entry.blocks, end:cursor, d:segments.join(""),
          colour: bloc.id !== "nato" ? bloc.colour
            : entry.code === "USA" ? US_COLOUR : NATO_RAMP[shade++ % NATO_RAMP.length]});
      }
      const viewWidth = cols * cell - 2, viewHeight = rows * cell - 2;
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", `0 0 ${viewWidth} ${viewHeight}`);
      svg.setAttribute("width", viewWidth);
      svg.setAttribute("height", viewHeight);
      svg.setAttribute("class", "defense-bloc-grid");
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", `${bloc.label} ${state.year}: ${blocReadout(bloc)}`);
      for (const run of runs) {
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", run.d);
        path.setAttribute("fill", run.colour);
        path.dataset.code = run.code;
        svg.append(path);
      }
      // One direct label, on the band wide enough to hold it without covering its neighbours.
      // Every other member is named in the legend directly below, so identity never rests on hue.
      const widest = runs.length > 1
        ? runs.reduce((best, run) => run.blocks > (best?.blocks ?? 0) ? run : best, null) : null;
      if (widest && widest.blocks >= rows * 4) {
        const caption = `${widest.label} ${readoutFor("current_usd", widest)}`;
        const captionWidth = caption.length * 6.7;          // 11px monospace
        const bandStart = Math.floor(widest.start / rows) * cell;
        const bandEnd = Math.ceil(widest.end / rows) * cell;
        if (captionWidth <= bandEnd - bandStart) {
          const centre = (bandStart + bandEnd) / 2;
          const plate = document.createElementNS("http://www.w3.org/2000/svg", "rect");
          plate.setAttribute("x", centre - captionWidth / 2 - 6);
          plate.setAttribute("y", viewHeight / 2 - 10);
          plate.setAttribute("width", captionWidth + 12);
          plate.setAttribute("height", 19);
          plate.setAttribute("class", "defense-bloc-plate");
          const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
          text.setAttribute("x", centre);
          text.setAttribute("y", viewHeight / 2 + 4);
          text.setAttribute("class", "defense-bloc-label");
          text.textContent = caption;
          svg.append(plate, text);
        }
      }

      const caption = document.createElement("figcaption");
      const swatch = document.createElement("b"); swatch.style.background = bloc.colour;
      const title = document.createElement("strong"); title.textContent = bloc.label;
      const value = document.createElement("span"); value.textContent = blocReadout(bloc);
      const ratio = document.createElement("small");
      if (bloc.id === "nato") {
        const coverage = isOutlook(state.year) ? `${bloc.entries.length}/` : "";
        const iceland = coverage && !bloc.entries.some(entry => entry.code === "ISL") ? `. ${copy.icelandOut}` : "";
        ratio.textContent = `${coverage}${bloc.members} ${copy.memberStates}${iceland}`;
      }
      caption.append(swatch, title, value, ratio);
      figure.style.width = `${Math.max(viewWidth, captionMin)}px`;
      figure.append(svg, caption);
      host.append(figure);
      if (bloc.id === "nato") natoRuns = runs;

      const readBlock = event => {
        const box = svg.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width * viewWidth;
        const y = (event.clientY - box.top) / box.height * viewHeight;
        const column = Math.floor(x / cell), row = Math.floor(y / cell);
        const index = column * rows + (rows - 1 - row);
        const run = column >= 0 && column < cols
          ? runs.find(item => index >= item.start && index < item.end) : null;
        if (!run) { hideTooltip(); highlight(null, svg); return; }
        highlight(run.code, svg);
        const gdp = observation(run.item, "gdp_share", state.year);
        const tooltipRows = [
          {head:true, label:`${run.label} · ${run.year}`, value:""},
          {colour:run.colour, label:run.note || MEASURE_LABEL.current_usd, value:readoutFor("current_usd", run)},
          {label:copy.blockUnit, value:integer(run.blocks)},
          {label:MEASURE_LABEL.gdp_share, value:readoutFor("gdp_share", gdp)},
        ];
        if (natoTotal > 0 && !run.fallback) tooltipRows.splice(3, 0, {label:copy.ofNato, value:percent(run.value / natoTotal * 100, 1)});
        showTooltip(event, tooltipRows);
      };
      svg.addEventListener("pointermove", readBlock);
      svg.addEventListener("pointerdown", readBlock);
      svg.addEventListener("pointerleave", event => { if (event.pointerType === "touch") return; hideTooltip(); highlight(null, svg); });
    }

    const total = isOutlook(state.year) ? outlookAggregate("nato_total", "current_usd") : valueAt(aggregate("nato_total"), "current_usd", state.year);
    const american = observation(byCode("USA"), "current_usd", state.year);
    if (total && american.value) $("#blocks-title").textContent = isOutlook(state.year)
      ? say(`NATO members spend ${usd(total)} on defense in ${state.year}, ${usd(american.value)} of it by the United States`,
        `Členové NATO vydají v roce ${state.year} na obranu ${usd(total)}, z toho Spojené státy ${usd(american.value)}`)
      : say(`Today's NATO members spent ${usd(total)} on the military in ${state.year}, ${usd(american.value)} of it by the United States`,
        `Dnešní členové NATO vydali v roce ${state.year} na armádu ${usd(total)}, z toho Spojené státy ${usd(american.value)}`);
    renderBasis("#blocks-basis", copy.blocksTopic, isOutlook(state.year) ? copy.pCurrent2026 : copy.pCurrent, isOutlook(state.year) ? copy.sOutlookBlocks : copy.sSipri);
    renderBlocksMeta(blocs);
    renderBlocksLegend(blocs[0], natoRuns, highlight);
    $("#blocks-note").textContent = [isOutlook(state.year) ? copy.outlookNote : "", copy.blocksNote, copy.exchangeNote].filter(Boolean).join(" ");
  }

  function renderBlocksMeta(blocs) {
    const meta = $("#blocks-meta");
    meta.replaceChildren(...[
      {value:String(state.year), label:copy.yearLabel},
      ...blocs.map(bloc => ({value:blocReadout(bloc), label:bloc.label, flag:bloc.flag})),
    ].map(cell => {
      const box = document.createElement("div");
      const value = document.createElement("strong"); value.textContent = cell.value;
      const text = document.createElement("span"); text.textContent = cell.label;
      if (cell.flag) {
        const flag = document.createElement("img");
        flag.src = `../../assets/flags/${cell.flag}.svg`;
        flag.alt = "";
        text.prepend(flag);
      }
      box.append(text, value);
      return box;
    }));
  }

  function renderBlocksLegend(nato, runs, highlight) {
    const legend = $("#blocks-legend");
    const heading = document.createElement("h3");
    heading.textContent = state.includeUS ? copy.legendTitle : copy.legendTitleNoUS;
    legend.replaceChildren(heading, ...runs.map(run => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.code = run.code;
      const swatch = document.createElement("i");
      swatch.style.background = run.colour;
      const text = document.createElement("span"); text.textContent = run.label;
      const value = document.createElement("strong"); value.textContent = readoutFor("current_usd", run);
      button.append(swatch, text, value);
      button.addEventListener("pointerenter", () => highlight(run.code));
      button.addEventListener("focus", () => highlight(run.code));
      button.addEventListener("pointerleave", () => highlight(null));
      button.addEventListener("blur", () => highlight(null));
      button.addEventListener("click", () => selectCountry(run.code, true));
      return button;
    }));
    const rest = nato.entries.length - runs.length;
    if (rest > 0) {
      const note = document.createElement("small");
      note.textContent = `${copy.otherMembers}: ${rest} — ${copy.underOneBlock}`;
      legend.append(note);
    }
  }

  function renderYearStrip() {
    const strip = $("#blocks-year-strip");
    const nato = viewYears.map(year => isOutlook(year)
      ? outlookAggregate("nato_total", "current_usd")
      : valueAt(aggregate("nato_total"), "current_usd", year));
    const peak = Math.max(...nato.filter(Number.isFinite));
    strip.replaceChildren(...viewYears.map((year, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `defense-year-tick${isOutlook(year) ? " outlook" : ""}`;
      button.style.setProperty("--h", `${Math.max(4, (nato[index] || 0) / peak * 100)}%`);
      button.setAttribute("aria-label", `${year}: ${usd(nato[index] || 0)}`);
      button.setAttribute("aria-pressed", String(year === state.year));
      if (year % 5 === 0 || year === viewYears.at(-1)) button.dataset.year = String(year);
      button.addEventListener("click", () => setYear(year));
      return button;
    }));
  }

  function setYear(year) {
    state.year = Math.min(Math.max(year, viewYears[0]), viewYears.at(-1));
    $("#blocks-year").value = String(state.year);
    $("#blocks-year-value").textContent = String(state.year);
    $("#blocks-year-strip").querySelectorAll("button").forEach((button, index) =>
      button.setAttribute("aria-pressed", String(viewYears[index] === state.year)));
    renderBlocks();
    renderRanking();
  }

  function togglePlay() {
    const button = $("#blocks-play");
    if (state.playing) {
      clearInterval(state.playing);
      state.playing = null;
      button.setAttribute("aria-pressed", "false");
      button.firstElementChild.textContent = copy.playLabel;
      return;
    }
    if (state.year >= viewYears.at(-1)) setYear(viewYears[0]);
    button.setAttribute("aria-pressed", "true");
    button.firstElementChild.textContent = copy.pauseLabel;
    state.playing = setInterval(() => {
      if (state.year >= viewYears.at(-1)) return togglePlay();
      setYear(state.year + 1);
    }, 420);
  }

  /* ------------------------------------------------------- NATO over time */
  // One circle is all defense spending of today's 32 members in one year. A straight line cuts
  // off the United States; every other field is a country, and its area is its part of the total.
  // Shapes come from lib/area-circle-model.js. The two small groups hold members too small to name.
  const NATO_FILL = {member:"#a8b63f", later:"#dbe0ae", USA:US_COLOUR};
  const NATO_TILT = 22.5 * Math.PI / 180;
  const NATO_NORMAL = [Math.sin(NATO_TILT), -Math.cos(NATO_TILT)];
  const NATO_SEEDS = {TUR:[-.69,-.56], CAN:[-.35,-.77], ITA:[-.44,-.47], NLD:[-.11,-.84], GBR:[-.07,-.45], PRT:[.05,-.96], NOR:[.07,-.79],
    DNK:[.21,-.9], ESP:[.34,-.77], BEL:[.56,-.74], GRC:[.16,-.65], SWE:[.26,-.52], DEU:[.63,-.38], POL:[.43,-.08], FRA:[.81,.02],
    ROU:[.02,-.17], CZE:[.17,-.1], FIN:[.92,.21], others:[.23,-.26], later:[.3,-.33]};
  const SHORT_NAME = {GBR:say("UK", "Británie"), NLD:say("Netherlands", "Nizozemsko")};
  const natoView = {years:new Map(), nodes:null, size:0, frame:0, playing:null, year:null, drawn:null};

  function natoYear(year) {
    const entries = aggregate("nato_total").members.map(byCode)
      .map(item => ({item, code:item.code, ...observation(item, "current_usd", year)}))
      .filter(entry => entry.value > 0 && !entry.fallback).sort((a, b) => b.value - a.value);
    const total = entries.reduce((sum, entry) => sum + entry.value, 0);
    const american = entries.find(entry => entry.code === "USA")?.value ?? 0;
    const groups = new Map();
    for (const entry of entries) {
      if (entry.code === "USA") continue;
      const joined = entry.item.nato_since <= year;
      const id = NATO_SEEDS[entry.code] ? entry.code : joined ? "others" : "later";
      if (!groups.has(id)) groups.set(id, {id, value:0, joined, entries:[]});
      const group = groups.get(id);
      group.value += entry.value;
      group.entries.push(entry);
    }
    const missing = aggregate("nato_total").members.filter(code => !entries.some(entry => entry.code === code))
      .map(byCode).filter(item => item.code !== "ISL");
    return {year, entries, total, american, rest:total - american, groups:[...groups.values()].sort((a, b) => b.value - a.value), missing};
  }

  // Years are solved from the newest back, each from its neighbour, so a country keeps its place
  // and the same year always looks the same however the reader got there.
  function solveNato() {
    let previous = Object.fromEntries(Object.entries(NATO_SEEDS).map(([id, [x, y]]) => [id, {id, x, y, w:0}]));
    for (const year of [...viewYears].reverse()) {
      const data = natoYear(year);
      if (!(data.rest > 0) || !(data.american > 0)) continue;
      const offset = PSDAreaCircle.chordOffset(data.rest / data.total, NATO_NORMAL);
      const region = PSDAreaCircle.split(offset, NATO_NORMAL).far;
      const {sites} = PSDAreaCircle.solve(region, data.groups.map(group => previous[group.id]), data.groups.map(group => group.value), {settle:natoView.years.size ? 25 : 60});
      previous = {...previous, ...Object.fromEntries(sites.map(site => [site.id, site]))};
      natoView.years.set(year, {...data, offset, sites:Object.fromEntries(sites.map(site => [site.id, site]))});
    }
  }

  const svgNode = (tag, attributes = {}) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  };
  const measure = document.createElement("canvas").getContext("2d");
  const textWidth = (text, weight) => { measure.font = `${weight} 100px Arial, sans-serif`; return measure.measureText(text).width / 100; };
  const natoLabel = group => group.id === "USA" ? {name:name(byCode("USA")), flag:"us"}
    : group.entries.length === 1 && NATO_SEEDS[group.id] && group.id.length === 3 ? {name:SHORT_NAME[group.id] || name(group.entries[0].item), flag:group.entries[0].item.flag}
    : {name:say(`${group.entries.length} ${group.entries.length === 1 ? "other" : "others"}`, group.entries.length === 1 ? "1 další" : `${group.entries.length} dalších`), flag:null};

  // Name and amount at the largest size the field holds; a flag joins when it does not cost much size.
  function natoLabels(layout, radius) {
    if (layout.labels?.radius === radius) return layout.labels;
    const {far, near} = PSDAreaCircle.split(layout.offset, NATO_NORMAL);
    const ids = Object.keys(layout.sites);
    const polygons = PSDAreaCircle.cells(far, ids.map(id => layout.sites[id]));
    const labels = {radius};
    const place = (group, polygon, cap) => {
      const {name:words, flag} = natoLabel(group), amount = usd(group.value);
      const width = Math.max(textWidth(words, 600), textWidth(amount, 700) * .95) * 1.1;
      const fit = (w, h, limit) => { const box = PSDAreaCircle.fitBox(polygon, w / radius, h / radius, limit); return box || {scale:0}; };
      const plain = fit(width, 2.35, cap), flagged = flag ? fit(Math.max(width, 1.7), 3.6, cap) : {scale:0};
      if (flagged.scale >= 12 && flagged.scale >= plain.scale * .68) return {...flagged, words, amount, flag, text:true};
      if (plain.scale >= 9.5) return {...plain, words, amount, text:true};
      const alone = flag ? fit(1.7, 1.2, 16) : {scale:0};
      return alone.scale >= 8 ? {...alone, flag} : null;
    };
    ids.forEach((id, index) => { labels[id] = place(layout.groups.find(group => group.id === id), polygons[index], radius * .085); });
    labels.USA = place({id:"USA", value:layout.american, entries:[]}, near, radius * .15);
    return (layout.labels = labels);
  }

  function buildNatoCircle() {
    const host = $("#nato-circle");
    const size = Math.min(720, innerWidthOf(host)), narrow = size < 520;
    const ring = narrow ? 14 : 20, margin = narrow ? 27 : 40, radius = size / 2 - margin;
    const svg = svgNode("svg", {viewBox:`0 0 ${size} ${size}`, width:size, height:size, class:"nato-circle-svg", role:"img", tabindex:"0"});
    const defs = svgNode("defs");
    const field = svgNode("g", {transform:`translate(${size / 2} ${size / 2})`});
    const nodes = {svg, field, radius, ring:radius + (narrow ? 13 : 20), ringSize:ring, cells:{}, labels:{}};
    const shapes = svgNode("g"), words = svgNode("g", {class:"nato-labels"});
    for (const id of [...Object.keys(NATO_SEEDS), "USA"]) {
      const path = svgNode("path", {class:"nato-field", "data-id":id});
      shapes.append(path);
      const label_ = svgNode("g", {class:`nato-label${id === "USA" ? " light" : ""}`});
      const image = svgNode("image", {x:-.69, y:-2, width:1.38, height:1.035, preserveAspectRatio:"xMidYMid slice"});
      const border = svgNode("rect", {x:-.69, y:-2, width:1.38, height:1.035});
      const title = svgNode("text", {y:0, "font-size":1, "font-weight":600});
      const amount = svgNode("text", {y:1.06, "font-size":.95, "font-weight":700});
      label_.append(image, border, title, amount);
      words.append(label_);
      nodes.cells[id] = path;
      nodes.labels[id] = {group:label_, image, border, title, amount};
    }
    nodes.chord = svgNode("line", {class:"nato-chord"});
    nodes.selected = svgNode("path", {class:"nato-selected"});
    nodes.rings = ["rest", "american"].map(key => {
      const line = svgNode("path", {class:`nato-ring ${key}`});
      const track = svgNode("path", {id:`nato-ring-${key}`, fill:"none"});
      const text = svgNode("text", {class:"nato-ring-text", "font-size":ring});
      const along = svgNode("textPath", {href:`#nato-ring-${key}`, startOffset:"50%", "text-anchor":"middle"});
      const title = svgNode("tspan"), share = svgNode("tspan", {"font-weight":700, "font-size":ring * 1.25, dx:ring * .35});
      along.append(title, share); text.append(along); defs.append(track);
      return {key, line, track, text, title, share};
    });
    field.append(shapes, nodes.chord, svgNode("circle", {class:"nato-rim", r:radius}), nodes.selected, words, ...nodes.rings.flatMap(row => [row.line, row.text]));
    svg.append(defs, field);
    host.replaceChildren(svg);
    natoView.nodes = nodes;
    natoView.size = size;
    bindNatoFields(svg);
  }

  function drawNatoRing(offset, layout) {
    const {rings, ring, ringSize} = natoView.nodes;
    const axis = Math.atan2(NATO_NORMAL[1], NATO_NORMAL[0]), half = Math.acos(Math.max(-1, Math.min(1, offset)));
    const at = (angle, r) => `${(Math.cos(angle) * r).toFixed(1)},${(Math.sin(angle) * r).toFixed(1)}`;
    const arc = (from, to, r) => `M${at(from, r)}A${r},${r} 0 ${Math.abs(to - from) > Math.PI ? 1 : 0} ${to > from ? 1 : 0} ${at(to, r)}`;
    for (const row of rings) {
      const top = row.key === "rest", centre = top ? axis : axis + Math.PI, reach = (top ? half : Math.PI - half) - .035;
      const words = top ? copy.natoEurope : copy.usSpendLabel, share = percent((top ? layout.rest : layout.american) / layout.total * 100, 1);
      row.title.textContent = words; row.share.textContent = share;
      const room = ((textWidth(words, 600) + textWidth(share, 700) * 1.25 + .35) * ringSize / 2 + 9) / ring;
      const tick = angle => `M${at(angle, ring)}L${at(angle, ring - 7)}`;
      row.line.setAttribute("d", `${tick(centre - reach)}${arc(centre - reach, centre - room, ring)}${arc(centre + room, centre + reach, ring)}${tick(centre + reach)}`);
      // The lower text runs the other way round, so both read from left to right.
      row.track.setAttribute("d", top ? arc(centre - 1.5, centre + 1.5, ring - ringSize * .38) : arc(centre + 1.5, centre - 1.5, ring + ringSize * .38));
    }
  }

  // t runs from the year on screen (0) to the chosen year (1). Halfway shapes are drawn from
  // halfway positions, so the fields always fill the circle without gaps.
  function drawNato(from, to, t) {
    const {nodes} = natoView, {radius} = nodes, mix = (a, b) => a + (b - a) * t;
    const offset = mix(from.offset, to.offset), {far, near} = PSDAreaCircle.split(offset, NATO_NORMAL);
    const ids = Object.keys(t < 1 ? {...from.sites, ...to.sites} : to.sites);
    const sites = ids.map(id => {
      const a = from.sites[id] || {...to.sites[id], w:to.sites[id].w - .12}, b = to.sites[id] || {...from.sites[id], w:from.sites[id].w - .12};
      return {id, x:mix(a.x, b.x), y:mix(a.y, b.y), w:mix(a.w, b.w)};
    });
    const polygons = PSDAreaCircle.cells(far, sites);
    const path = polygon => polygon.length ? `M${polygon.map(([x, y]) => `${(x * radius).toFixed(1)},${(y * radius).toFixed(1)}`).join("L")}Z` : "";
    const before = natoLabels(from, radius), after = natoLabels(to, radius);
    for (const id of [...Object.keys(NATO_SEEDS), "USA"]) {
      const shape = id === "USA" ? near : polygons[ids.indexOf(id)] || [];
      const cell = nodes.cells[id], group = to.groups.find(row => row.id === id);
      cell.setAttribute("d", path(shape));
      cell.setAttribute("fill", id === "USA" ? NATO_FILL.USA : (group ? group.joined : id !== "later") ? NATO_FILL.member : NATO_FILL.later);
      const label_ = nodes.labels[id], b = after[id], shown = b || before[id];
      // A label that changes from a flag to words starts at its new size instead of growing into it.
      const a = b && before[id] && Boolean(b.text) !== Boolean(before[id].text) ? b : before[id];
      label_.group.style.opacity = a && b ? 1 : b ? t : a ? 1 - t : 0;
      if (!shown) continue;
      const box = {x:mix((a || b).x, (b || a).x), y:mix((a || b).y, (b || a).y), scale:mix((a || b).scale, (b || a).scale)};
      // The block is centred on its box: a flag lifts the middle, a flag alone is the middle.
      const lift = shown.text ? (shown.flag ? .35 : -.17) : 1.48;
      label_.group.setAttribute("transform", `translate(${(box.x * radius).toFixed(1)} ${(box.y * radius).toFixed(1)}) scale(${box.scale.toFixed(2)}) translate(0 ${lift})`);
      label_.title.textContent = shown.text ? shown.words : ""; label_.amount.textContent = shown.text ? shown.amount : "";
      label_.image.style.display = label_.border.style.display = shown.flag ? "" : "none";
      if (shown.flag && !label_.image.hasAttribute("href")) label_.image.setAttribute("href", `../../assets/flags/${shown.flag}.svg`);
    }
    const half = Math.sqrt(1 - offset * offset), [nx, ny] = NATO_NORMAL;
    for (const [key, sign] of [["1", -1], ["2", 1]]) {
      nodes.chord.setAttribute(`x${key}`, ((nx * offset - ny * half * sign) * radius).toFixed(1));
      nodes.chord.setAttribute(`y${key}`, ((ny * offset + nx * half * sign) * radius).toFixed(1));
    }
    drawNatoRing(offset, to);
    markNatoCountry();
  }

  function markNatoCountry() {
    if (!natoView.nodes) return;
    const layout = natoView.years.get(natoView.year);
    const group = layout?.groups.find(row => row.entries.some(entry => entry.code === state.code));
    const cell = natoView.nodes.cells[state.code === "USA" ? "USA" : group?.id];
    natoView.nodes.selected.setAttribute("d", cell?.getAttribute("d") || "");
  }

  function showNatoYear(year, animate = true) {
    const layout = natoView.years.get(year);
    if (!layout) return;
    const from = natoView.drawn || layout;
    cancelAnimationFrame(natoView.frame);
    natoView.year = year;
    renderNatoText(layout);
    const still = !animate || from === layout || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) { drawNato(layout, layout, 1); natoView.drawn = layout; return; }
    const begin = performance.now(), length = natoView.playing ? 620 : 420;
    const step = now => {
      const t = Math.min(1, Math.max(0, (now - begin) / length));
      drawNato(from, layout, t < 1 ? t * t * (3 - 2 * t) : 1);
      if (t < 1) natoView.frame = requestAnimationFrame(step); else natoView.drawn = layout;
    };
    // A year skipped mid-way continues from the last finished one; the shapes stay whole either way.
    natoView.frame = requestAnimationFrame(step);
  }

  function renderNatoText(layout) {
    const {year, total, american, rest, entries, missing} = layout, current = isOutlook(year);
    const part = value => percent(value / total * 100, 1);
    const joined = comparison.countries.filter(item => item.nato_member && item.nato_since <= year).length;
    $("#nato-year").value = String(year);
    $("#nato-year-value").textContent = String(year);
    $("#nato-title").textContent = (current
      ? say(`Europe and Canada make up ${part(rest)} of NATO members' defense spending in ${year}, the United States ${part(american)}`,
        `Evropa a Kanada tvoří v roce ${year} ${part(rest)} výdajů členů NATO na obranu, Spojené státy ${part(american)}`)
      : say(`In ${year}, Europe and Canada made up ${part(rest)} of military spending by today's NATO members, the United States ${part(american)}`,
        `V roce ${year} tvořily Evropa a Kanada ${part(rest)} vojenských výdajů dnešních členů NATO, Spojené státy ${part(american)}`)).replaceAll(" %", "\u00a0%");
    $("#nato-meta").replaceChildren(...[
      {value:usd(total), label:`${say("All 32 members", "Všech 32 členů")} · ${year}`},
      {value:usd(rest), label:copy.natoEurope}, {value:usd(american), label:copy.usSpendLabel},
      {value:String(joined), label:say("Countries in NATO that year", "Zemí v NATO v tom roce")},
    ].map(cell => {
      const box = document.createElement("div");
      const value = document.createElement("strong"); value.textContent = cell.value;
      const text = document.createElement("span"); text.textContent = cell.label;
      box.append(value, text);
      return box;
    }));
    renderBasis("#nato-basis", copy.natoTopic, current ? copy.pCurrent2026 : copy.pNato, current ? copy.sNatoOutlook : copy.sSipri);
    natoView.nodes.svg.setAttribute("aria-label", `${$("#nato-title").textContent}. ${say("Arrow keys read the countries one by one.", "Šipkami projdete země jednu po druhé.")}`);
    $("#nato-joined").querySelectorAll("button").forEach(button => {
      button.setAttribute("aria-pressed", String(Number(button.dataset.year) === year));
      button.classList.toggle("ahead", Number(button.dataset.year) > year);
    });
    $("#nato-later-key").hidden = !layout.groups.some(group => !group.joined);
    $("#nato-table-title").textContent = say(`All members in ${year} as a table`, `Všichni členové v roce ${year} v tabulce`);
    $("#nato-table-body").replaceChildren(...entries.map(entry => {
      const row = document.createElement("tr");
      const gdp = observation(entry.item, "gdp_share", year);
      const cells = [name(entry.item), String(entry.item.nato_since), usd(entry.value), percent(entry.value / total * 100, entry.value / total < .01 ? 2 : 1), gdp.fallback ? "—" : readoutFor("gdp_share", gdp)];
      cells.forEach((text, index) => {
        const cell = document.createElement(index ? "td" : "th");
        if (!index) cell.scope = "row";
        cell.textContent = text;
        row.append(cell);
      });
      return row;
    }));
    const gaps = missing.length ? say(`No figure for ${year}: ${missing.map(name).join(", ")}.`, `Za rok ${year} chybí údaj: ${missing.map(name).join(", ")}.`) : "";
    $("#nato-note").textContent = [copy.natoSameSize, gaps, `${copy.icelandOut}.`, current ? $("#blocks-source-break").textContent.replace(/^[^.]*\.\s*/, `${copy.natoSourceBreak} `) : "", copy.wholeUs].filter(Boolean).join(" ");
  }

  function natoTip(id) {
    const layout = natoView.years.get(natoView.year);
    const share = value => percent(value / layout.total * 100, value / layout.total < .01 ? 2 : 1);
    const group = id === "USA" ? {id, entries:layout.entries.filter(entry => entry.code === "USA")} : layout.groups.find(row => row.id === id);
    if (!group) return null;
    if (group.entries.length === 1) {
      const [entry] = group.entries, gdp = observation(entry.item, "gdp_share", layout.year);
      const before = entry.item.nato_since > layout.year;
      return [{head:true, label:`${name(entry.item)} · ${layout.year}`, value:""},
        {label:entry.note || MEASURE_LABEL.current_usd, value:usd(entry.value)},
        {label:copy.ofNato, value:share(entry.value)},
        ...(gdp.value == null || gdp.fallback ? [] : [{label:MEASURE_LABEL.gdp_share, value:readoutFor("gdp_share", gdp)}]),
        {label:before ? say("joins NATO in", "do NATO vstoupí") : copy.since, value:String(entry.item.nato_since)}];
    }
    return [{head:true, label:`${natoLabel(group).name} · ${layout.year}`, value:usd(group.value)}, {label:copy.ofNato, value:share(group.value)},
      ...group.entries.map(entry => ({label:name(entry.item), value:usd(entry.value)}))];
  }

  function bindNatoFields(svg) {
    let index = -1;
    const mark = id => Object.entries(natoView.nodes.cells).forEach(([key, cell]) => cell.classList.toggle("dimmed", Boolean(id) && key !== id));
    const clear = () => { mark(null); hideTooltip(); };
    const read = event => {
      const id = event.target.closest?.("[data-id]")?.dataset.id, rows = id && natoTip(id);
      if (!rows) return clear();
      mark(id); showTooltip(event, rows);
    };
    svg.addEventListener("pointermove", read);
    svg.addEventListener("pointerdown", read);
    svg.addEventListener("pointerleave", event => { if (event.pointerType !== "touch") clear(); });
    svg.addEventListener("blur", clear);
    const pick = id => { if (byCode(id)) selectCountry(id, true); };
    svg.addEventListener("click", event => pick(event.target.closest?.("[data-id]")?.dataset.id));
    svg.addEventListener("keydown", event => {
      if (event.key === "Escape") return clear();
      const ids = ["USA", ...natoView.years.get(natoView.year).groups.map(group => group.id)];
      if (event.key === "Enter" && ids[index]) return pick(ids[index]);
      const next = {ArrowRight:index + 1, ArrowDown:index + 1, ArrowLeft:index - 1, ArrowUp:index - 1, Home:0, End:ids.length - 1}[event.key];
      if (next == null) return;
      event.preventDefault();
      index = Math.min(Math.max(next, 0), ids.length - 1);
      const box = natoView.nodes.cells[ids[index]].getBoundingClientRect();
      mark(ids[index]); showTooltip({clientX:box.left + box.width / 2, clientY:box.top + box.height / 2}, natoTip(ids[index]));
    });
  }

  function toggleNatoPlay() {
    const button = $("#nato-play"), last = viewYears.at(-1);
    const stop = () => { clearInterval(natoView.playing); natoView.playing = null; button.setAttribute("aria-pressed", "false"); button.firstElementChild.textContent = copy.playLabel; };
    if (natoView.playing) return stop();
    if (natoView.year >= last) showNatoYear(viewYears[0]);
    button.setAttribute("aria-pressed", "true");
    button.firstElementChild.textContent = copy.pauseLabel;
    natoView.playing = setInterval(() => {
      showNatoYear(natoView.year + 1);
      if (natoView.year >= last) stop();
    }, 850);
  }

  function setupNato() {
    solveNato();
    const input = $("#nato-year");
    input.min = String(viewYears[0]); input.max = String(viewYears.at(-1));
    input.addEventListener("input", () => { if (natoView.playing) toggleNatoPlay(); showNatoYear(Number(input.value)); });
    $("#nato-play").addEventListener("click", toggleNatoPlay);
    const joins = new Map();
    for (const item of comparison.countries) if (item.nato_member && item.nato_since >= viewYears[0]) joins.set(item.nato_since, [...(joins.get(item.nato_since) || []), name(item)]);
    $("#nato-joined").replaceChildren(...[...joins].sort((a, b) => a[0] - b[0]).map(([year, names]) => {
      const button = document.createElement("button");
      button.type = "button"; button.dataset.year = String(year);
      const when = document.createElement("strong"); when.textContent = String(year);
      const who = document.createElement("span"); who.textContent = names.sort((a, b) => a.localeCompare(b, locale)).join(", ");
      button.append(when, who);
      button.addEventListener("click", () => { if (natoView.playing) toggleNatoPlay(); showNatoYear(year); });
      return button;
    }));
    const shares = comparison.years.map(year => natoView.years.get(year)).filter(Boolean);
    const top = shares.reduce((best, row) => row.american / row.total > best.american / best.total ? row : best, shares[0]);
    $("#nato-intro").textContent = `${copy.natoIntro} ${say(`The American part was largest in ${top.year}, at ${percent(top.american / top.total * 100, 1)}.`, `Největší byl americký díl v roce ${top.year}: ${percent(top.american / top.total * 100, 1)}.`)}`.replaceAll(" %", "\u00a0%");
    buildNatoCircle();
    showNatoYear(viewYears.at(-1), false);
  }
  function resizeNato() {
    if (Math.min(720, innerWidthOf($("#nato-circle"))) === natoView.size) return;
    cancelAnimationFrame(natoView.frame);
    buildNatoCircle();
    showNatoYear(natoView.year, false);
  }

  /* --------------------------------------------------------------- ranking */
  function renderModes(host, measures, current, onPick) {
    host.replaceChildren(...measures.map(measure => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = MEASURE_LABEL[measure];
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(measure === current));
      button.addEventListener("click", () => onPick(measure));
      return button;
    }));
  }

  const bandOf = value => value >= comparison.commitments.nato_core_pct_gdp_2035 ? "reached"
    : value >= comparison.commitments.legacy_nato_floor_pct_gdp ? "floor" : "below";

  function rankingRow(item, measure, scale, cap) {
    const point = observation(item, measure, state.year);
    const {value} = point;
    const row = document.createElement("button");
    row.type = "button";
    row.className = `defense-rank-row${item.nato_member ? " nato" : ""}${item.code === state.code ? " selected" : ""}`;
    row.dataset.code = item.code;
    if (measure === "gdp_share" && item.nato_member && value != null) row.classList.add(bandOf(value));
    const identity = document.createElement("span");
    identity.className = "defense-rank-name";
    const flagImage = document.createElement("img");
    flagImage.src = `../../assets/flags/${item.flag}.svg`;
    flagImage.alt = "";
    const text = document.createElement("span"); text.textContent = name(item);
    const code = document.createElement("small"); code.textContent = item.code;
    identity.append(flagImage, text, code);
    const track = document.createElement("span");
    track.className = "defense-rank-track";
    const fill = document.createElement("i");
    const over = cap && value != null && value > cap;
    fill.style.width = `${Math.min(100, (value || 0) / scale * 100)}%`;
    if (value > 0) fill.classList.add("nonzero");
    if (over) fill.classList.add("over");
    track.append(fill);
    if (measure === "gdp_share") {
      const benchmark = comparison.commitments.legacy_nato_floor_pct_gdp;
      const tick = document.createElement("b");
      tick.className = "defense-target-tick";
      tick.style.left = `${benchmark / scale * 100}%`;
      tick.setAttribute("aria-hidden", "true");
      const goal = document.createElement("b");
      goal.className = "defense-goal-tick";
      goal.style.left = `${comparison.commitments.nato_core_pct_gdp_2035 / scale * 100}%`;
      goal.setAttribute("aria-hidden", "true");
      track.append(tick, goal);
    }
    const readout = document.createElement("strong");
    readout.textContent = readoutFor(measure, point);
    if (point.note && value != null) {
      readout.title = `${point.year} · ${point.note}`;
      if (!isOutlook(state.year)) readout.classList.add("flagged");
    }
    row.append(identity, track, readout);
    const show = event => showTooltip(event, countryTooltip(item, state.year));
    row.addEventListener("pointermove", show);
    row.addEventListener("pointerleave", hideTooltip);
    row.addEventListener("focus", event => show({clientX:row.getBoundingClientRect().left + 120, clientY:row.getBoundingClientRect().top}));
    row.addEventListener("blur", hideTooltip);
    row.addEventListener("click", () => selectCountry(item.code, true));
    return row;
  }

  function renderRanking() {
    const measure = state.measure;
    const cap = CAP[measure];
    const values = comparison.countries.map(item => observation(item, measure, state.year).value).filter(value => value != null);
    const scale = cap || Math.max(...values) || 1;
    const sort = (a, b) => (observation(b, measure, state.year).value ?? -1) - (observation(a, measure, state.year).value ?? -1);
    const host = $("#defense-comparison-chart");
    host.replaceChildren();
    for (const [title, members] of [
      [copy.natoMembers, comparison.countries.filter(item => item.nato_member).sort(sort)],
      [copy.otherCountries, comparison.countries.filter(item => !item.nato_member).sort(sort)],
    ]) {
      const group = document.createElement("section");
      group.className = "defense-rank-group";
      const header = document.createElement("header");
      const left = document.createElement("span"); left.textContent = title;
      const right = document.createElement("span"); right.textContent = MEASURE_LABEL[measure];
      header.append(left, right);
      const rows = members.map(item => rankingRow(item, measure, scale, cap));
      if (measure === "gdp_share") group.append(header, scaleLabels(scale), ...rows);
      else group.append(header, ...rows);
      host.append(group);
      if (members[0].nato_member) { foldRows(rows, members, measure); group.append(more); }
    }
    renderRankingText(measure);
    const capped = cap && values.some(value => value > cap);
    $("#comparison-note").textContent = [measure === "gdp_share" ? `${copy.benchmarkNote} ${copy.goalRankNote}` : "", isOutlook(state.year) ? copy.outlookNote : "",
      capped ? copy.axisCapped : "", copy.noArmy].filter(Boolean).join(" ");
    renderRankingMeta();
  }

  function scaleLabels(scale) {
    const row = document.createElement("div");
    row.className = "defense-rank-scale";
    row.setAttribute("aria-hidden", "true");
    const track = document.createElement("span");
    for (const [value, text, kind] of [
      [comparison.commitments.legacy_nato_floor_pct_gdp, copy.oldTarget, "old"],
      [comparison.commitments.nato_core_pct_gdp_2035, copy.newGoal, "goal"],
    ]) {
      const mark = document.createElement("b");
      mark.className = kind;
      mark.style.left = `${value / scale * 100}%`;
      const words = document.createElement("small"); words.textContent = ` ${text}`;
      mark.append(percent(value, value % 1 ? 1 : 0), words);
      track.append(mark);
    }
    row.append(track);
    return row;
  }

  // On a phone the 32 members fold to the top, the chosen country and those below 2%.
  const more = $("#ranking-more");
  function foldRows(rows, members, measure) {
    let gap = false;
    rows.forEach((row, index) => {
      const value = observation(members[index], measure, state.year).value;
      const keep = index < 5 || members[index].code === state.code || (measure === "gdp_share" && value != null && bandOf(value) === "below" && index >= rows.length - 3);
      row.classList.toggle("folds", !keep);
      row.classList.toggle("after-gap", keep && gap);
      gap = !keep;
    });
    $("#defense-comparison-chart").classList.toggle("expanded", state.rankingOpen);
    more.textContent = state.rankingOpen ? copy.showFewer : say(`Show all ${rows.length} members`, `Zobrazit všech ${rows.length} členů`);
    more.setAttribute("aria-expanded", String(state.rankingOpen));
  }

  function renderRankingText(measure) {
    const current = isOutlook(state.year);
    const members = comparison.countries.filter(item => item.nato_member)
      .map(item => ({item, point:observation(item, measure, state.year)})).filter(row => row.point.value != null)
      .sort((a, b) => b.point.value - a.point.value);
    const {legacy_nato_floor_pct_gdp:floor, nato_core_pct_gdp_2035:core} = comparison.commitments;
    const count = limit => members.filter(row => row.point.value >= limit).length;
    const atFloor = count(floor), atCore = count(core);
    let title;
    if (measure !== "gdp_share") {
      const top = members[0];
      title = say(`${MEASURE_LABEL[measure]}: ${name(top.item)} ranks highest in NATO with ${readoutFor(measure, top.point)}`,
        `${MEASURE_LABEL[measure]}: nejvýš z členů NATO je ${name(top.item)}, ${readoutFor(measure, top.point)}`);
    } else if (current) {
      const reach = atCore === 1 ? "země" : atCore > 1 && atCore < 5 ? "země" : "zemí";
      title = say(`${atFloor} of ${members.length} NATO members spend at least 2% of GDP on defense in ${state.year}; ${atCore} reach 3.5%`,
        `${atFloor} z ${members.length} členů NATO dává v roce ${state.year} na obranu alespoň 2 % HDP, na 3,5 % dosáhne ${atCore} ${reach}`);
    } else title = say(`In ${state.year}, ${atFloor} of ${members.length} of today's NATO members spent at least 2% of GDP on the military`,
      `V roce ${state.year} dalo na armádu alespoň 2 % HDP ${atFloor} z ${members.length} dnešních členů NATO`);
    $("#ranking-title").textContent = title.replaceAll(" %", "\u00a0%");

    const share = measure === "gdp_share";
    $("#ranking-lines").hidden = !share;
    $("#ranking-bands").hidden = !share;
    renderBasis("#ranking-basis", {gdp_share:copy.tGdp, current_usd:copy.tAbs, per_capita:copy.tCapita, govt_share:copy.tGovt}[measure],
      share ? (current ? copy.pShareNato : copy.pShare) : measure === "govt_share" ? copy.pShare
        : measure === "current_usd" ? (current ? copy.pCurrent2026 : copy.pCurrent) : current ? copy.pCapita2026 : copy.pCapita,
      !current ? copy.sSipri : measure === "govt_share" ? copy.sGovt2026 : measure === "per_capita" ? copy.sCapita2026 : copy.sOutlookRank);

    const item = byCode(state.code);
    const point = key => observation(item, key, state.year);
    const gdp = point("gdp_share");
    const facts = [gdp.value == null ? "" : say(`${readoutFor("gdp_share", gdp)} of GDP`, `${readoutFor("gdp_share", gdp)} HDP`),
      point("current_usd").value == null ? "" : readoutFor("current_usd", point("current_usd")),
      point("per_capita").value == null ? "" : `${readoutFor("per_capita", point("per_capita"))} ${copy.perPerson}`].filter(Boolean).join(", ");
    let verdict = "";
    if (!item.nato_member) verdict = copy.outsideNato;
    else if (gdp.value === 0) verdict = `${copy.icelandOut}.`;
    else if (gdp.value != null && state.year >= 2025) {
      const distance = Math.round((gdp.value - core) * 100) / 100;
      const size = number(Math.abs(distance), 2);
      verdict = distance === 0 ? say("That is exactly the 2035 goal of 3.5%.", "To je přesně cíl 3,5 % pro rok 2035.")
        : distance > 0 ? say(`That is ${size} percentage points above the 2035 goal of 3.5%.`, `To je ${size} procentního bodu nad cílem 3,5 % pro rok 2035.`)
        : say(`That is ${size} percentage points below the 2035 goal of 3.5%.`, `To je ${size} procentního bodu pod cílem 3,5 % pro rok 2035.`);
    }
    const strong = document.createElement("strong"); strong.textContent = `${name(item)}, ${state.year}: `;
    const link = document.createElement("a"); link.href = "#country-detail"; link.textContent = copy.toDetail;
    $("#ranking-answer").replaceChildren(strong, `${facts || "—"}. ${verdict} `, link);
  }

  // The full table for the chosen year: every country, every measure, with its price basis and source.
  function downloadRanking() {
    const current = isOutlook(state.year);
    const cell = value => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const rows = [["country_code", "country", "nato_member", "measure", "unit", "value", "value_year", "source"]];
    for (const item of comparison.countries) for (const measure of MEASURES) {
      const point = observation(item, measure, state.year);
      const fresh = current && !point.fallback;
      rows.push([item.code, name(item), item.nato_member ? 1 : 0, measure,
        measure === "current_usd" ? "million USD, current prices" : measure === "per_capita" ? (fresh ? "USD per person, current prices" : "USD per person, constant 2024 prices")
          : measure === "gdp_share" ? "% of GDP" : "% of government spending",
        point.value ?? "", point.value == null ? "" : point.year,
        point.value == null ? "" : fresh ? (outlook.countries[item.code].sources || []).map(source => source.url).join(" ") || point.note : comparison.source.url]);
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(row => row.map(cell).join(",")).join("\n")], {type:"text/csv"}));
    link.download = `defense-spending-${state.year}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function renderRankingMeta() {
    const nato = aggregate("nato_total"), europe = aggregate("nato_europe_canada");
    const gdp = item => formatMeasure("gdp_share", isOutlook(state.year)
      ? outlookAggregate(item.id, "gdp_share") : valueAt(item, "gdp_share", state.year));
    $("#ranking-meta").replaceChildren(...[
      {value:String(state.year), label:copy.yearLabel},
      {value:gdp(nato), label:`${copy.natoLabel} · ${copy.mGdp}`},
      {value:gdp(europe), label:`${copy.natoNoUSShort} · ${copy.mGdp}`},
      state.year >= 2025 ? {value:percent(comparison.commitments.nato_core_pct_gdp_2035, 1), label:copy.goalLabel}
        : {value:percent(comparison.commitments.legacy_nato_floor_pct_gdp, 0), label:copy.benchmarkLabel},
    ].map(cell => {
      const box = document.createElement("div");
      const value = document.createElement("strong"); value.textContent = cell.value;
      const text = document.createElement("span"); text.textContent = cell.label;
      box.append(value, text);
      return box;
    }));
  }

  /* ------------------------------------------------------------ trajectory */
  function trajectorySeries() {
    const measure = state.trajectory;
    const series = [
      {id:"nato_total", label:label(aggregate("nato_total")), colour:BLOC_COLOUR.nato, values:aggregate("nato_total").series[measure], dash:""},
      {id:"nato_europe_canada", label:label(aggregate("nato_europe_canada")), colour:BLOC_COLOUR.nato, values:aggregate("nato_europe_canada").series[measure], dash:"7 5"},
      {id:"CHN", label:name(byCode("CHN")), colour:BLOC_COLOUR.china, values:byCode("CHN").series[measure], dash:""},
      {id:"RUS", label:name(byCode("RUS")), colour:BLOC_COLOUR.russia, values:byCode("RUS").series[measure], dash:""},
      {id:"UKR", label:name(byCode("UKR")), colour:BLOC_COLOUR.ukraine, values:byCode("UKR").series[measure], dash:""},
    ];
    const selected = byCode(state.code);
    if (selected && !series.some(line => line.id === selected.code)) {
      series.push({id:selected.code, label:`${name(selected)} · ${copy.selectedCountry}`, end:name(selected), colour:"#171918", values:selected.series[measure], dash:"2 4"});
    }
    const hidden = state.hidden[measure];
    return series.map(line => ({...line, hidden:hidden.has(line.id)}));
  }

  function renderTrajectory() {
    const series = trajectorySeries();
    const visible = series.filter(line => !line.hidden);
    const years = comparison.years;
    const host = $("#defense-trajectory");
    const W = innerWidthOf(host), narrow = W < 620;
    const H = narrow ? 300 : 380, pad = {l:state.trajectory === "gdp_share" ? 46 : lang === "en" ? 66 : 84, r:narrow ? 14 : 168, t:22, b:34};
    const peak = Math.max(...visible.flatMap(line => line.values.filter(Number.isFinite)), 1);
    // A last gridline far above the highest line would leave an empty band, so the axis ends just over the peak.
    const allTicks = axisTicks(peak), roomy = allTicks.at(-1) > peak * 1.12;
    const gridValues = roomy ? allTicks.slice(0, -1) : allTicks;
    const maxY = roomy ? Math.max(peak * 1.04, gridValues.at(-1)) : allTicks.at(-1);
    const x = year => pad.l + (year - years[0]) / (years.at(-1) - years[0]) * (W - pad.l - pad.r);
    const y = value => pad.t + (maxY - value) / maxY * (H - pad.t - pad.b);
    const axisLabel = value => state.trajectory === "gdp_share" ? percent(value, 0) : value === 0 ? say("$0", "0 $") : usd(value);

    const parts = [];
    for (const value of gridValues) {
      parts.push(`<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${y(value).toFixed(1)}" y2="${y(value).toFixed(1)}"></line>`);
      parts.push(`<text class="axis" x="${pad.l - 10}" y="${(y(value) + 4).toFixed(1)}" text-anchor="end">${esc(axisLabel(value))}</text>`);
    }
    for (const year of yearTicks(years, narrow)) {
      parts.push(`<text class="axis" x="${x(year).toFixed(1)}" y="${H - 11}" text-anchor="middle">${year}</text>`);
    }
    // Names at the line ends; close ends are pushed apart so no two names overlap.
    if (!narrow) {
      let last = -Infinity;
      visible.map(line => ({line, at:y(line.values.at(-1))})).filter(row => Number.isFinite(row.line.values.at(-1)))
        .sort((a, b) => a.at - b.at).forEach(({line, at}) => {
          last = Math.max(at + 4, last + 15);
          parts.push(`<text class="traj-end" x="${W - pad.r + 9}" y="${last.toFixed(1)}" fill="${line.colour}">${esc(line.end || line.label)}</text>`);
        });
    }
    for (const line of visible) {
      let path = "", open = false;
      line.values.forEach((value, index) => {
        if (!Number.isFinite(value)) { open = false; return; }
        path += `${open ? "L" : "M"}${x(years[index]).toFixed(1)},${y(value).toFixed(1)}`;
        open = true;
      });
      if (path) parts.push(`<path class="traj-line" d="${path}" stroke="${line.colour}" stroke-dasharray="${line.dash}"></path>`);
    }
    parts.push(`<g class="traj-cursor off"><line y1="${pad.t}" y2="${H - pad.b}"></line></g>`);
    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="defense-trajectory-svg" role="img" aria-label="${esc(copy.trajectoryTitle)}">${parts.join("")}</svg>`;

    const svg = host.querySelector("svg");
    const cursor = svg.querySelector(".traj-cursor");
    const cursorLine = cursor.querySelector("line");
    bindYears(svg, years, x, W, (year, event) => {
      const index = yearIndex(year);
      cursor.classList.remove("off");
      cursorLine.setAttribute("x1", x(year)); cursorLine.setAttribute("x2", x(year));
      cursor.querySelectorAll("circle").forEach(node => node.remove());
      for (const line of visible) {
        const value = line.values[index];
        if (!Number.isFinite(value)) continue;
        const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        dot.setAttribute("cx", x(year)); dot.setAttribute("cy", y(value)); dot.setAttribute("r", 5);
        dot.setAttribute("fill", line.colour);
        cursor.append(dot);
      }
      showTooltip(event, [{head:true, label:String(year), value:""}, ...visible
        .map(line => ({colour:line.colour, label:line.label, value:formatMeasure(state.trajectory, line.values[index])}))
        .sort((a, b) => (b.value === "—") - (a.value === "—"))]);
    }, () => { cursor.classList.add("off"); hideTooltip(); });

    const constant = state.trajectory === "constant_usd";
    const base = aggregate("nato_total").complete_from, end = years.at(-1);
    const nato = aggregate("nato_total"), china = byCode("CHN"), russia = byCode("RUS");
    const times = item => number(valueAt(item, "constant_usd", end) / valueAt(item, "constant_usd", base), 1);
    const part = (item, year) => percent(valueAt(item, "gdp_share", year), 1);
    $("#trajectory-title").textContent = (constant
      ? say(`After inflation, China spent ${times(china)} times as much in ${end} as in ${base}, Russia ${times(russia)} times, NATO members ${times(nato)} times`,
        `Mezi lety ${base} a ${end} vzrostly výdaje Číny po odečtení inflace na ${times(china)}násobek, Ruska na ${times(russia)}násobek a členů NATO na ${times(nato)}násobek`)
      : say(`NATO members spent ${part(nato, end)} of their GDP on the military in ${end} and ${part(nato, base)} in ${base}; Russia went from ${part(russia, base)} to ${part(russia, end)}`,
        `Členové NATO vydali v roce ${end} na armádu ${part(nato, end)} HDP, v roce ${base} ${part(nato, base)}; Rusko přešlo z ${part(russia, base)} na ${part(russia, end)}`)).replaceAll(" %", "\u00a0%");
    $("#trajectory-intro").textContent = constant ? copy.trajIntroConst : copy.trajIntroGdp;
    renderBasis("#trajectory-basis", constant ? copy.tConst : copy.tGdp, constant ? copy.pConstant : copy.pShare, copy.sTrajectory);

    const legend = $("#trajectory-legend");
    legend.replaceChildren(...series.map(line => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `traj-key${line.hidden ? " off" : ""}`;
      button.setAttribute("aria-pressed", String(!line.hidden));
      const key = document.createElement("i");
      key.style.background = line.dash
        ? `repeating-linear-gradient(90deg, ${line.colour} 0 5px, transparent 5px 9px)`
        : line.colour;
      const text = document.createElement("span"); text.textContent = line.label;
      button.append(key, text);
      button.addEventListener("click", () => {
        const hidden = state.hidden[state.trajectory];
        hidden.has(line.id) ? hidden.delete(line.id) : hidden.add(line.id);
        renderTrajectory();
      });
      return button;
    }));
    const off = series.filter(line => line.hidden).map(line => line.label);
    $("#trajectory-note").textContent = `${copy.trajectoryNote} ${copy.completeFrom} ${aggregate("nato_total").complete_from}.`
      + (off.length ? ` ${copy.hiddenSeries} ${off.join(", ")}.` : "");
  }

  /* -------------------------------------------------- the American share */
  // A 100% stacked area: the alliance's whole military budget split between the United States
  // and the other members, year by year. The question is the split, so the axis runs 0–100.
  function renderUsShare() {
    const years = comparison.years;
    const nato = aggregate("nato_total").series.current_usd;
    const us = byCode("USA").series.current_usd;
    const rows = years.map((year, index) => {
      const total = nato[index], american = us[index];
      return Number.isFinite(total) && Number.isFinite(american) && total > 0
        ? {year, total, american, others:total - american, share:american / total * 100} : null;
    }).filter(Boolean);
    if (rows.length < 2) return;

    const host = $("#defense-share");
    const W = innerWidthOf(host), narrow = W < 620;
    const H = narrow ? 300 : 400, pad = {l:narrow ? 46 : 56, r:narrow ? 14 : 26, t:22, b:34};
    const x = year => pad.l + (year - rows[0].year) / (rows.at(-1).year - rows[0].year) * (W - pad.l - pad.r);
    const y = value => pad.t + (100 - value) / 100 * (H - pad.t - pad.b);
    // The other members hold the floor and the United States sits on top of them.
    const seam = row => 100 - row.share;
    const boundary = rows.map((row, index) => `${index ? "L" : "M"}${x(row.year).toFixed(1)},${y(seam(row)).toFixed(1)}`).join("");
    const parts = [
      `<path class="share-area others" d="${boundary} L${x(rows.at(-1).year)},${H - pad.b} L${x(rows[0].year)},${H - pad.b} Z"></path>`,
      `<path class="share-area us" d="${boundary} L${x(rows.at(-1).year)},${pad.t} L${x(rows[0].year)},${pad.t} Z"></path>`,
      `<path class="share-line" d="${boundary}"></path>`,
    ];
    for (const ratio of [0, 25, 50, 75, 100]) {
      parts.push(`<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${y(ratio).toFixed(1)}" y2="${y(ratio).toFixed(1)}"></line>`);
      parts.push(`<text class="axis" x="${pad.l - 10}" y="${(y(ratio) + 4).toFixed(1)}" text-anchor="end">${esc(percent(ratio, 0))}</text>`);
    }
    for (const year of yearTicks(rows.map(row => row.year), narrow)) {
      parts.push(`<text class="axis" x="${x(year).toFixed(1)}" y="${H - 11}" text-anchor="middle">${year}</text>`);
    }
    parts.push(`<text class="share-name" x="${pad.l + 16}" y="${(y(62.5) + 5).toFixed(1)}">${esc(copy.usSpendLabel)}</text>`,
      `<text class="share-name dark" x="${pad.l + 16}" y="${(y(12.5) + 5).toFixed(1)}">${esc(copy.othersLabel)}</text>`);
    // The two readings people look for are printed on the line: the highest year and the latest one.
    const high = rows.reduce((best, row) => row.share > best.share ? row : best, rows[0]);
    for (const row of new Set([high, rows.at(-1)])) {
      parts.push(`<circle class="share-point" cx="${x(row.year).toFixed(1)}" cy="${y(seam(row)).toFixed(1)}" r="4.5"></circle>`,
        `<text class="share-value" x="${(x(row.year) - (row === high ? 0 : 5)).toFixed(1)}" y="${(y(seam(row)) - 12).toFixed(1)}" text-anchor="end">${narrow ? "" : `${row.year}: `}${esc(percent(row.share, 1))}</text>`);
    }
    parts.push(`<g class="traj-cursor off"><line y1="${pad.t}" y2="${H - pad.b}"></line></g>`);
    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="defense-share-svg" role="img" aria-label="${esc(copy.shareTitle)}">${parts.join("")}</svg>`;

    const svg = host.querySelector("svg");
    const cursor = svg.querySelector(".traj-cursor");
    bindYears(svg, rows.map(row => row.year), x, W, (year, event) => {
      const row = rows.find(item => item.year === year);
      cursor.classList.remove("off");
      cursor.querySelector("line").setAttribute("x1", x(row.year));
      cursor.querySelector("line").setAttribute("x2", x(row.year));
      cursor.querySelectorAll("circle").forEach(node => node.remove());
      const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      dot.setAttribute("cx", x(row.year)); dot.setAttribute("cy", y(seam(row))); dot.setAttribute("r", 5);
      dot.setAttribute("fill", US_COLOUR);
      cursor.append(dot);
      showTooltip(event, [
        {head:true, label:String(row.year), value:""},
        {colour:US_COLOUR, label:copy.usShareLabel, value:percent(row.share, 1)},
        {colour:US_COLOUR, label:copy.usSpendLabel, value:usd(row.american)},
        {colour:NATO_FILL.member, label:copy.othersLabel, value:usd(row.others)},
        {label:copy.natoLabel, value:usd(row.total)},
      ]);
    }, () => { cursor.classList.add("off"); hideTooltip(); });

    const latest = rows.at(-1), first = rows[0];
    const peak = rows.reduce((best, row) => row.share > best.share ? row : best, rows[0]);
    $("#share-meta").replaceChildren(...[
      {value:percent(latest.share, 1), label:`${copy.usShareLabel} · ${latest.year}`},
      {value:percent(peak.share, 1), label:`${copy.shareHigh} · ${peak.year}`},
      {value:percent(first.share, 1), label:`${copy.usShareLabel} · ${first.year}`},
      {value:usd(latest.total - latest.american), label:`${copy.othersLabel} · ${latest.year}`},
    ].map(cell => {
      const box = document.createElement("div");
      const value = document.createElement("strong"); value.textContent = cell.value;
      const text = document.createElement("span"); text.textContent = cell.label;
      box.append(value, text);
      return box;
    }));
    $("#share-legend").replaceChildren(...[
      [US_COLOUR, copy.usSpendLabel, usd(latest.american)],
      [NATO_FILL.member, copy.othersLabel, usd(latest.others)],
    ].map(([colour, text, value]) => {
      const key = document.createElement("div");
      key.className = "share-key";
      const swatch = document.createElement("i"); swatch.style.background = colour;
      const label_ = document.createElement("span"); label_.textContent = text;
      const amount = document.createElement("strong"); amount.textContent = value;
      key.append(swatch, label_, amount);
      return key;
    }));
    const before = rows.at(-2);
    const down = latest.share < before.share;
    $("#share-title").textContent = say(`The United States made up ${percent(latest.share, 1)} of NATO members' military spending in ${latest.year}, ${down ? "down" : "up"} from ${percent(before.share, 1)} in ${before.year}`,
      `V roce ${latest.year} tvořily Spojené státy ${percent(latest.share, 1)} vojenských výdajů členů NATO, v roce ${before.year} to bylo ${percent(before.share, 1)}`).replaceAll(" %", "\u00a0%");
    renderBasis("#share-basis", copy.shareTopic, copy.pCurrent, copy.sSipriShare);
    const total2026 = outlookAggregate("nato_total", "current_usd"), us2026 = outlook?.countries?.USA?.measures?.current_usd;
    const nextYear = total2026 && us2026 ? say(` NATO's own estimates give ${percent(us2026 / total2026 * 100, 1)} for ${outlook.year}. They count spending differently, so the chart stops in ${latest.year}.`,
      ` Podle odhadů samotného NATO je to za rok ${outlook.year} ${percent(us2026 / total2026 * 100, 1)}. NATO počítá výdaje jinak, proto graf končí rokem ${latest.year}.`) : "";
    $("#share-note").textContent = `${copy.wholeUs}${nextYear} ${copy.trajectoryNote}`;
  }

  /* ---------------------------------------------------- country detail rows */
  function trendChart(item) {
    const years = comparison.years;
    const values = item.series.gdp_share;
    const points = years.map((year, index) => [year, values[index]]).filter(([, value]) => Number.isFinite(value));
    if (points.length < 2) return `<p class="defense-empty">—</p>`;
    const W = innerWidthOf($("#defense-trend")), narrow = W < 620;
    const H = narrow ? 240 : 300, pad = {l:narrow ? 44 : 58, r:narrow ? 16 : 24, t:25, b:35};
    const gridValues = axisTicks(Math.max(4, ...points.map(row => row[1])));
    const maxY = gridValues.at(-1);
    const x = year => pad.l + (year - points[0][0]) / (points.at(-1)[0] - points[0][0]) * (W - pad.l - pad.r);
    const y = value => pad.t + (maxY - value) / maxY * (H - pad.t - pad.b);
    const line = points.map((row, index) => `${index ? "L" : "M"}${x(row[0]).toFixed(1)},${y(row[1]).toFixed(1)}`).join(" ");
    const area = `${line} L${x(points.at(-1)[0])},${H - pad.b} L${x(points[0][0])},${H - pad.b} Z`;
    const grid = gridValues.map(value => {
      return `<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${y(value)}" y2="${y(value)}"></line><text x="${pad.l - 9}" y="${y(value) + 4}" text-anchor="end">${percent(value, 0)}</text>`;
    }).join("");
    const goals = !item.nato_member ? "" : [
      [comparison.commitments.legacy_nato_floor_pct_gdp, copy.oldTarget, "old"], [comparison.commitments.nato_core_pct_gdp_2035, copy.newGoal, "goal"],
    ].map(([value, text, kind]) => ({value, kind, words:`${text[0].toUpperCase() + text.slice(1)}: ${percent(value, value % 1 ? 1 : 0)}`})).map(({value, kind, words}) => {
      // The label sits over its line where the country's own line is furthest away.
      const width = textWidth(words, 700) * 12, base = y(value) - 9;
      const clear = left => Math.min(...points.filter(([year]) => x(year) > left - 14 && x(year) < left + width + 14).map(point => Math.abs(y(point[1]) - base)), 99);
      const spots = Array.from({length:12}, (_, index) => pad.l + 6 + index / 11 * (W - pad.r - pad.l - width - 60));
      const left = spots.reduce((best, spot) => clear(spot) > clear(best) + 1 ? spot : best);
      return {value, kind, words, left};
    }).map(({value, kind, words, left}) => `<line class="trend-goal ${kind}" x1="${pad.l}" x2="${W - pad.r}" y1="${y(value).toFixed(1)}" y2="${y(value).toFixed(1)}"></line><text class="trend-goal-label" x="${left.toFixed(1)}" y="${(y(value) - 5).toFixed(1)}">${esc(words)}</text>`).join("");
    const ticks = [points[0][0], 2000, 2010, 2020, points.at(-1)[0]]
      .filter((value, index, all) => value >= points[0][0] && value <= points.at(-1)[0] && all.indexOf(value) === index)
      .map(value => `<text x="${x(value)}" y="${H - 10}" text-anchor="middle">${value}</text>`).join("");
    const dots = points.map(([year, value]) =>
      `<circle class="trend-dot" cx="${x(year).toFixed(1)}" cy="${y(value).toFixed(1)}" r="9" data-year="${year}" data-value="${value}"></circle>`).join("");
    const [endYear, endValue] = points.at(-1);
    const end = `<circle class="trend-end" cx="${x(endYear).toFixed(1)}" cy="${y(endValue).toFixed(1)}" r="4.5"></circle><text class="trend-value" x="${x(endYear) + 6}" y="${(y(endValue) - 12).toFixed(1)}" text-anchor="end">${esc(percent(endValue, 1))}</text>`;
    return `<svg class="defense-trend-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(name(item))} · ${esc(copy.gdpShare)}"><path class="area" d="${area}"></path>${grid}<path class="line" d="${line}"></path>${goals}${ticks}${end}${dots}</svg>`;
  }

  function renderLines(item) {
    const budget = detail.countries.find(row => row.code === item.code)?.budget;
    const section = $("#budget-lines");
    section.hidden = !budget;
    $('.deep-topic-rail a[href="#budget-lines"]').hidden = !budget;
    if (!budget) return;
    const query = state.search.trim().toLocaleLowerCase(lang);
    const rows = budget.items.filter(row => !query || [row.id, row.parent, row.label_native, row.label_en, row.classification]
      .some(value => String(value || "").toLocaleLowerCase(lang).includes(query)));
    const factor = billions(budget);
    $("#line-count").textContent = `${rows.length} / ${budget.item_count}`;
    $("#defense-lines-body").innerHTML = rows.length
      ? rows.map(row => `<tr><td>${esc((lang === "en" && row.label_en) || row.label_native)}</td><td>${esc(row.parent)}</td><td>${esc(row.classification || row.subfunction || "—")}</td><td>${number(row.amount * factor, Math.abs(row.amount * factor) < 1 ? 3 : 1)} ${esc(say(`${budget.currency} bn`, `mld. ${budget.currency}`))}</td><td>${esc(row.id)}</td></tr>`).join("")
      : `<tr><td colspan="5" class="defense-empty">${esc(copy.noLines)}</td></tr>`;
    renderBudgetGroups(item, budget);
    const fund = budget.items.filter(row => /^Anlage 1 Wirtschaftsplan des Sonderverm/.test(row.parent)).reduce((sum, row) => sum + row.amount, 0);
    // The German table does carry the special fund's plan, so the note names its part of the total.
    const single = new Set(budget.items.map(row => row.parent)).size === 1;
    $("#coverage-note").textContent = single ? copy.ownRules : `${fund ? `${copy.specialFund} (${budgetBn(budget, fund * factor)}).` : budget[say("coverage_note_en", "coverage_note_cs")]} ${copy.ownRules}`;
    $("#detail-scope").textContent = `${copy.covers}: ${budget[say("scope_en", "scope_cs")]}.`;
  }

  // Plain names for the largest groups; the budget's own name stays underneath.
  const GROUP_NAMES = {
    "Operation and Maintenance":["Operation and maintenance", "Provoz a údržba"],
    "Military Personnel":["Military personnel", "Vojenský personál"],
    "Procurement":["Buying weapons and equipment", "Nákup zbraní a vybavení"],
    "Research, Development, Test, and Evaluation":["Research, development and testing", "Výzkum, vývoj a testování"],
    "National Nuclear Security Administration":["Nuclear security (Department of Energy)", "Jaderná bezpečnost (ministerstvo energetiky)"],
    "Military Construction":["Military construction", "Vojenské stavby"],
    "Anlage 1 Wirtschaftsplan des Sondervermögens Bundeswehr":["Special fund for the Bundeswehr", "Zvláštní fond Bundeswehru"],
    "Kommandobehörden und Truppen":["Command, troops and their social security", "Velení, vojsko a sociální zabezpečení vojáků"],
    "Militärische Beschaffungen":["Military procurement", "Vojenské nákupy"],
    "Unterbringung":["Accommodation", "Ubytování"],
    "Bundeswehrverwaltung":["Administration, universities and chaplaincy", "Správa, univerzity a duchovní služba"],
    "Materialerhaltung der Bundeswehr":["Equipment maintenance", "Údržba techniky"],
    "Soutien de la politique de la défense":["Support of defense policy, including pay", "Podpora obranné politiky včetně platů"],
    "Équipement des forces":["Equipping the forces", "Vybavení ozbrojených sil"],
    "Préparation et emploi des forces":["Preparing and deploying the forces", "Příprava a nasazení sil"],
    "Environnement et prospective de la politique de défense":["Defense outlook and environment", "Prostředí a výhled obranné politiky"],
  };
  // The source prints some titles with their code in quotes: Bundeswehr" (1491)".
  const ownName = parent => parent.split(" / ").at(-1).replace(/"\s*\(\d+\)"?/, "");
  function groupName(parent) {
    const own = ownName(parent);
    const key = Object.keys(GROUP_NAMES).find(start => own.startsWith(start));
    return key ? GROUP_NAMES[key][lang === "en" ? 0 : 1] : own;
  }

  function renderBudgetGroups(item, budget) {
    const factor = billions(budget);
    const sums = new Map();
    for (const row of budget.items) sums.set(row.parent, (sums.get(row.parent) || 0) + row.amount * factor);
    const groups = [...sums].sort((a, b) => b[1] - a[1]);
    const total = budget.total_amount * factor;
    const host = $("#budget-groups");
    const single = groups.length === 1;
    $("#budget-lines-title").textContent = `${single ? say("National defense budget", "Národní rozpočet obrany") : copy.linesTitle}: ${name(item)}, ${budget.period}`;
    $("#lines-details").hidden = single;
    $("#lines-summary").textContent = say(`Show all ${budget.item_count} budget lines`, `Zobrazit všechny rozpočtové řádky (${budget.item_count})`);
    if (single) {
      const text = document.createElement("p");
      const lines = budget.items.map(row => {
        const own = row.label_native, english = lang === "en" && row.label_en && row.label_en !== own ? ` (${row.label_en})` : "";
        return `${own}${english}, ${budgetBn(budget, row.amount * factor)}`;
      }).join("; ");
      text.textContent = say(`The national source we hold gives defense only as a total: ${lines}. It does not say what the money buys.`,
        `Národní zdroj, který máme, uvádí obranu jen souhrnně: ${lines}. Na co peníze jdou, z něj nezjistíme.`);
      host.replaceChildren(text);
      return;
    }
    const top = groups.slice(0, 6), rest = total - top.reduce((sum, [, value]) => sum + value, 0);
    const peak = top[0][1];
    const bar = (title, own, value, parent) => {
      const row = document.createElement(parent ? "button" : "div");
      row.className = "defense-budget-row";
      const words = document.createElement("span"); words.textContent = title;
      if (own && own.toLowerCase() !== title.toLowerCase()) { const small = document.createElement("small"); small.textContent = own; words.append(small); }
      const track = document.createElement("i");
      const fill = document.createElement("b"); fill.style.width = `${Math.max(0, value) / peak * 100}%`;
      track.append(fill);
      const amount = document.createElement("strong"); amount.textContent = budgetBn(budget, value);
      const part = document.createElement("em"); part.textContent = percent(value / total * 100, 1);
      row.append(words, track, amount, part);
      if (parent) {
        row.type = "button";
        row.addEventListener("click", () => {
          state.search = parent;
          $("#defense-line-search").value = parent;
          $("#lines-details").open = true;
          renderLines(item);
          $("#lines-details").scrollIntoView({block:"start"});
        });
      }
      return row;
    };
    const hint = document.createElement("p"); hint.textContent = copy.groupHint;
    host.replaceChildren(...top.map(([parent, value]) => bar(groupName(parent), ownName(parent), value, parent)),
      ...(groups.length > top.length ? [bar(`${copy.otherGroups} (${groups.length - top.length})${groups.slice(6).some(([, value]) => value < 0) ? `, ${copy.net}` : ""}`, "", rest)] : []), hint);
  }

  function renderCountry() {
    const item = byCode(state.code);
    const record = detail.countries.find(row => row.code === state.code);
    const budget = record?.budget;
    const latestYear = item.latest_year;
    markNatoCountry();
    $("#detail-country-name").textContent = name(item);
    if (!budget) { $("#detail-scope").textContent = copy.noBudget; $("#coverage-note").textContent = ""; }

    const labels = {gdp_share:copy.gdpShare, current_usd:MEASURE_LABEL.current_usd, per_capita:copy.perPerson, govt_share:copy.ofGovt};
    const cards = MEASURES.map(measure => {
      const point = observation(item, measure, outlook?.year || latestYear);
      const affiliation = item.nato_member ? `${copy.nato} ${item.nato_since}` : copy.notNato;
      const note = outlook
        ? (point.value == null ? "" : `${point.year} · ${point.note}`)
        : (measure === "gdp_share" ? `${latestYear} · ${affiliation}` : String(latestYear));
      const prices = point.value == null || measure.endsWith("share") ? ""
        : ` · ${measure === "per_capita" && (point.fallback || !outlook) ? copy.prices2024 : copy.currentPrices}`;
      const people = measure === "per_capita" && outlook && point.value != null && !point.fallback ? ` · ${copy.imfPeople}` : "";
      return {label:labels[measure], value:readoutFor(measure, point), note:note + people + prices};
    });
    // Every total is printed in billions, whichever unit the source table uses.
    const totalBn = budget && budget.total_amount * billions(budget);
    if (budget) cards.push(
      {label:copy.nationalBudgetTotal, value:number(totalBn, totalBn >= 1000 ? 0 : 1), note:`${say(`${budget.currency} bn`, `mld. ${budget.currency}`)} · ${copy.currentPrices}`},
      {label:copy.budgetPeriod, value:budget.period, note:`${copy.stage}: ${budget[lang === "en" ? "status_en" : "status_cs"]}`});
    $("#defense-kpis").replaceChildren(...cards.map(card => {
      const article = document.createElement("article");
      const label_ = document.createElement("span"); label_.textContent = card.label;
      const value = document.createElement("strong"); value.textContent = card.value;
      const note = document.createElement("small"); note.textContent = card.note;
      article.append(label_, value, note);
      return article;
    }));

    const facts = ["current_usd", "gdp_share", "per_capita"].map(measure => observation(item, measure, outlook?.year || latestYear));
    const [money, gdpPart, person] = facts;
    const sentence = $("#detail-sentence");
    sentence.hidden = !(money.value > 0) || facts.some(point => point.value == null || point.year !== money.year);
    if (!sentence.hidden) sentence.textContent = say(
      `${name(item)}, ${money.year}: ${usd(money.value)} on defense. That is $${number(gdpPart.value, 2)} of every $100 the economy produces, or ${dollars(person.value)} for each inhabitant.`,
      `${name(item)}, ${money.year}: ${usd(money.value)} na obranu. Je to ${number(gdpPart.value, 2)} $ z každých 100 $, které ekonomika vyprodukuje, neboli ${dollars(person.value)} na každého obyvatele.`);
    $("#trend-latest").textContent = `${formatMeasure("gdp_share", valueAt(item, "gdp_share", latestYear))} · ${latestYear}`;
    $("#defense-trend").innerHTML = trendChart(item);
    $("#defense-trend").querySelectorAll(".trend-dot").forEach(dot => {
      const year = Number(dot.dataset.year);
      dot.addEventListener("pointerenter", event => showTooltip(event, countryTooltip(item, year)));
      dot.addEventListener("pointerdown", event => showTooltip(event, countryTooltip(item, year)));
      dot.addEventListener("pointerleave", event => { if (event.pointerType !== "touch") hideTooltip(); });
    });

    const sources = $("#national-sources");
    const currentSources = outlook?.countries[item.code]?.sources || [];
    sources.replaceChildren(...[...currentSources, ...(budget?.sources || [])].map(source => {
      const link = document.createElement("a");
      link.href = source.url; link.target = "_blank"; link.rel = "noopener";
      link.textContent = `${source.title} ↗`;
      return link;
    }));
    const definition = record?.definition_detail;
    // Kept from the previous page: the two Czech measures next to each other, so nobody
    // reads a NATO-core estimate and a chapter outturn as the same number.
    let definitionNote = $("#definition-note");
    if (!definitionNote) {
      definitionNote = document.createElement("p");
      definitionNote.id = "definition-note";
      definitionNote.className = "defense-definition-note";
      $("#coverage-note").after(definitionNote);
    }
    definitionNote.textContent = definition ? (lang === "en"
      ? `Separate measures: NATO core defence ${definition.nato_latest.year} estimate ${number(definition.nato_latest.total_current_million_czk / 1000, 2)} CZK bn; chapter 307 reported outturn ${definition.chapter_latest.year} ${number(definition.chapter_latest.total / 1e6, 2)} CZK bn. Their definitions and budget stages differ.`
      : `Samostatné ukazatele: odhad jádrových výdajů NATO ${definition.nato_latest.year} ${number(definition.nato_latest.total_current_million_czk / 1000, 2)} mld. Kč; vykázaná skutečnost kapitoly 307 za ${definition.chapter_latest.year} ${number(definition.chapter_latest.total / 1e6, 2)} mld. Kč. Definice i rozpočtová fáze se liší.`) : "";
    definitionNote.hidden = !definition;
    if (definition) sources.insertAdjacentHTML("beforeend",
      `<a href="../../${esc(definition.artifact)}">${lang === "en" ? "Czech NATO categories and chapter outturn (JSON)" : "České kategorie NATO a skutečnost kapitoly (JSON)"} ↗</a><a href="${esc(definition.nato_source.url)}" target="_blank" rel="noopener">NATO 2026 ↗</a><a href="${esc(definition.chapter_source.url)}" target="_blank" rel="noopener">MO 2025 ↗</a>`);
    if (item.source_note) {
      const note = document.createElement("small");
      note.className = "defense-source-note";
      note.textContent = `SIPRI — ${sourceNoteText(item.source_note)}`;
      sources.append(note);
    }

    renderLines(item);
    renderRanking();
    renderTrajectory();
  }

  function sourceNoteText(marker) {
    const symbols = comparison.footnotes.symbols || {};
    const numbered = comparison.footnotes.numbered || {};
    const parts = [];
    for (const character of marker) if (symbols[character]) parts.push(symbols[character]);
    for (const digits of marker.match(/\d+/g) || []) if (numbered[digits]) parts.push(numbered[digits]);
    return parts.join(" ");
  }

  // Where each number comes from, in one table: chart, source, what is counted, prices, years.
  function renderSeriesTable() {
    const sipri = say("Armed forces, defense ministries, paramilitary and space units, pensions, military aid; not civil defense or veterans' benefits",
      "Armáda, ministerstva obrany, polovojenské a kosmické jednotky, penze, vojenská pomoc; ne civilní ochrana a dávky veteránům");
    const rows = [
      [say("Chart", "Graf"), say("Source", "Zdroj"), say("What counts", "Co se počítá"), say("Prices", "Ceny"), say("Years", "Roky")],
      [say("Squares, NATO circle and ranking, NATO members", "Čtverečky, kruh NATO a žebříček, členové NATO"), say("NATO, July 2026", "NATO, červenec 2026"),
        say("Payments of the national government for its own forces, allies and NATO, pensions included; not civil defense", "Platby vlády na vlastní síly, spojence a NATO včetně penzí; ne civilní ochrana"),
        say("Current dollars; share of GDP at 2021 prices", "Běžné dolary; podíl na HDP v cenách roku 2021"), say("2026, estimate", "2026, odhad")],
      [say("Squares and ranking, countries outside NATO", "Čtverečky a žebříček, země mimo NATO"), say("National budgets; SIPRI estimate for Russia; SIPRI 2025 for China", "Národní rozpočty; pro Rusko odhad SIPRI; pro Čínu SIPRI 2025"),
        say("Each country's own scope, so compare with care", "Rozsah podle každé země, srovnávejte opatrně"), say("Current, converted at the IMF April 2026 rate", "Běžné, přepočet kurzem z dubnové predikce MMF 2026"), "2026"],
      [say("Squares, NATO circle, ranking and US share", "Čtverečky, kruh NATO, žebříček a podíl USA"), say("SIPRI, April 2026", "SIPRI, duben 2026"), sipri, say("Current dollars; per person in 2024 dollars", "Běžné dolary; na obyvatele v dolarech roku 2024"), "1990–2025"],
      [say("Over time and country history", "Vývoj a historie země"), say("SIPRI, April 2026", "SIPRI, duben 2026"), sipri, say("Constant 2024 dollars, or share of GDP", "Stálé dolary roku 2024, nebo podíl na HDP"), "1990–2025"],
      [say("National budget", "Národní rozpočet"), say("National budget documents", "Národní rozpočtové dokumenty"), say("The country's own budget rules", "Rozpočtová pravidla dané země"), say("Current, national currency", "Běžné, národní měna"), say("shown with each country", "uvedeno u každé země")],
    ];
    $("#series-table").innerHTML = `<thead><tr>${rows[0].map(cell => `<th scope="col">${esc(cell)}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map(row =>
      `<tr><th scope="row">${esc(row[0])}</th>${row.slice(1).map((cell, index) => `<td data-label="${esc(rows[0][index + 1])}">${esc(cell)}</td>`).join("")}</tr>`).join("")}</tbody>`;
  }

  function renderCaveats() {
    const host = $("#defense-caveats");
    const title = document.createElement("h3");
    title.textContent = copy.caveatsTitle;
    const grid = document.createElement("div");
    grid.className = "defense-caveat-grid";
    for (const [heading, body] of [
      [copy.caveat1Title, copy.exchangeNote], [copy.caveat2Title, copy.caveat2],
      [copy.caveat3Title, copy.caveat3], [copy.caveat4Title, copy.caveat4],
    ]) {
      const article = document.createElement("article");
      const label_ = document.createElement("strong"); label_.textContent = heading;
      const text = document.createElement("p"); text.textContent = body;
      article.append(label_, text);
      grid.append(article);
    }
    host.replaceChildren(title, grid);
  }

  function selectCountry(code, updateUrl = false) {
    if (!byCode(code)) return;
    state.code = code;
    state.search = "";
    $("#defense-line-search").value = "";
    const select = $("#deep-dive-country");
    if (select && select.value !== code) { select.value = code; select.dispatchEvent(new Event("change", {bubbles:true})); }
    else renderCountry();
    if (updateUrl) {
      const url = new URL(location.href);
      url.searchParams.set("code", code);
      url.searchParams.set("lang", lang);
      history.replaceState({}, "", url);
    }
  }

  function syncSelector() {
    const select = $("#deep-dive-country");
    if (![...select.options].some(option => option.value === state.code)) return;
    select.value = state.code;
    $("#deep-dive-country-code").textContent = state.code;
    $("#deep-dive-country-name").textContent = name(byCode(state.code));
    $("#deep-dive-country-profile").href = window.PSDCountryRoutes.href(state.code, lang);
  }

  Promise.all([
    fetch("../../data/defense-comparison.v1.json?v=20260918-blocks").then(response => response.json()),
    fetch("../../data/defense-deep-dive.v1.json").then(response => response.json()),
    fetch("../../data/defense-outlook.v1.json").then(response => response.ok ? response.json() : null).catch(() => null),
  ]).then(([comparisonPayload, detailPayload, outlookPayload]) => {
    comparison = comparisonPayload;
    detail = detailPayload;
    const lastHistoricalYear = comparison.years.at(-1);
    outlook = outlookPayload?.schema_version === "defense-outlook.v1" && outlookPayload.year === lastHistoricalYear + 1
      && outlookPayload.countries && outlookPayload.aggregates ? outlookPayload : null;
    viewYears = outlook ? [...comparison.years, outlook.year] : comparison.years;
    state.year = viewYears.at(-1);
    $("#outlook-sources").hidden = !outlook;
    $("#blocks-source-break").hidden = !outlook;
    // NATO's own 2025 total (July 2026 report, table 2: 1,629,630 million current dollars) sizes the change of source.
    if (outlook) $("#blocks-source-break").textContent = say(
      `The dashed line is a change of source: SIPRI to ${lastHistoricalYear}, NATO and national figures for ${outlook.year}. They count differently. For 2025 SIPRI has ${usd(valueAt(aggregate("nato_total"), "current_usd", 2025))} for NATO members, NATO itself ${usd(1629630)}.`,
      `Čárkovaná čára značí změnu zdroje: do roku ${lastHistoricalYear} SIPRI, za rok ${outlook.year} NATO a národní údaje. Počítají jinak. Za rok 2025 má SIPRI pro členy NATO ${usd(valueAt(aggregate("nato_total"), "current_usd", 2025))}, samo NATO ${usd(1629630)}.`);
    const requested = new URLSearchParams(location.search).get("code")?.toUpperCase();
    state.code = byCode(requested) ? requested : "USA";

    const yearInput = $("#blocks-year");
    yearInput.min = String(viewYears[0]);
    yearInput.max = String(viewYears.at(-1));
    yearInput.value = String(state.year);
    $("#blocks-year-value").textContent = String(state.year);
    yearInput.addEventListener("input", () => setYear(Number(yearInput.value)));
    $("#blocks-play").addEventListener("click", togglePlay);
    $("#blocks-include-us").addEventListener("change", event => { state.includeUS = event.target.checked; renderBlocks(); });
    const pickMeasure = measure => {
      state.measure = measure;
      renderModes($("#ranking-modes"), MEASURES, measure, pickMeasure);
      renderRanking();
    };
    const pickTrajectory = measure => {
      state.trajectory = measure;
      renderModes($("#trajectory-modes"), TRAJECTORY_MEASURES, measure, pickTrajectory);
      renderTrajectory();
    };
    renderModes($("#ranking-modes"), MEASURES, state.measure, pickMeasure);
    renderModes($("#trajectory-modes"), TRAJECTORY_MEASURES, state.trajectory, pickTrajectory);

    const select = $("#deep-dive-country");
    syncSelector();
    select.dispatchEvent(new Event("change", {bubbles:true}));
    select.addEventListener("change", () => { state.code = select.value; syncSelector(); renderCountry(); });
    $("#defense-line-search").addEventListener("input", event => { state.search = event.target.value; renderLines(byCode(state.code)); });
    $("#comparison-source").href = comparison.source.url;
    $("#comparison-source").textContent = `${comparison.source.provider} ↗`;
    $("#nato-source").href = comparison.commitments.source_url;

    renderYearStrip();
    renderCaveats();
    renderSeriesTable();
    renderBlocks();
    setupNato();
    renderUsShare();
    renderCountry();
    let width = innerWidth;
    addEventListener("resize", () => { if (Math.abs(innerWidth - width) < 60) return; width = innerWidth; renderBlocks(); resizeNato(); renderUsShare(); renderCountry(); });
    more.addEventListener("click", () => { state.rankingOpen = !state.rankingOpen; renderRanking(); more.focus({preventScroll:true}); });
    $("#ranking-csv").addEventListener("click", downloadRanking);
    document.addEventListener("pointerdown", event => { if (!event.target.closest("svg, .defense-rank-row")) hideTooltip(); });
  }).catch(error => {
    console.error("defense deep dive", error);
    $("main").insertAdjacentHTML("afterbegin", `<p class="defense-load-error">${esc(copy.loadError)}</p>`);
  });
})();
