import type { Messages } from '../es'

export const tutorial: Messages['tutorial'] = {
  welcome: {
    title: 'Ongi etorri Jappira!',
    intro:
      'Jappik japoniera irakurtzen ikasten laguntzen dizu, Nintendo DSko joko japoniarretan jolasten duzun bitartean. Tekla bat sakatu, eta Claudek pantailako testua azalduko dizu: irakurketak, itzulpena, hitzak, gramatika eta kanjiak.',
    question: 'Interfazean bisita azkar bat egin nahi duzu? Minutu bat irauten du, eta nahi duzunean irten zaitezke.',
    start: 'Hasi tutoriala',
    skip: 'Saltatu',
  },
  progress: (step, total) => `${step}/${total}. urratsa`,
  exit: 'Irten tutorialetik',
  previous: 'Aurrekoa',
  next: 'Hurrengoa',
  finish: 'Amaitu',
  replay: 'Ikusi tutoriala',
  steps: {
    library: {
      title: 'Liburutegia',
      body: 'Hemen aukeratzen duzu zertara jolastu. Kopiatu zure ROMak (.nds, .zip edo .7z) proiektuko roms karpetan; liburutegitik karpeta hori ireki eta zure jokoen artean bilatu dezakezu.',
    },
    settings: {
      title: 'Ezarpenak',
      body: 'Aztertu aurretik, gehitu hemen zure Anthropic API key-a. Hizkuntza, Claude eredua eta ahotsa ere alda ditzakezu, baita zure WaniKani kontua konektatu ere.',
    },
    analyze: {
      title: 'Aztertu',
      body: 'Jokoan testua agertzen denean, sakatu botoi hau edo T tekla. Jokoa pausatu egiten da Claudek pantaila irakurtzen duen bitartean; sakatu berriro T jolasten jarraitzeko.',
    },
    analysis: {
      title: 'Azterketa',
      body: 'Emaitza hemen agertzen da: lerro bakoitza furiganarekin eta itzulpenarekin, bere hitzak, gramatika eta kanjiak. Hitz bakoitzetik bere ahoskera entzun eta errepasora gehi dezakezu.',
    },
    review: {
      title: 'Errepasoa',
      body: 'Gehitzen dituzun hitzak eta kanjiak txartel bihurtzen dira. Errepasatu hemen eta baloratu bakoitza (Berriro, Zaila, Ondo edo Erraza) noiz itzuliko den erabakitzeko.',
    },
    history: {
      title: 'Historia',
      body: 'Aztertutako pantaila bakoitza hemen gordetzen da bere kapturarekin. Historian bilatu eta edozein azterketa berriro ireki dezakezu berriro ordaindu gabe.',
    },
    stats: {
      title: 'Estatistikak',
      body: 'Ikusi zenbat kanji ikusi eta ikasi dituzun, JLPTn eta jōyōetan zenbat aurreratu duzun, eta sinkronizatu zure aurrerapena WaniKanirekin.',
    },
    saveStates: {
      title: 'Egoerak',
      body: 'Gorde partida edozein unetan joko bakoitzeko 5 zirrikituetako batean, eta itzuli puntu zehatz horretara nahi duzunean.',
    },
    appearance: {
      title: 'Pertsonalizatu',
      body: 'Aldatu modu argiaren eta ilunaren artean, aukeratu beste kolore-paleta bat edo sortu zurea.',
    },
    controls: {
      title: 'Kontrolak',
      body: 'Hemen dituzu teklatuaren, saguaren eta kontrolagailuaren kontrolak. Tutorial hau errepikatu nahi baduzu, hemen ere aurkituko duzu.',
    },
  },
}
