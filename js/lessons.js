/* 14 lekcí. chars = nové znaky. pool = znaky, ze kterých se lekce skládá (když chybí, bere se vše naučené). */
const LESSONS = [
  { n:1, title:'Levá ruka', place:'Hřbitovní brána', chars:'asdf', pool:'asdf',
    intro:'První lekce je jen pro levou ruku. Polož prsty na základní řadu: malíček na A, prsteníček na S, prostředníček na D a ukazováček na F. Palcem mačkáš mezerník.',
    tip:'Na F nahmatáš malý výstupek. Podle něj ukazováček najde domov i bez koukání.' },
  { n:2, title:'Pravá ruka', place:'Starý hřbitov', chars:'jklů', pool:'jklů',
    intro:'Teď pravá ruka. Ukazováček na J, prostředníček na K, prsteníček na L a malíček na Ů. Palec zůstává na mezerníku.',
    tip:'Na J je taky výstupek. Ukazováčky na F a J = ruce jsou doma.' },
  { n:3, title:'Obě ruce', place:'Opuštěná kaple', chars:'', pool:'asdfjklů',
    intro:'Spoj obě ruce. Levá A S D F, pravá J K L Ů. Mezerník mačkej palcem, který máš blíž.',
    tip:'Nekoukej na klávesnici. Koukej na text a na klávesnici na obrazovce.' },
  { n:4, title:'G a H', place:'Schody do krypty', chars:'gh',
    intro:'Ukazováčky dostanou každý jednu klávesu navíc. Levý ukazováček sjede z F doprava na G. Pravý ukazováček sjede z J doleva na H.',
    tip:'Po každém stisku vrať prst zpátky na F nebo J.' },
  { n:5, title:'E a I', place:'Katakomby', chars:'ei',
    intro:'Prostředníčky jdou nahoru. Levý prostředníček z D na E. Pravý prostředníček z K na I.',
    tip:'Natáhni jen prst, ruka zůstává na místě.' },
  { n:6, title:'R a U', place:'Kostnice', chars:'ru',
    intro:'Ukazováčky nahoru. Levý ukazováček z F na R. Pravý ukazováček z J na U.',
    tip:'R a U jsou přímo nad F a J, jen trochu doleva.' },
  { n:7, title:'T a Z', place:'Zatopená chodba', chars:'tz',
    intro:'Ukazováčky nahoru a do středu. Levý ukazováček z F na T. Pravý ukazováček z J na Z.',
    tip:'Pozor: na české klávesnici je Z nahoře (kde je na anglické Y).' },
  { n:8, title:'W a O', place:'Pavoučí sluj', chars:'wo',
    intro:'Prsteníčky nahoru. Levý prsteníček ze S na W. Pravý prsteníček z L na O.',
    tip:'Prsteníček je slabý prst. Klidně pomaleji, ale přesně.' },
  { n:9, title:'Q a P', place:'Prokletá knihovna', chars:'qp',
    intro:'Malíčky nahoru. Levý malíček z A na Q. Pravý malíček z Ů na P.',
    tip:'Q je v češtině vzácné, P budeš psát pořád.' },
  { n:10, title:'Ukazováčky dolů', place:'Most nad propastí', chars:'vbnm',
    intro:'Ukazováčky jdou dolů. Levý ukazováček z F na V a B. Pravý ukazováček z J na N a M.',
    tip:'B je daleko, ale pořád patří levé ruce.' },
  { n:11, title:'Spodní řada', place:'Řeka duší', chars:'yxc,.',
    intro:'Zbytek spodní řady. Levý malíček Y, levý prsteníček X, levý prostředníček C. Pravý prostředníček čárka, pravý prsteníček tečka.',
    tip:'Y je na české klávesnici dole vlevo, hned vedle klávesy \\.' },
  { n:12, title:'Velká písmena', place:'Síň soch', chars:'?!', caps:true,
    intro:'Velké písmeno = Shift + písmeno. Shift mačkej malíčkem té ruky, která písmeno NEpíše. Velké A: pravý Shift. Velké J: levý Shift.',
    tip:'Otazník je Shift + čárka. Vykřičník je Shift + §.' },
  { n:13, title:'Háčky', place:'Brána podsvětí', chars:'ěščřž', caps:true,
    intro:'Horní řada s háčky. Levý prsteníček Ě, levý prostředníček Š, levý ukazováček Č a Ř, pravý ukazováček Ž.',
    tip:'Čísla na téhle řadě jsou se Shiftem. Bez Shiftu píšeš háčky.' },
  { n:14, title:'Čárky', place:'Kostěný oltář', chars:'ýáíéú', extra:'ňťďó', caps:true,
    intro:'Pravá ruka nahoře: ukazováček Ý, prostředníček Á, prsteníček Í, malíček É. Ú je vpravo vedle P. Ů už znáš.',
    tip:'Ň, Ť, Ď a Ó: nejdřív Shift + klávesa ´ (vpravo nahoře) pro háček, nebo jen ´ pro čárku, pak písmeno.' }
];

/* Naučené znaky do lekce n (včetně). */
function learnedUpTo(n) {
  let s = '';
  for (const l of LESSONS) {
    if (l.n > n) break;
    s += l.pool || l.chars;
  }
  return [...new Set(s)].join('');
}

/* Cíle na 3 lebky */
function goalFor(n) {
  const wpm = n <= 3 ? 10 : n <= 8 ? 14 : 18;
  return { wpm, acc: 96 };
}
