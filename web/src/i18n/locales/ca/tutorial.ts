import type { Messages } from '../es'

export const tutorial: Messages['tutorial'] = {
  welcome: {
    title: 'Et donem la benvinguda a Jappi!',
    intro:
      'Jappi t’ajuda a aprendre a llegir japonès mentre jugues a jocs de Nintendo DS en japonès. Prems una tecla i Claude t’explica el text de la pantalla: lectures, traducció, paraules, gramàtica i kanji.',
    question: 'Vols fer un recorregut ràpid per la interfície? Dura un minut i en pots sortir quan vulguis.',
    start: 'Comença el tutorial',
    skip: 'Omet',
  },
  progress: (step, total) => `Pas ${step} de ${total}`,
  exit: 'Surt del tutorial',
  previous: 'Anterior',
  next: 'Següent',
  finish: 'Acaba',
  replay: 'Mira el tutorial',
  sample: {
    context: 'Un personatge et rep en un laboratori i et pregunta com et dius.',
    translations: {
      welcome: 'Benvingut al laboratori!',
      name: 'Digues-me el teu nom, si us plau.',
    },
    words: {
      laboratory: { meaning: 'laboratori, institut de recerca', partOfSpeech: 'substantiu' },
      welcome: { meaning: 'benvingut', partOfSpeech: 'expressió' },
      you: { meaning: 'tu (informal)', partOfSpeech: 'pronom' },
      name: { meaning: 'nom', partOfSpeech: 'substantiu' },
      tell: { meaning: 'ensenyar, dir', partOfSpeech: 'verb (forma て)' },
      please: { meaning: 'si us plau (petició)', partOfSpeech: 'expressió' },
    },
    grammar: {
      welcome: '〜へようこそ vol dir «benvingut a…»; へ marca el lloc on arribes.',
      request: '〜てください converteix un verb en forma て en una petició educada: 教えてください és «digues-m’ho, si us plau».',
    },
    kanjiMeanings: {
      polish: 'polir, esmolar',
      research: 'investigar a fons',
      place: 'lloc',
      you: 'senyor; tu',
      name: 'nom',
      front: 'davant, abans',
      teach: 'ensenyar',
    },
  },
  steps: {
    library: {
      title: 'Biblioteca',
      body: 'Aquí tries a què jugar. Copia les teves ROM (.nds, .zip o .7z) a la carpeta roms del projecte; des de la biblioteca pots obrir aquesta carpeta i cercar entre els teus jocs.',
    },
    settings: {
      title: 'Configuració',
      body: 'Abans d’analitzar, afegeix aquí la teva clau de l’API d’Anthropic. També pots canviar la llengua, el model de Claude i la veu, i connectar el teu compte de WaniKani.',
    },
    analyze: {
      title: 'Analitza',
      body: 'Quan aparegui text al joc, prem aquest botó o la tecla T. El joc es pausa mentre Claude llegeix la pantalla; torna a prémer T per continuar jugant.',
    },
    analysis: {
      title: 'Anàlisi',
      body: 'Aquí apareix el resultat: cada línia amb furigana i traducció, les seves paraules, la gramàtica i els kanji. Des de cada paraula en pots escoltar la pronúncia i afegir-la al repàs.',
    },
    review: {
      title: 'Repàs',
      body: 'Les paraules i els kanji que afegeixis es converteixen en targetes. Repassa-les aquí i valora cadascuna (Una altra vegada, Difícil, Bé o Fàcil) per decidir quan torna a sortir.',
    },
    history: {
      title: 'Historial',
      body: 'Cada pantalla analitzada es desa aquí amb la seva captura. Pots cercar a l’historial i tornar a obrir qualsevol anàlisi sense tornar a pagar.',
    },
    stats: {
      title: 'Estadístiques',
      body: 'Mira quants kanji has vist i après, el teu avenç al JLPT i als jōyō, i sincronitza el teu progrés amb WaniKani.',
    },
    saveStates: {
      title: 'Estats',
      body: 'Desa la partida en qualsevol moment en una de les 5 ranures de cada joc i torna a aquest punt exacte quan vulguis.',
    },
    controls: {
      title: 'Controls',
      body: 'Aquí tens els controls de teclat, ratolí i comandament. Si vols repetir aquest tutorial, també el trobaràs aquí.',
    },
  },
}
