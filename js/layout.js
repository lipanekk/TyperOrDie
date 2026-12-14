/* Česká klávesnice iPad Magic Keyboard (QWERTZ), přesně podle fotky.
   Každá klávesa: [id, základní znak, znak se Shiftem, šířka, prst]
   Prsty: lp lr lm li = levý malíček/prsteníček/prostředníček/ukazováček,
          ri rm rr rp = pravý ukazováček/prostředníček/prsteníček/malíček, th = palec */
const ROWS = [
  [['lt','<','>',1,'lp'],['n1','+','1',1,'lp'],['n2','ě','2',1,'lr'],['n3','š','3',1,'lm'],['n4','č','4',1,'li'],
   ['n5','ř','5',1,'li'],['n6','ž','6',1,'ri'],['n7','ý','7',1,'ri'],['n8','á','8',1,'rm'],['n9','í','9',1,'rr'],
   ['n0','é','0',1,'rp'],['eq','=','%',1,'rp'],['dead','´','ˇ',1,'rp'],['bksp','⌫','',2,'rp']],
  [['tab','⇥','',1.5,'lp'],['q','q','Q',1,'lp'],['w','w','W',1,'lr'],['e','e','E',1,'lm'],['r','r','R',1,'li'],
   ['t','t','T',1,'li'],['z','z','Z',1,'ri'],['u','u','U',1,'ri'],['i','i','I',1,'rm'],['o','o','O',1,'rr'],
   ['p','p','P',1,'rp'],['uc','ú','/',1,'rp'],['par',')','(',1,'rp'],['ent','⏎','',1.5,'rp']],
  [['caps','caps','',1.75,'lp'],['a','a','A',1,'lp'],['s','s','S',1,'lr'],['d','d','D',1,'lm'],['f','f','F',1,'li'],
   ['g','g','G',1,'li'],['h','h','H',1,'ri'],['j','j','J',1,'ri'],['k','k','K',1,'rm'],['l','l','L',1,'rr'],
   ['ur','ů','"',1,'rp'],['par2','§','!',1,'rp'],['uml','¨','`',1,'rp'],['ent2','','',1.25,'rp']],
  [['shl','⇧','',1.25,'lp'],['bs','\\','|',1,'lp'],['y','y','Y',1,'lp'],['x','x','X',1,'lr'],['c','c','C',1,'lm'],
   ['v','v','V',1,'li'],['b','b','B',1,'li'],['n','n','N',1,'ri'],['m','m','M',1,'ri'],['com',',','?',1,'rm'],
   ['dot','.',':',1,'rr'],['dash','-','_',1,'rp'],['shr','⇧','',2.75,'rp']],
  [['glb','🌐︎','',1,'lp'],['ctl','control','',1.25,'lp'],['opt','option','',1.25,'lp'],['cmd','cmd','',1.5,'th'],
   ['sp',' ','',5.5,'th'],['cmd2','cmd','',1.5,'th'],['opt2','opt','',1.25,'rp'],['arr','◂ ▴▾ ▸','',1.75,'rp']]
];

const FINGERS = {
  lp:{name:'Left pinky',short:'L pinky',hand:'L',type:'pinky'}, lr:{name:'Left ring finger',short:'L ring',hand:'L',type:'ring'},
  lm:{name:'Left middle finger',short:'L middle',hand:'L',type:'middle'}, li:{name:'Left index finger',short:'L index',hand:'L',type:'index'},
  ri:{name:'Right index finger',short:'R index',hand:'R',type:'index'}, rm:{name:'Right middle finger',short:'R middle',hand:'R',type:'middle'},
  rr:{name:'Right ring finger',short:'R ring',hand:'R',type:'ring'}, rp:{name:'Right pinky',short:'R pinky',hand:'R',type:'pinky'},
  th:{name:'Thumb',short:'Thumb',hand:'B',type:'thumb'}
};

const KEYS = {};
ROWS.flat().forEach(([id,base,shift,w,f]) => { KEYS[id] = {id,base,shift,w,f}; });

/* Znak -> kroky. Každý krok = {key, shift}. Složené znaky mají 2 kroky (mrtvá klávesa, pak písmeno). */
const CHAR_MAP = {};
for (const k of Object.values(KEYS)) {
  if (k.id === 'dead' || k.id === 'uml' || k.w > 1.6) continue;
  if (k.base && k.base.length === 1 && !CHAR_MAP[k.base]) CHAR_MAP[k.base] = [{key:k.id, shift:false}];
  if (k.shift && k.shift.length === 1 && !CHAR_MAP[k.shift]) CHAR_MAP[k.shift] = [{key:k.id, shift:true}];
}
CHAR_MAP[' '] = [{key:'sp', shift:false}];
/* čárka (´) a háček (ˇ) přes mrtvou klávesu */
const ACUTE = {á:'a',é:'e',í:'i',ó:'o',ú:'u',ý:'y'};
const CARON = {ě:'e',š:'s',č:'c',ř:'r',ž:'z',ň:'n',ť:'t',ď:'d'};
function addDead(map, shiftDead) {
  for (const [ch, base] of Object.entries(map)) {
    if (!CHAR_MAP[ch]) CHAR_MAP[ch] = [{key:'dead', shift:shiftDead}, {key:base, shift:false}];
    const up = ch.toUpperCase();
    if (!CHAR_MAP[up]) CHAR_MAP[up] = [{key:'dead', shift:shiftDead}, {key:base, shift:true}];
  }
}
addDead(ACUTE, false);
addDead(CARON, true);
CHAR_MAP['Ů'] = [{key:'ur', shift:false}]; /* vzácné, necháme bez Shiftu */

/* Znaky přes Option (⌥). POZOR: přesné kombinace české iPad klávesnice je potřeba ověřit na iPadu stránkou #keytest.
   Když něco nesedí, stačí opravit tuhle jedinou tabulku: znak -> id klávesy, ke které se drží Option. */
const OPTION_CHARS = {'[':'f', ']':'g', '{':'b', '}':'n', '@':'v', '#':'x', '&':'c', '$':'ur', "'":'uc', '*':'dash', '^':'n6', '~':'n1'};
for (const [ch, key] of Object.entries(OPTION_CHARS)) if (!CHAR_MAP[ch]) CHAR_MAP[ch] = [{key, shift:false, opt:true}];
/* Enter (nový řádek) pro kód */
CHAR_MAP['\n'] = [{key:'ent', shift:false}];

function stepsFor(ch) { return CHAR_MAP[ch] || null; }
function optKeyFor(keyId) { return FINGERS[KEYS[keyId].f].hand === 'L' ? 'opt2' : 'opt'; }
function shiftKeyFor(keyId) {
  const f = FINGERS[KEYS[keyId].f];
  return f.hand === 'L' ? 'shr' : 'shl';
}

/* Když má člověk zapnutou anglickou klávesnici, píše tohle místo českých znaků. */
const QWERTY_TWIN = {z:'y',y:'z',Z:'Y',Y:'Z','ů':';','ě':'2','š':'3','č':'4','ř':'5','ž':'6','ý':'7','á':'8','í':'9','é':'0','ú':'[',')':']','-':'/'};
