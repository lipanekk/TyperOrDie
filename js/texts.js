/* Česká slova pro lekce. Lekce si vybere jen ta, která jdou napsat naučenými písmeny. */
const CZ_WORDS = `
a i k s v z o u je se si to ten ta ty my vy on ona ono oni ale jak tak kde kdo co jen pak tam sem tady kam
proto jako nebo ani aby když ještě už jsem jsi jsme jste jsou byl byla bylo byli bude budu budeme mít mám máš
má máme máte mají jít jdu jde jdeme den dny noc ráno večer týden rok roky čas hodina minuta chvíle
jas las lak dal dala dali sad had hlad hlas klas kasa sada hala sklad salsa sůl kůl důl haf flaška
led les lesk hle kde jedl jedle sedla hledal hledala lid lidi lis lisk silák fik jedli sejf
drak draci hrad hrady dar dary kur sud kus kusy kruh krk sraz jaro ruka ruce kurs hrdlo
park parky kufr sklep slepice plot pole most mosty vlak plast pes tma tvar strom kost kosti list ples
skok kopec kopce rok dort horor monstrum robot raketa kotel vrak vlny vlna slon tygr lev opice
les hora hory voda řeka moře jezero louka stromy kámen skála písek oheň vítr déšť sníh mráz slunce
měsíc hvězda nebe mrak bouře pes kočka kůň kráva ovce koza myš žába ryba pták sova vrána havran netopýr
pavouk vlk liška medvěd zajíc jelen dům domy byt pokoj okno dveře stůl židle postel lampa klíč zámek zeď
střecha půda schody věž brána cesta silnice ulice město vesnice máma táta bratr sestra děda babička
syn dcera kluk holka muž žena lidé člověk přítel kamarád soused učitel žák škola třída lavice tabule křída
kniha sešit pero tužka papír dopis slovo věta text psát psaní číst čtení klávesa klávesnice prst prsty
hlava oko oči ucho nos pusa zub zuby noha nohy srdce lebka krev jídlo chleba sýr máslo mléko maso
polévka jablko hruška švestka banán cukr káva čaj džus víno koláč auto kolo loď letadlo
hra hrát hraje hráč skóre level život životy smrt duch duše hrob hroby kříž svíčka svíce krypta rakev
kostlivec upír zombie čaroděj démon peklo podsvětí tma stín strach hrůza děs noční
velký malý dlouhý krátký starý nový mladý dobrý zlý rychlý pomalý tichý tmavý světlý černý bílý rudý
červený modrý zelený žlutý šedý temný studený teplý horký mokrý suchý silný slabý
dělat dělá udělat píše píšu čte vidět vidí slyšet slyší dát vzít vzal vzala šel šla běžet běží
skočit skáče padat padá stát stojí sedět sedí ležet leží spát spí jíst pít pije mluvit mluví říct řekl
řekla volat volá hledat najít našel našla chtít chci chce moci můžu může muset musím musí vědět vím ví
znát znám zná rád ráda jeden jedna dva dvě tři čtyři pět šest sedm osm devět deset sto
dobře rychle pomalu tiše hlasitě dole nahoře vlevo vpravo dnes zítra včera vždy nikdy často někdy
klid ticho stín mlha mlhy kapka kapky dlaň palec loket koleno rameno záda
sad sady pila pily kolej plamen kotlík olej sirup sport golf tenis hokej fotbal bazén
ples plesy fialka lilie liška vidle kleště kladivo hřebík šroub prkno
`.trim().split(/\s+/);

const CZ_TEXTS = [
  'Noc byla tichá a mlha se plazila mezi hroby. Někde v dálce zakrákal havran. Stál jsem u brány hřbitova a v ruce držel starou lucernu. Věděl jsem, že dnes musím dojít až na konec.',
  'Kdo se naučí psát všemi deseti, ušetří spoustu času. Prsty si samy najdou cestu a oči můžou zůstat na obrazovce. Chce to jen trpělivost a každý den pár minut cvičení.',
  'V kryptě hořely svíčky a vosk stékal po kamenných schodech. Na zdi visel obraz muže, který se díval přímo na mě. Když jsem se otočil, jeho oči se pohnuly.',
  'Ráno jsme vyrazili na výlet do hor. Cesta vedla lesem a pak po skalách až k vrcholu. Nahoře foukal studený vítr, ale výhled stál za to. Viděli jsme celé údolí i řeku.',
  'Kostlivec seděl u klávesnice a psal rychleji než kdokoliv na světě. Jeho kosti cvakaly o klávesy jako déšť o okno. Nikdo nevěděl, co píše, ale všichni se báli to zjistit.',
  'Moje sestra má ráda kočky. Doma máme dvě, jedna je černá a druhá zrzavá. Černá spí celý den na okně a v noci běhá po bytě. Zrzavá jí každých pět minut.',
  'Ve škole jsme dnes psali test z matematiky. Bylo to těžší, než jsem čekal, ale většinu příkladů jsem zvládl. Po škole jsem šel s kamarády na hřiště hrát fotbal.',
  'Starý hrad stál na kopci nad vesnicí. Lidé říkali, že v něm straší duch bílé paní. Každou noc o půlnoci prý prochází chodbami a hledá svůj ztracený prsten.',
  'Když chceš psát rychle, nesmíš spěchat. Zní to divně, ale je to pravda. Nejdřív piš pomalu a přesně. Rychlost přijde sama, až si prsty zapamatují, kam patří.',
  'Řeka byla černá a studená. Převozník v kápi mlčky ukázal na loďku. Sedl jsem si dovnitř a on začal pomalu veslovat. Z mlhy se ozývaly hlasy, ale nikoho jsem neviděl.',
  'V létě jezdíme k babičce na chalupu. Na zahradě rostou jahody, třešně a rybíz. Děda nás učí rybařit a večer sedíme u ohně a opékáme buřty.',
  'Upír se probudil, když slunce zapadlo za obzor. Otevřel rakev, protáhl si ruce a podíval se do zrcadla. Nic v něm neviděl, ale věděl, že vypadá skvěle.',
  'Počítač je chytrý stroj, ale bez lidí nic neudělá. Někdo mu musí říct, co má dělat. Proto se vyplatí umět rychle psát. Čím rychleji píšeš, tím víc toho stihneš.',
  'Na konci chodby byly dveře z černého železa. Za nimi se ozývalo tiché ťukání. Ťuk, ťuk, ťuk. Pomalu jsem stiskl kliku a dveře se se skřípotem otevřely.',
  'Pes běžel po louce a honil motýly. Žádného nechytil, ale vůbec mu to nevadilo. Když se vrátil domů, byl celý mokrý a špinavý, a hned skočil na gauč.',
  'Pavouk upletl síť přes celý vchod do jeskyně. Byla tak velká, že by v ní uvízl i člověk. Uprostřed seděl a čekal. Měl čas. Pavouci mají vždycky čas.',
  'Každý den se snaž být o kousek lepší než včera. Nemusíš být nejlepší na světě. Stačí, když se zlepšuješ. Malé kroky dělají velké věci.',
  'V knihovně bylo ticho. Knihy se samy otvíraly a stránky šustily, i když nefoukal vítr. Jedna kniha slétla z police a otevřela se přede mnou na prázdné stránce.',
  'Zítra jedeme vlakem do Prahy. Chceme vidět Pražský hrad, Karlův most a orloj na Staroměstském náměstí. Mamka říká, že musíme vstát už v šest ráno.',
  'Démon se usmál a ukázal na klávesnici. Napiš to bez chyby, řekl, a pustím tě ven. Udělej chybu a zůstaneš tady navždy. Položil jsem prsty na klávesy a začal psát.'
];

const EN_TEXTS = [
  'The night was quiet and fog crawled between the graves. Somewhere far away a raven called. I stood at the cemetery gate with an old lantern in my hand.',
  'Learning to type with ten fingers saves a lot of time. Your fingers find the keys on their own and your eyes can stay on the screen.',
  'The skeleton sat at the keyboard and typed faster than anyone alive. Its bones clicked on the keys like rain on a window. Nobody knew what it was writing.',
  'Every morning I walk my dog in the park. He runs after every bird he sees, but he never catches one. He does not seem to mind at all.',
  'If you want to type fast, do not rush. Type slowly and correctly first. Speed will come on its own when your fingers remember where they belong.',
  'The old castle stood on a hill above the village. People said that a ghost walked its halls every night at midnight, looking for a lost ring.',
  'The river was black and cold. The ferryman pointed at the boat without a word. I sat down and he began to row into the mist.',
  'Our school has a small library with a big window. I like to sit there after lunch and read comic books until the bell rings.',
  'The vampire woke up when the sun went down. He opened his coffin, stretched his arms, and looked into the mirror. He saw nothing, but he knew he looked great.',
  'A computer is a smart machine, but it cannot do anything without people. Someone has to tell it what to do. That is why typing well is so useful.',
  'At the end of the hall there was a door made of black iron. Behind it something was knocking softly. Knock, knock, knock. I slowly pushed the handle.',
  'In summer we visit our grandparents in the countryside. They have a big garden full of strawberries, cherries and apples. Grandpa teaches us how to fish.',
  'The spider wove a web across the whole cave entrance. It was so big that even a person could get stuck in it. The spider waited. Spiders always have time.',
  'Try to be a little better every day. You do not have to be the best in the world. Small steps lead to big things.',
  'The demon smiled and pointed at the keyboard. Type it without a mistake, he said, and you may leave. Make one mistake and you stay here forever.',
  'Tomorrow we are taking the train to the city. We want to see the castle, the old bridge and the famous clock in the main square.',
  'My favorite game is about a knight who explores dark dungeons. Every level is harder than the last, and the final boss is a giant dragon made of bones.',
  'The library was silent. Books opened by themselves and pages turned, even though there was no wind. One book fell from the shelf and landed at my feet.',
  'Pizza is the best food in the world. You can put almost anything on it: cheese, ham, mushrooms, peppers or even pineapple, if you are brave enough.',
  'When the clock struck twelve, all the candles went out at once. In the darkness I heard something breathing right behind me. I did not turn around.'
];
