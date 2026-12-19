import type { StoryTexts } from './storyText';

/**
 * Luganda text for the 12 Bible stories.
 * Book names follow the Luganda Bible (Olubereberye, Lukka, Makko, Yokaana…).
 * Quiz options stay in the same order as English — the right answer must not move.
 * PLEASE have a native Luganda speaker review before announcing to families.
 */
export const STORIES_LG: StoryTexts = {
  creation: {
    title: 'Katonda Atonda Ensi Ennungi',
    shortTitle: 'Okutonda',
    reference: 'Olubereberye 1',
    summary: 'Katonda bwe yasiiga eggulu langi, n’ajjuza ennyanja ebyennyanja ebibuukabuuka, n’atuteekerateekera amaka amalungi ag’essanyu.',
    imageAlt: 'Enjuba evaayo ku busozi obwa kiragala, akagga akeeru akamasamasa, ebimuli, akayala k’empeewo n’ebinyonyi',
    memoryVerse: 'Katonda n’alaba buli kye yali akoze, era laba, kyali kirungi nnyo!',
    memoryReference: 'Olubereberye 1:31',
    bigIdea: 'Katonda ayagala okutonda ebintu ebirungi — era naawe yakutonda mu ngeri ey’enjawulo!',
    pages: [
      [
        'Wabeewo Omusana!',
        'Edda ennyo, nga tewannabaawo bisaawe bya kuzannyiramu, obubwa, wadde emboozi ez’ekiro, buli kimu kyali kisirise era nga kizikiza. Awo Katonda n’ayogera n’eddoboozi eddungi era ery’amaanyi: "Wabeewo omusana!" Wuuu! Omusana ne gwaka, Emisana n’Ekiro ne bitandika.',
        'Gezaako okuzibula amaaso go mpola, olowooze ng’olaba enjuba esooka okuvaayo!',
      ],
      [
        'Eggulu Bbululu n’Ennyanja',
        'Oluvannyuma Katonda n’abamba eggulu eddene ebbululu waggulu ennyo, n’alijjuza ebire ebyeru ebigonvu. N’akuŋŋaanya amazzi agamasamasa ne gafuuka ennyanja ennene, obusozi obukalu obwa kiragala ne bulabika.',
        'Buli mugga, buli lubalama, ne buli ttondo ly’enkuba byatandikira mu birowoozo bya Katonda.',
      ],
      [
        'Ebimuli, Emmunyeenye n’Ensolo',
        'Katonda n’asimba emiti emiwanvu, emiyembe egiwooma, n’ebimuli ebya langi zonna. N’ateeka enjuba eya zaabu, omwezi, n’emmunyeenye enkumi n’enkumi ezimasamasa. Awo n’ajjuza ensi ebyennyanja ebiwuga, ebinyonyi ebiyimba, obumyu obubuuka, n’empologoma ezikaaba!',
        'Nsolo ki gy’osinga okwagala mu ezo Katonda ze yatonda?',
      ],
      [
        'Ekisinga Obulungi: Ggwe!',
        'Ku lunaku olw’omukaaga, Katonda n’atonda abantu bamwagale, baseke wamu, era balabirire bulungi ensi ye ennungi ng’ennimiro. Awo ku lunaku olw’omusanvu, Katonda n’awummula n’amwenya kubanga buli kimu kyali kirungi nnyo.',
        'Okuwummula kirabo okuva eri Katonda, nga bwe kiri okuzannya n’okuyiga ebipya.',
      ],
    ],
    quiz: [
      [
        'Kiki Katonda kye yasooka okukola ng’ensi erimu ekizikiza?',
        ['Omusana', 'Obugaali', 'Emipiira', 'Kapati'],
        'Yee! Katonda yagamba nti "Wabeewo omusana!" omusana ne gutandika.',
        'Lowooza ku ekyo ekifuula ekizikiza emisana.',
      ],
      [
        'Baani Katonda be yatonda okulabirira ensolo n’okunyumirwa ensi?',
        ['Loboti', 'Abantu', 'Ebire', 'Amayinja'],
        'Kituufu! Katonda yatonda abantu mu ngeri ey’enjawulo tumwagale era tulabirire ensi ye.',
        'Weetunuulire mu ndabirwamu ofune akabonero!',
      ],
      [
        'Katonda yakola ki ku lunaku olw’omusanvu?',
        ['Yalinnya ennyonyi y’omu bbanga', 'Yazimba olubiri', 'Yawummula n’amwenya', 'Yakweka enjuba'],
        'Weebale nnyo! Katonda yawummula kubanga ensi ye ennungi yali ewedde.',
        'Oluvannyuma lw’okukola ennaku omukaaga, kiki ekisanyusa ennyo?',
      ],
    ],
    talk: [
      'Nsolo ki esinga okusesa oba okwewuunyisa Katonda gye yatonda, era lwaki ogyagala?',
      'Singa osobola okuyiiya ekimuli ekiggya, kyandibadde kya langi ki era nga kiwunya kitya?',
      'Amaka gaffe gayinza gatya okulabirira ensi ya Katonda wiiki eno?',
      'Laba ebintu bisatu ebweru leero ogambe nti, "Weebale, Katonda, olw’okukitonda!"',
    ],
  },

  'noahs-ark': {
    title: 'Nuuwa n’Eryato Eddene erya Musoke',
    shortTitle: 'Eryato lya Nuuwa',
    reference: 'Olubereberye 6–9',
    summary: 'Nuuwa yawuliriza Katonda bulungi, n’azimba eryato eddene eryajjula ensolo, era n’alaba musoke eyasooka ng’ekisuubizo.',
    imageAlt: 'Eryato lya Nuuwa ery’emiti nga liri ku mazzi amateefu wansi wa musoke omunene, n’ensolo ebbiri ebbiri nga zimwenya',
    memoryVerse: 'Nteeka musoke wange mu bire okuba akabonero k’ekisuubizo kyange.',
    memoryReference: 'Olubereberye 9:13',
    bigIdea: 'Katonda bulijjo atuukiriza ebisuubizo bye, era okumuwuliriza kutukuuma nga tuli bulungi.',
    pages: [
      [
        'Omulimu Omunene ogw’Okuzimba',
        'Edda ennyo, abantu bangi beerabira okuba ab’ekisa. Naye omusajja omu erinnya lye Nuuwa yali akyayagala Katonda era ng’amuwuliriza. Katonda n’agamba Nuuwa nti, "Enkuba ennyingi ejja. Zimba eryato eddene ennyo ery’emiti!"',
        'Tu, tu, tu! Nuuwa yakola nnyo n’amaanyi ne bwe baliraanwa baalowooza nti kyewuunyisa okuzimba eryato ku lukalu.',
      ],
      [
        'Bbiri Bbiri!',
        'Eryato bwe lyaggwa, Katonda n’aleeta ensolo ne ziyingira nga zitambula. Entuga empanvu, enjovu enteefu, endiga ez’ebyoya, n’obuwuka obutono byajja bbiri bbiri — nnyabwe omu ne kitaabwe omu ku buli ngeri!',
        'Olowooza eddoboozi eryali mu lyato eryo eryajjula ensolo?',
      ],
      [
        'Enkuba n’Emirembe',
        'Enkuba n’etonnya ennaku amakumi ana emisana n’ekiro, amazzi ne gabikka buli kimu. Munda mu lyato, Nuuwa, ab’omu maka ge, n’ensolo zonna baali n’ebbugumu, nga bakalu era nga balamu bulungi, Katonda ng’abakuuma.',
        'Katonda yajjukira Nuuwa buli lunaku okutuusa enjuba lwe yaddamu okuvaayo.',
      ],
      [
        'Ekisuubizo kya Langi mu Ggulu',
        'Nuuwa n’asindika ejjiba eryeru, ne likomawo nga lireese ekikoola ekibisi ekya kiragala! Ettaka lyali likaze nate. Bonna ne bafuluma n’essanyu, Katonda n’akuba musoke ayakaayakana mu ggulu ng’ekisuubizo ky’okwagala kwe.',
        'Buli lw’olaba musoke, jjukira nti Katonda atuukiriza ebisuubizo bye.',
      ],
    ],
    quiz: [
      [
        'Ensolo zaayingira zitya mu lyato lya Nuuwa eddene?',
        ['Buli emu yokka', 'Bbiri bbiri', 'Ttaano mu kagaali', 'Nga zeeseerera ku bigere'],
        'Kale nnyo! Ensolo zaayingira bbiri bbiri.',
        'Buli nsolo yajja ne munne omu.',
      ],
      [
        'Kinyonyi ki ekyaleetera Nuuwa ekikoola ekibisi?',
        ['Pengwini', 'Ekinyonyi ekiwanvu ekya pinka', 'Ejjiba eryeru', 'Maaya'],
        'Ojjukira bulungi! Ejjiba eryeru lyalaga nti emiti n’olukalu byakomawo.',
        'Kinyonyi kitono ekyeru eky’emirembe.',
      ],
      [
        'Kisuubizo ki ekya langi Katonda kye yateeka mu ggulu?',
        ['Musoke', 'Akasolya akanene', 'Ettaala ey’olupapula', 'Bbaluuni eya kiragala'],
        'Yee! Musoke atujjukiza nti Katonda bulijjo atuukiriza ebisuubizo bye.',
        'Yeebika mu ggulu ng’alina langi emmyufu, eya kyenvu, eya kiragala n’ebbululu.',
      ],
    ],
    talk: [
      'Nsolo ki ebbiri ezandibadde n’oluyoogaano olusinga mu lyato lya Nuuwa?',
      'Kiki ekikuyamba okweyongera okuwuliriza ng’omulimu gulabika nga munene nnyo ng’eryato lya Nuuwa?',
      'Bw’olaba musoke, atujjukiza kisuubizo ki?',
      'Tuukiriza ekisuubizo kimu ekitono leero ng’omwenya.',
    ],
  },

  'david-goliath': {
    title: 'Dawudi Omuto Muzira Nnyo',
    shortTitle: 'Dawudi Omuzira',
    reference: '1 Samwiri 17',
    summary: 'Ne omulenzi omuto omusumba asobola okuba omuzira ennyo bw’amanya nti Katonda ali naye.',
    imageAlt: 'Dawudi omuvubuka omusumba ng’amwenya ku lusozi olwa kiragala ng’ali wakati mu ndiga enjeru',
    memoryVerse: 'Nsobola okuba n’amaanyi era omuvumu kubanga Mukama Katonda wange ali nange.',
    memoryReference: 'Yoswa 1:9',
    bigIdea: 'Tekyetaagisa kuba munene okusinga abalala okukola ebintu ebinene era ebirungi wamu ne Katonda!',
    pages: [
      [
        'Omusumba Eyayimbanga',
        'Dawudi ye yali omuto ennyo mu baganda be. Baganda be abakulu baali basirikale bawanvu, naye Dawudi yalundanga endiga enjeru ku busozi obw’omusana. Yayagalanga okukuba ennanga n’ayimba ennyimba ezikwata ku kisa n’amaanyi ga Katonda.',
        'Dawudi yayiga okwesiga Katonda buli lunaku ng’alunda endiga.',
      ],
      [
        'Ekizibu Ekinene Ennyo',
        'Olunaku lumu, omusajja omunene ennyo erinnya lye Goliyaasi n’aleekaanira abantu ba Katonda ebigambo ebitiisa. Abasirikale bonna abakulu ne batya nnyo mu byambalo byabwe eby’ebyuma kubanga Goliyaasi yali muwanvu ng’omuti! Tewaali yayagala kugenda mu maaso.',
        'N’abantu abakulu oluusi beerabira obukulu bwa Katonda ng’ekintu kibatiisa.',
      ],
      [
        'Amayinja Ataano Amaweweevu',
        'Dawudi yaleetera baganda be emmere, n’awulira okuleekaana okwo. "Temutya," Dawudi bwe yagamba n’obuvumu. "Katonda yannyamba okukuuma endiga zange, era ajja kunnyamba kaakano!" N’alonda amayinja ataano amaweweevu mu mugga mu kifo ky’ebyambalo eby’ebyuma ebizito.',
        'Dawudi teyeetaaga byambalo bya lutalo kubanga yeesiga Katonda n’omutima gwe gwonna.',
      ],
      [
        'Omuzira Omuto, Katonda Omukulu',
        'Dawudi n’agenda mu maaso ng’amwenya n’obuvumu, ng’amanyi nti tali yekka. Katonda ng’amuyamba, ejjinja limu ettono ne ligwisa omusajja oyo omunene, bonna ne bakuba enduulu ez’essanyu! Katonda yalaga nti obunene tebukola nsonga ng’ali ku ludda lwo.',
        'Bw’owulira ng’oli mutono oba ng’otidde, jjukira nti Katonda ali naawe.',
      ],
    ],
    quiz: [
      [
        'Dawudi omuto yali akola mulimu ki nga tannasisinkana Goliyaasi?',
        ['Okufumba keeki', 'Okulunda endiga', 'Okuvuga eggaali y’omukka', 'Okusiiga amaato langi'],
        'Yee! Dawudi yali mulenzi musumba omwesigwa eyalabiriranga endiga ze.',
        'Nsolo njeru ez’ebyoya ezikaaba nti "Mee!"',
      ],
      [
        'Dawudi yalonda amayinja ameka amaweweevu mu mugga?',
        ['Ataano', 'Amakumi ataano', 'Kikumi', 'Tewali na limu'],
        'Kituufu ddala! Yalonda amayinja ataano amatono amaweweevu.',
        'Bala engalo ku mukono gwo ogumu!',
      ],
      [
        'Lwaki Dawudi yali muvumu nnyo ng’abalala bonna batidde?',
        ['Yalina engatto ennene ennyo', 'Yeesiga nti Katonda ali naye', 'Yayambala olugoye olwa zaabu', 'Yali asobola okubuuka mu bbanga'],
        'Okuddamu okulungi ennyo! Okumanya nti Katonda ali naffe kutufuula abavumu ddala.',
        'Ye Omu asinga amaanyi omusajja yenna omunene.',
      ],
    ],
    talk: [
      'Ddi lwe wawulira ng’otidde oba ng’oli mutono, naye n’ogezaako okuba omuvumu?',
      'Luyimba ki oba kijjukizo ki eky’essanyu ekikkakkanya omutima gwo ng’ekintu kirabika nga kinene?',
      'Ani gw’oyinza okuzzaamu amaanyi okuba omuvumu wiiki eno?',
      'Weegambe nti: "Katonda ali nange, n’olwekyo nsobola okuba omuvumu!"',
    ],
  },

  'daniel-lions': {
    title: 'Danyeri n’Empologoma Ezirina Otulo',
    shortTitle: 'Danyeri n’Empologoma',
    reference: 'Danyeri 6',
    summary: 'Danyeri yeeyongera okwogera ne Katonda buli lunaku, Katonda n’atuma malayika okufuula empologoma enkambwe emikwano egyebaka.',
    imageAlt: 'Danyeri omuvubuka ng’atudde mirembe mu mpuku erimu omusana, ng’ali wakati mu mpologoma ssatu ennene eza zaabu ezirina otulo',
    memoryVerse: 'Katonda wange yatuma malayika we, n’aggala emimwa gy’empologoma.',
    memoryReference: 'Danyeri 6:22',
    bigIdea: 'Osobola okusaba Katonda buli wantu, era akukuuma emisana n’ekiro.',
    pages: [
      [
        'Okusaba Emirundi Esatu Buli Lunaku',
        'Danyeri yali mukozi wa kabaka omwesigwa ennyo era omuyambi omulungi. Ku makya, mu ttuntu, n’akawungeezi, Danyeri yaggulawo eddirisa lye ne yeebaza Katonda mu kusaba. Okwogera ne Katonda kye kyali kisinga okumusanyusa buli lunaku!',
        'Ddi lw’oyagala okugamba Katonda nti weebale?',
      ],
      [
        'Etteeka ery’Obukodyo',
        'Abaweereza abamu ab’obuggya baalimba kabaka n’assa omukono ku tteeka eryewuunyisa: "Okumala ennaku amakumi asatu, tewali muntu agenda kusaba muntu yenna okuggyako kabaka!" Danyeri bwe yawulira etteeka eryo, n’assa omukka mungi, ne yeeyongera okwagala Katonda n’okumusaba.',
        'Okukola ekituufu kyetaagisa ekisa n’obuvumu obwa nnamaddala.',
      ],
      [
        'Empuku Ejjudde Empologoma',
        'Kabaka n’anakuwala nnyo, kubanga yalina okugoberera etteeka lye ye, n’ateeka Danyeri mu mpuku erimu empologoma ezirumwa enjala. Kabaka yatunula ekiro kyonna ng’aweddemu emirembe — naye munda mu mpuku, ekintu eky’ekitalo ne kibaawo!',
        'Katonda yatuma malayika omuteefu okukuuma empologoma nga ziteefu era nga zirina otulo.',
      ],
      [
        'Wasuze Otya, Kabaka!',
        'Ku makya ennyo, kabaka n’ayanguwa okugenda ku mpuku n’ayita nti, "Danyeri, Katonda wo akuwonyezza?" Danyeri n’amwenya n’addamu nti, "Yee! Katonda ankuumye bulungi ddala ekiro kyonna!" Obwakabaka bwonna ne buyiga obukulu bwa Katonda.',
        'Empologoma ezo zaali ng’emitto eminene egy’ebbugumu ekiro kyonna!',
      ],
    ],
    quiz: [
      [
        'Danyeri yasabanga Katonda emirundi emeka buli lunaku?',
        ['Omulundi gumu mu mwaka', 'Emirundi esatu buli lunaku', 'Ku Lwokubiri kyokka', 'Teyasabanga'],
        'Yee! Ku makya, mu ttuntu, n’akawungeezi, Danyeri yayogeranga ne Katonda.',
        'Mu kiseera ky’ekyenkya, eky’ekyemisana, n’eky’ekyeggulo!',
      ],
      [
        'Ani Katonda gwe yatuma okukkakkanya empologoma?',
        ['Omuzinyamooto', 'Malayika', 'Omusesi', 'Ffirimbi ey’oluyoogaano'],
        'Weebale nnyo! Katonda yatuma malayika we n’aggala emimwa gy’empologoma.',
        'Muyambi ow’enjawulo ava mu ggulu eyatumibwa Katonda.',
      ],
      [
        'Kabaka yawulira atya bwe yalaba Danyeri nga mulamu ku makya?',
        ['Yasanyuka nnyo', 'Yalina otulo', 'Yanyiiga', 'Yeetamwa'],
        'Okifunye! Kabaka yasanyuka nnyo kubanga mukwano gwe Danyeri yali mulamu.',
        'Yali aweddemu emirembe ekiro kyonna, n’afuna amawulire amalungi ennyo!',
      ],
    ],
    talk: [
      'Olowooza lwaki Danyeri yeeyongera okusaba ne bwe baamugamba okulekera awo?',
      'Singa owa emu ku mpologoma ezo ezirina otulo erinnya ery’okusaaga, lyandibadde ki?',
      'Mpisa ki ennungi amaka gaffe ge gaagala okugenda mu maaso nagyo buli lunaku?',
      'Saba essaala ennyimpi ey’okwebaza nga tonnagenda kwebaka ekiro kya leero.',
    ],
  },

  'jonah-big-fish': {
    title: 'Yona n’Ekyennyanja Ekinene',
    shortTitle: 'Ekyennyanja kya Yona',
    reference: 'Yona 1–3',
    summary: 'Yona yagezaako okudduka omulimu gwa Katonda, n’amira ekyennyanja ekinene, era n’ayiga ku mukisa ogwokubiri.',
    imageAlt: 'Yona ku lubalama ku mabbali g’ekyennyanja ekinene ekibbululu mu mayengo ag’omusana',
    memoryVerse: 'Bwe nnawulira nga mbuze, nnakoowoola Mukama, n’anziramu.',
    memoryReference: 'Yona 2:2',
    bigIdea: 'Katonda ayagala okutuwa omukisa ogwokubiri bwe twetonda ne tugezaako nate.',
    pages: [
      [
        'Ekkubo Ekyamu!',
        'Katonda yasaba Yona okugenda mu kibuga ekiyitibwa Nineeve okubuulira abantu obubaka obw’okuba ab’ekisa. Yona n’atya era n’atayagala kugenda, n’olwekyo n’alinnya eryato ery’emiti eryali ligenda ku ludda olulala ddala!',
        'Ayi! Tosobola kwekweka Katonda, kubanga akwagala buli wantu.',
      ],
      [
        'Cubu, Cubu, Mmiri!',
        'Embuyaga ennene n’enyeenya eryato. Yona yamanya nti yali tawulidde, n’agamba abavuzi b’eryato bamuteeke mu mazzi mpola embuyaga ekkakkane. Amangu ago — MMIRI! — ekyennyanja ekinene ennyo ne kimira Yona yenna!',
        'Munda mu lubuto lw’ekyennyanja mwalimu ekizikiza, amazzi, era nga mugonvu nnyo!',
      ],
      [
        'Okusaba Munda mu Kyennyanja',
        'Okumala ennaku ssatu munda mu kyennyanja ekinene, Yona yalowooza ku kwagala kwa Katonda. N’asaba nti, "Nsonyiwa, Katonda! Weebale okunkuuma. Kaakano nja kuwuliriza!" Katonda n’awulira okusaba kwa Yona amangu ddala.',
        'Katonda bulijjo awulira bwe twogera naye, ne bwe tuba mu bifo ebyewuunyisa.',
      ],
      [
        'Tukusanyukidde, Omukisa Ogwokubiri!',
        'Wuuu! Ekyennyanja ekinene ne kiwuga okumpi n’olubalama olw’omusana, ne kiwandula Yona mpola ku musenyu ogw’ebbugumu. Yona n’agenda e Nineeve, n’abuulira bonna ku kwagala kwa Katonda, ekibuga kyonna ne kisalawo okuba eky’ekisa!',
        'Buli muntu akola ensobi, era Katonda ayagala okutuyamba okutandika obuggya.',
      ],
    ],
    quiz: [
      [
        'Yona yagenda wa bwe yagezaako okudduka omulimu gwa Katonda?',
        ['Mu lyato', 'Mu nnyumba y’oku muti', 'Mu dduuka lya swiiti', 'Wansi w’akatanda'],
        'Yee! Yona yalinnya eryato eryali ligenda ku ludda olukyamu.',
        'Liseeyeeya ku nnyanja nga lirina amatanga amanene.',
      ],
      [
        'Yona yamala nnaku mmeka munda mu kyennyanja ekinene?',
        ['Ennaku ssatu', 'Emyaka kkumi', 'Eddakiika emu', 'Ennaku amakumi abiri'],
        'Kale nnyo! Ennaku ssatu munda mu kyennyanja kiseera kiwanvu okulowooza n’okusaba.',
        'Bala: emu, bbiri, ...',
      ],
      [
        'Yona yakola ki ekyennyanja bwe kyamuteeka ku lubalama nga mulamu?',
        ['Yaddukira mu nnyanja', 'Yagenda e Nineeve n’abayamba', 'Yeebaka emirembe gyonna', 'Yazimba ennyumba y’omusenyu'],
        'Kale nnyo! Yona yakkiriza omukisa ogwokubiri ogwa Katonda n’abuulira okwagala kwa Katonda.',
        'Ku nkomerero yakola omulimu Katonda gwe yamusaba!',
      ],
    ],
    talk: [
      'Lwaki kirungi nnyo nti Katonda atuwa omukisa ogwokubiri bwe tukola ensobi?',
      'Olowooza Yona yalowooza ki ng’ali munda mu kyennyanja ekyo ekinene?',
      'Ani gwe tuyinza okugumiikiriza oba okusonyiwa enkya?',
      'Wa omuntu omukisa ogwokubiri n’ekisa awatali kwemulugunya.',
    ],
  },

  'good-samaritan': {
    title: 'Omuyambi ow’Ekisa ku Kkubo',
    shortTitle: 'Omusamaliya Omulungi',
    reference: 'Lukka 10:25–37',
    summary: 'Yesu yanyumya olugero olulaga nti okuba muliraanwa omulungi kwe kuyamba buli muntu yenna eyeetaaga mukwano.',
    imageAlt: 'Ekkubo ly’ekyalo eririmu omusana, omutambuze ow’ekisa ng’awa omutambuze akooye amazzi agannyogovu, ku mabbali g’endogoyi enteefu',
    memoryVerse: 'Yagalanga muliraanwa wo nga bwe weeyagala wekka.',
    memoryReference: 'Lukka 10:27',
    bigIdea: 'Buli eyeetaaga ekisa ye muliraanwa waffe, era emikono egiyamba gyakaayakana ng’omusana!',
    pages: [
      [
        'Muliraanwa Wange y’Ani?',
        'Olweggulo lumu olw’omusana, omuntu omu n’abuuza Yesu nti, "Nkolere ani ebirungi? Abaana b’oku luguudo lwaffe bokka?" Yesu n’amwenya, n’anyumya olugero lw’omutambuze eyali atambulira mu kkubo ery’enfuufu, ne yeesittala n’alumizibwa.',
        'Yesu yayagalanga okuddamu ebibuuzo ebinene n’engero ezisanyusa ezitayerabirwa!',
      ],
      [
        'Baayitawo Bwe Batyo',
        'Abantu babiri abaali banyiikivu baayita mu kkubo lye limu ne balaba omutambuze ng’atudde wansi. "Owaa, leero nnina emirimu mingi," bwe baalowooza, ne bayita mangu ku ludda olulala olw’ekkubo nga tebamubuuzizza wadde oba ali bulungi.',
        'Olowooza omutambuze oyo yawulira atya nga tewali ayimiridde?',
      ],
      [
        'Mukwano Ayimirira Okuyamba',
        'Awo omutambuze ow’omu kibuga ekirala ekiyitibwa Samaliya n’ajja n’endogoyi ye enteefu. Wadde nga baali tebamanyagana, Omusamaliya n’ayimirira amangu ddala! N’amuwa amazzi agannyogovu, n’amusiba ebiwundu, n’amutwala ku ndogoyi okutuuka mu kibuga.',
        'Ekisa tekirindirira muntu kufaanana naffe.',
      ],
      [
        'Beera Muyambi ng’Omusana',
        'Omuyambi ow’ekisa n’akakasa nti omusajja oyo afunye ekitanda ekirungi ne ssupu ey’ebbugumu okutuusa lwe yawona ddala. Yesu n’atunuulira bonna abaali bawuliriza, n’amwenya: "Mugende mubeere bayambi ab’ekisa nga ye!"',
        'Kintu ki kimu eky’ekisa ky’oyinza okukolera omuntu awaka oba ku ssomero leero?',
      ],
    ],
    quiz: [
      [
        'Ani eyayimirira okuyamba omutambuze eyali alumiziddwa ku kkubo?',
        ['Omusamaliya ow’ekisa', 'Omufumbi w’emigaati eyali ayanguwa', 'Tewali yayimirira', 'Kamuje alina otulo'],
        'Yee! Omusamaliya yayimirira amangu n’amulabirira mpola.',
        'Tunuulira erinnya ly’olugero!',
      ],
      [
        'Nsolo ki eyatwala omutambuze akooye okutuuka mu kibuga?',
        ['Ekikere', 'Endogoyi enteefu', 'Ekinyonyi ekiwanvu', 'Pengwini'],
        'Olabye bulungi! Omusamaliya yamussa ku ndogoyi ye enteefu.',
        'Erina amatu amawanvu era ekaaba nti "Hii-hoo!"',
      ],
      [
        'Yesu yayagala tuyige ki mu lugero luno?',
        ['Okuyita ku bantu mangu', 'Okugabana ne mikwano gyaffe gyokka', 'Okuba ab’ekisa eri buli eyeetaaga obuyambi', 'Obutatambula ku makubo n’akatono'],
        'Kirungi nnyo! Okuba muliraanwa omulungi kwe kulaga buli muntu ekisa.',
        'Lowooza ku Tteeka ery’Ezaabu: yagala abalala!',
      ],
    ],
    talk: [
      'Tuyinza tutya okutegeera ng’omuntu atuliraanye yeetaaga mukwano ow’ekisa?',
      'Kiki ekyafuula ekisa ky’Omusamaliya Omulungi eky’enjawulo ennyo?',
      'Kintu ki kimu eky’obuyambi ky’oyinza okukolera muliraanwa, muganda wo oba muyizi munno?',
      'Kola omulimu gumu ogw’obuyambi mu kyama oba wandiikira omuntu w’awaka ebigambo ebirungi.',
    ],
  },

  'jesus-calms-storm': {
    title: 'Yesu Akkakkanya Amayengo Amanene',
    shortTitle: 'Kibuyaga Akkakkana',
    reference: 'Makko 4:35–41',
    summary: 'Amayengo amanene bwe gaatiisa abayigirizwa, Yesu yazuukuka n’afuula kibuyaga amazzi amateefu ng’endabirwamu.',
    imageAlt: 'Eryato ery’emiti ery’abavubi ku mayengo amatono agamasamasa, ebitangaala by’enjuba ne musoke nga byakira Yesu ne mikwano gye',
    memoryVerse: 'Buli lwe ntya, nja kukwesiganga Ggwe.',
    memoryReference: 'Zabbuli 56:3',
    bigIdea: 'Ne bwe tuba nga twetooloddwa oluyoogaano oba ebitiisa, Yesu aleeta emirembe mu mitima gyaffe.',
    pages: [
      [
        'Olugendo lw’Eryato ku Nnyanja',
        'Oluvannyuma lw’olunaku oluwanvu olw’omusana ng’ayigiriza, Yesu ne mikwano gye ne balinnya eryato ery’emiti ery’abavubi okusomoka ennyanja emasamasa. Yesu yali akooye nnyo, n’agalamira ku mutto omugonvu emabega w’eryato, n’akwatibwa otulo.',
        'Amayengo amatono agasuukunda galinga oluyimba olwebasa!',
      ],
      [
        'Empewo n’Ekuntira Wuuu!',
        'Amangu ago, ebire ne bijja era empewo n’ekunta WUUU! Amayengo amanene ne gatandika okuyingira mu lyato. Mikwano gye ne batya nnyo, ne banguwa okuzuukusa Yesu: "Yesu! Tukwegayiridde tuyambe!"',
        'Okusaba Yesu obuyambi bulijjo kye kintu eky’amagezi ennyo.',
      ],
      [
        'Sirika, Teeka!',
        'Yesu n’ayimirira mpola, n’amwenyera mikwano gye abaali beeraliikirira, n’atunuulira ennyanja eyali eyoogaana. N’eddoboozi eddungi era ery’amaanyi n’agamba nti, "Sirika, teeka!" Amangu ago empewo n’eyimirira era amayengo ne gateeka ng’endabirwamu!',
        'N’empewo n’ennyanja biwulira eddoboozi lya Yesu.',
      ],
      [
        'Omusana Oluvannyuma lwa Kibuyaga',
        'Ebitangaala by’enjuba ebya zaabu ne biyita mu bire, bonna ne beewuunya n’essanyu! Yesu n’ajjukiza mikwano gye nti tebaalina kutya n’akatono kubanga Ye yali nabo mu lyato.',
        'Gezaako okussa omukka mpola era mu mirembe — nga ennyanja eyo enteefu!',
      ],
    ],
    quiz: [
      [
        'Yesu yali akola ki amayengo amanene bwe gaatandika?',
        ['Yali asiiga ebisosonkole langi', 'Yali yeebase mu mirembe', 'Yali azannya kawuna', 'Yali afumba ssupu'],
        'Yee! Yesu yali yeebase mu mirembe ku mutto emabega w’eryato.',
        'Mikwano gye baalina okumuzuukusa mpola.',
      ],
      [
        'Bigambo ki Yesu bye yayogera okukkakkanya empewo n’amayengo?',
        ['"Mugende mangu!"', '"Sirika, teeka!"', '"Mubuuke waggulu!"', '"Musule bulungi!"'],
        'Kituufu! "Sirika, teeka!" ennyanja yonna n’eteeka n’esirika.',
        'Bigambo bibiri ebiteefu eby’okusirika n’okuteeka.',
      ],
      [
        'Ani bulijjo abeera naffe bwe tuba nga tutidde?',
        ['Yesu', 'Tewali muntu', 'Okubwatuka', 'Omubbi w’oku nnyanja anyiize'],
        'Yee! Yesu abeera kumpi naffe era atuwa emirembe.',
        'Yali mu lyato wamu ne mikwano gye.',
      ],
    ],
    talk: [
      'Maloboozi ki agakuyamba okuwulira emirembe ng’enkuba ey’amaanyi etonnya ebweru?',
      'Amaka gaffe gayinza gakola ki ng’okweraliikirira kuleekaana ng’amayengo amanene?',
      'Olowooza mikwano gye baawulira batya ennyanja bwe yateeka ddala?',
      'Ssa omukka emirundi esatu mpola mu mirembe, era oyogere mpola nti, "Yesu ampa emirembe."',
    ],
  },

  'jesus-loves-children': {
    title: 'Yesu Ayagala Abaana Abato',
    shortTitle: 'Yesu n’Abaana',
    reference: 'Makko 10:13–16',
    summary: 'Abantu abakulu bwe baalowooza nti Yesu alina emirimu mingi nnyo ku lw’abaana, Yesu yaaniriza buli mwana n’omwenya omunene ogw’okwagala.',
    imageAlt: 'Yesu ng’aaniriza abaana abamwenya mu nnimiro y’ebimuli erimu omusana',
    memoryVerse: 'Muleke abaana abato bajje gye ndi.',
    memoryReference: 'Makko 10:14',
    bigIdea: 'Abaana tebabeera batono nnyo eri Yesu — bulijjo alina obudde okukuwuliriza n’okukwagala!',
    pages: [
      [
        'Okudduka Okulaba Yesu',
        'Olweggulo lumu olulungi, bamaama ne bataata baaleeta abaana baabwe nga babuukabuuka nga baserengeta olusozi oluliko omuddo okulaba Yesu. Baayagala abaana baabwe bawulire enseko za Yesu ez’essanyu era bafune omukisa gwe.',
        'Olowooza abaana baasanyuka okusisinkana Yesu?',
      ],
      [
        'Emirimu Mingi Nnyo? Nedda!',
        'Abayambi abamu abakulu ne bawuuba emikono ne bagamba nti, "Mulindeko! Yesu alina emboozi enkulu ez’abantu abakulu kaakano." Omwenya gw’abaana ne gukendeerako katono.',
        'Wali owuliddeko ng’abakulu baakuvaako kubanga balina emirimu mingi?',
      ],
      [
        'Mujje Wano, Abaana!',
        'Yesu yalaba ekyabaddewo n’anyeenya omutwe mpola. "Muleke abaana abato bajje gye ndi!" bwe yagamba n’okwagala. "Temubagaana! Abaana balina emitima egijjudde okwewuunya, era ekifo kyabwe kiri wano nange."',
        'Yesu ayagala okwagala kwo okumanya, ebibuuzo byo, n’enseko zo!',
      ],
      [
        'Okuwambaatira n’Emikisa',
        'Yesu n’atuula ku muddo oguliko omusana, n’awuliriza emboozi z’abaana, n’awa buli mulenzi na buli muwala omukisa n’essanyu. Ne bw’oba muto otya, Yesu ayagala okuba mukwano gwo emirembe gyonna!',
        'Tobeera muto nnyo okwagala Katonda n’okugabana essanyu lye!',
      ],
    ],
    quiz: [
      [
        'Lwaki abazadde baaleeta abaana baabwe eri Yesu?',
        ['Okugula omubisi', 'Yesu abawe omukisa', 'Okwazika enkumbi', 'Okunoonya enkoofiira ebuze'],
        'Yee! Abazadde baayagala Yesu amwenyere abaana baabwe era abawe omukisa.',
        'Baayagala ekintu eky’okwagala ku lw’abaana baabwe.',
      ],
      [
        'Yesu yagamba ki abayambi bwe baagezaako okugoba abaana?',
        ['"Mukomewo omwaka ogujja"', '"Muleke abaana abato bajje gye ndi!"', '"Musirike emirembe gyonna"', '"Mugende mulinnye olusozi"'],
        'Kale nnyo! Yesu bulijjo aaniriza abaana n’emikono emigolole.',
        'Yabayita basemberere okumpi.',
      ],
      [
        'Waliwo lw’oba muto nnyo okuba mukwano gwa Yesu?',
        ['Nedda! Yesu ayagala abaana kaakano', 'Oluvannyuma lw’emyaka 100 kyokka', 'Oboolyawo bw’omera ekirevu', 'Bw’oba omuwanvu ennyo kyokka'],
        'Okifunye! Yesu akwagala nga bw’oli kaakano.',
        'Yesu yamwenyera abaana ab’obunene bwonna!',
      ],
    ],
    talk: [
      'Singa osobola okutuula ku mabbali ga Yesu mu nnimiro eyo, wandimubuuzizza kibuuzo ki?',
      'Olowooza lwaki Yesu ayagala nnyo okwagala okumanya n’enseko z’abaana?',
      'Kiki ekikuleetera okuwulira ng’oyagalibwa era ng’owulirizibwa mu maka gaffe?',
      'Wuliriza nnyo omuntu omu ow’omu maka go leero.',
    ],
  },

  'josephs-coat': {
    title: 'Yusufu n’Ekkooti Ye eya Langi Nnyingi',
    shortTitle: 'Ekkooti ya Yusufu',
    reference: 'Olubereberye 37–45',
    summary: 'Yusufu yayambala ekkooti eya langi nga musoke, ne yeesiga Katonda mu nnaku enzibu, era n’asonyiwa baganda be n’okubawambaatira okunene.',
    imageAlt: 'Yusufu omuvubuka ng’amwenya ng’ayambadde ekkooti ey’emitendera egya langi mu nnimiro y’eŋŋaano eya zaabu erimu enkindu n’amayiba',
    memoryVerse: 'Katonda yakifuula ekirungi okuwonya obulamu bw’abantu bangi.',
    memoryReference: 'Olubereberye 50:20',
    bigIdea: 'Katonda bulijjo ali naawe — ne mu nnaku enzibu — era okusonyiwa kuleeta emirembe!',
    pages: [
      [
        'Ekirabo ky’Ekkooti nga Musoke',
        'Edda ennyo, taata omu erinnya lye Yakobo yali ayagala nnyo mutabani we Yusufu. N’awa Yusufu ekkooti ennungi ennyo eyatungibwa n’emitendera egya kyenvu ng’omusana, bbululu ng’eggulu, kiragala, n’emmyufu eyakaayakana! Yusufu n’azinazina n’essanyu mu nnimiro z’eŋŋaano eza zaabu.',
        'Wanditeeka langi ki ku kkooti ey’enjawulo ng’eya musoke?',
      ],
      [
        'Baganda Be Abaanyiiga',
        'Yusufu yalina ebirooto ebinene okuva eri Katonda, baganda be abakulu ne bamukwatirwa obuggya olw’ekkooti ye ennungi. Olunaku lumu, ne basalawo ekintu ekibi ennyo ne batwala Yusufu wala e Misiri. Wadde Yusufu yanakuwala era n’awulira ng’ali yekka, Katonda teyamuleka n’akatono.',
        'Buli lw’owulira ng’oli wekka, jjukira nti Katonda akyali naawe!',
      ],
      [
        'Okuyamba Obwakabaka Bwonna',
        'E Misiri, Yusufu yakola nnyo, n’asigala nga mwesigwa, era n’asaba Katonda amagezi. Yayamba kabaka okuterekera emmere ey’empeke mu materekero amanene ng’emyaka omusanvu egy’enjala teginnatuuka. Mangu ddala, amaka agaali galumwa enjala ne gajja okuva ewala okugula emmere!',
        'Okuba omwesigwa kuyinza kutya okuyamba abantu abakwetoolodde?',
      ],
      [
        'Okuwambaatira Okusinga Obunene',
        'Kati teebereza ani yajja e Misiri ng’anoonya emmere? Baganda ba Yusufu! Beewuunya okulaba Yusufu ng’omukulembeze ow’ekisa. Yusufu n’asiimuula amaziga ag’essanyu, n’asonyiwa baganda be ddala, n’abawambaatira bonna okuwambaatira okusinga obunene.',
        'Okusonyiwa omuntu kulinga okukkiriza omusana okuddamu okuyingira mu mutima gwo.',
      ],
    ],
    quiz: [
      [
        'Kirabo ki eky’enjawulo Yakobo kye yawa mutabani we Yusufu?',
        ['Olubaawo olw’okwesamba', 'Ekkooti eya langi nnyingi', 'Entuga ey’awaka', 'Engoma ennene ennyo'],
        'Yee! Kitaawe wa Yusufu yamuwa ekkooti ey’emitendera egya langi ezakaayakana.',
        'Lowooza ku kyambalo ekifaanana nga musoke.',
      ],
      [
        'Yusufu yayamba atya abantu b’e Misiri mu myaka egy’enjala?',
        ['Yaterekera emmere ey’empeke ey’enjawulo', 'Yakweka ebijiiko byonna', 'Yazimba ekyuma ekiwuuta ekinene', 'Yasaabala n’agenda wala'],
        'Weebale nnyo! Katonda yawa Yusufu amagezi okuterekera buli muntu emmere nnyingi.',
        'Amaka agalumwa enjala gasinga kwetaaga ki ng’ebirime tebyamera?',
      ],
      [
        'Yusufu yakola ki baganda be bwe bajja okumulaba?',
        ['Yabagoba', 'Yabasonyiwa n’abawambaatira', 'Yeekweka emabega w’enkindu', 'Yabakasukira eŋŋaano'],
        'Kale nnyo! Yusufu yasonyiwa baganda be n’abalaga okwagala kwa Katonda.',
        'Yalonda ekisa n’okuwambaatira okunene okw’okwagala.',
      ],
    ],
    talk: [
      'Wanditunga langi ki ku kkooti yo eya langi nnyingi?',
      'Lwaki okusonyiwa omuntu kuyinza okuba okuzibu ku ntandikwa — ate ne kuba kulungi oluvannyuma?',
      'Yusufu yasigala atya nga wa kisa era mwesigwa ne bwe yali ayisibwa bubi?',
      'Gamba nti "Nkusonyiwa" oba wambaatira omuntu okuleeta emirembe singa waliwo eyalumiziddwa omutima leero.',
    ],
  },

  'baby-jesus': {
    title: 'Omwana Yesu n’Emmunyeenye Eyakaayakana',
    shortTitle: 'Omwana Yesu',
    reference: 'Lukka 2:1–20',
    summary: 'Wansi w’emmunyeenye eya zaabu eyakaayakana e Besirekemu, Katonda yatuma ekirabo ekisinga byonna — omwana omuto Yesu!',
    imageAlt: 'Emmunyeenye eya zaabu ng’eyakira ekiyumba ky’ensolo eky’emiti e Besirekemu, ne Maliyamu, Yusufu, omwana Yesu mu kisibo, akaliga n’endogoyi',
    memoryVerse: 'Leero azaaliddwa gye muli Omulokozi!',
    memoryReference: 'Lukka 2:11',
    bigIdea: 'Yesu kye kirabo ekisinga obukulu eky’okwagala kwa Katonda, eyazaalibwa okuleeta essanyu n’emirembe mu nsi yonna!',
    pages: [
      [
        'Olugendo e Besirekemu',
        'Maliyamu ne Yusufu baatambula mu kkubo ery’enfuufu eryali likyukakyuka okutuuka mu kabuga akasirifu akayitibwa Besirekemu. Buli nnyumba y’abagenyi mu kabuga yali ejjudde ddala, n’olwekyo omuntu ow’ekisa n’abawa ekiyumba ekitono eky’ebbugumu ensolo enteefu mwe zaawummuliranga ekiro.',
        'Teebereza ng’owulira ebigere by’endogoyi n’amaloboozi g’obuwuka ekiro ebweru!',
      ],
      [
        'Ekitanda eky’Essubi',
        'Mu kiro ekyo kyennyini, omwana Yesu n’azaalibwa! Maliyamu n’amuzinga bulungi mu ngoye ennyimpi n’amugalamiza mpola mu kisibo eky’emiti ekyali kijjudde essubi eriyonjo. Akaliga akeeru ne kazibiriza amaaso nga katunuulira Kabaka oyo omuggya.',
        'Yesu teyeetaaga lubiri olw’ekitiibwa — yajja okumpi n’abantu bonna.',
      ],
      [
        'Bamalayika Nga Bayimba mu Ggulu',
        'Ku busozi obusirifu ebweru w’akabuga, abasumba baali bakuuma endiga zaabwe wansi w’eggulu eryali ekizikiza. Amangu ago, malayika ow’ekitangaala n’abalabikira n’agamba nti, "Temutya! Mbaleetedde essanyu lingi!" Awo ekibiina kyonna ekya bamalayika ne kijjula eggulu nga kitendereza Katonda.',
        'Wandiyimbye luyimba ki olw’essanyu singa olaba bamalayika mu ggulu?',
      ],
      [
        'Okugoberera Emmunyeenye eya Zaabu',
        'Abasumba abaali basanyuse ne banguwa okugenda butereevu e Besirekemu, ne bamwenya bwe baalaba omwana omuto Yesu nga yeebase wansi w’emmunyeenye eyakaayakana. Katonda yali atuukirizza ekisuubizo kye ekisinga obunene, n’atuma okwagala kwe mu nsi!',
        'Osobola okwebaza Katonda ekiro kya leero olw’ekirabo kye ekirungi, Yesu.',
      ],
    ],
    quiz: [
      [
        'Omwana Yesu yazaalibwa mu kabuga ki?',
        ['Besirekemu', 'Ekibuga ky’Ebire', 'Nineeve', 'Ekizinga kya Musoke'],
        'Yee! Maliyamu ne Yusufu baatambula okutuuka mu kabuga akasirifu ak’e Besirekemu.',
        'Kitandika n’ennukuta B!',
      ],
      [
        'Maliyamu yagalamiza wa omwana Yesu?',
        ['Ku katanda akabuukirwako', 'Mu kisibo eky’emiti ekirimu essubi', 'Mu lyato ery’amatanga', 'Ku ggaali'],
        'Kituufu! Omwana Yesu yeebaka bulungi mu kisibo ekiyonjo eky’essubi.',
        'Kyali kibokisi mwe baliisiza ensolo munda mu kiyumba.',
      ],
      [
        'Baani abaayimba ennyimba z’essanyu mu ggulu okubuulira abasumba amawulire amalungi?',
        ['Ebikere', 'Bamalayika', 'Bamuje', 'Abavuzi b’amaato'],
        'Kale nnyo! Ekibiina kyonna ekya bamalayika kyajaguza okuzaalibwa kwa Yesu.',
        'Abayambi ba Katonda ab’enjawulo ab’omu ggulu baayakira eggulu ery’ekiro!',
      ],
    ],
    talk: [
      'Olowooza kyali kitya munda mu kiyumba ekyo ekisirifu wansi w’emmunyeenye eya zaabu?',
      'Lwaki Katonda yatuma omwana omuto Yesu mu kisibo mu kifo ky’olubiri?',
      'Kirabo ki eky’ekisa kye tuyinza okugabana okujaguza okwagala kwa Katonda wiiki eno?',
      'Tunuulira emmunyeenye ekiro kya leero weebaze Katonda olw’okutuma Yesu.',
    ],
  },

  'lost-sheep': {
    title: 'Akaliga Akatono Akaabula',
    shortTitle: 'Endiga Ebuze',
    reference: 'Lukka 15:1–7',
    summary: 'Akaliga kamu akatono bwe kaabula, omusumba ow’okwagala yakanoonya buli wantu okutuusa lwe yakakomyawo awaka nga kalamu.',
    imageAlt: 'Omusumba ow’ekisa ng’amwenya ng’awambaatira akaliga akeeru akasanyufu ku lusozi olwa kiragala oluliko ebimuli',
    memoryVerse: 'Musanyuke wamu nange; nzudde endiga yange eyali ebuze!',
    memoryReference: 'Lukka 15:6',
    bigIdea: 'Oli wa muwendo nnyo eri Katonda — takwerabira n’akatono era bulijjo asembeza abaana be!',
    pages: [
      [
        'Okubala Endiga Kikumi',
        'Yesu yanyumya olugero olulungi olw’omusumba ow’ekisa eyalabiriranga endiga kikumi. Buli kawungeezi, yazibalanga bulungi nga zigenda mu ddundiro ku lusozi olwa kiragala: kyenda mu musanvu, kyenda mu munaana, kyenda mu mwenda... lindako katono!',
        'Gezaako okubala okutuuka ku kkumi ku ngalo zo nga omusumba bwe yakebera ekisibo kye!',
      ],
      [
        'Akaliga Akatono Kagenze Wa?',
        'Akaliga kamu akatono kaali tekaliiwo! Kaali kagoberedde ekiwojjolo ne kava ku kkubo ery’omuddo. Omusumba n’ateeka endiga ekyenda mu mwenda mu kifo ekirungi, n’ayanguwa okugenda okunoonya mukwano gwe omu eyali abuze.',
        'Olowooza lwaki omusumba yafaayo nnyo ku ndiga emu yokka?',
      ],
      [
        'Ku Busozi ne mu Bimuli',
        'Omusumba n’akeeta emabega w’emizeyituuni emiwanvu, n’awuliriza ku mabbali g’obugga obukulukuta, n’ayita mpola mu ddundiro lyonna. Ku nkomerero, n’awulira akaloboozi akatono "Mee!" nga kava emabega w’ekisaka!',
        'Osobola okugamba mpola "Mee!" ng’akaliga akalina otulo?',
      ],
      [
        'Mulamu ku Bibegabega Bye',
        'Omusumba n’aseka n’essanyu, n’asitula akaliga n’akawambaatira, n’akasitula ku bibegabega bye okutuuka awaka! "Kale nnyo!" bwe yagamba mikwano gye. "Tujaguze kubanga akaliga kange akaali kabuze kazuuliddwa!" Yesu ayagala buli omu ku ffe mu ngeri y’emu.',
        'Katonda amanyi erinnya lyo era akwagala okusinga bw’oyinza okubala!',
      ],
    ],
    quiz: [
      [
        'Omusumba ow’ekisa yalina endiga mmeka mu kisibo kye kyonna?',
        ['Endiga 5', 'Endiga 100', 'Endiga 2', 'Endiga 1,000,000'],
        'Yee! Yabala endiga 99 n’amanya nti akaliga 1 akatono kabuze.',
        'Kyenda mu mwenda wogattako emu efuuka...',
      ],
      [
        'Omusumba yakola ki bwe yakizuula nti endiga emu ebuze?',
        ['Yagenda ne yeebaka', 'Yaginoonya okutuusa lwe yagizuula', 'Yagula enfudu', 'Yagyerabira'],
        'Kituufu! Yanoonya buli wantu okutuusa akaliga ke akatono lwe kaali bulungi.',
        'Omusumba omulungi ayagala buli ndiga gy’alabirira.',
      ],
      [
        'Olugero luno lutujjukiza ki ku kwagala kwa Katonda?',
        ['Katonda yeerabira abaana abato', 'Katonda amanyi era ayagala buli omu ku ffe', 'Katonda ayagala abantu abawanvu bokka', 'Endiga zisobola okubuuka mu bbanga'],
        'Kale nnyo! Buli muntu wa muwendo eri Katonda.',
        'Ne akaliga kamu akatono kaali ka muwendo ekimala okujaguzibwa!',
      ],
    ],
    talk: [
      'Wali obuzizzaako ekintu ky’ozannyisa ky’osinga okwagala, n’osanyuka nnyo bwe wakizuula?',
      'Owulira otya okumanya nti Katonda anoonya era ayagala buli muntu?',
      'Ani gwe tuyinza okwaniriza mu mizannyo gyaffe oba ku mmeeza aleme kuwulira ng’asuuliddwa?',
      'Yita omuntu alabika ng’ali yekka yeegatte ku muzannyo, oba mumwenyere.',
    ],
  },

  'loaves-and-fish': {
    title: 'Emigaati Etaano n’Ebyennyanja Bibiri',
    shortTitle: 'Emigaati n’Ebyennyanja',
    reference: 'Yokaana 6:1–14',
    summary: 'Omulenzi ow’ekisa yagabana akasero ke akatono ak’emmere ne Yesu — Yesu n’akafuula embaga ey’essanyu ey’enkumi n’enkumi z’abantu!',
    imageAlt: 'Omulenzi omusanyufu ng’asitudde akasero akalimu emigaati egya zaabu n’ebyennyanja bibiri ku mabbali g’ennyanja erimu omusana n’amaka agasanyuse',
    memoryVerse: 'Katonda ayagala oyo agaba n’omutima omusanyufu.',
    memoryReference: '2 Abakkolinso 9:7',
    bigIdea: 'Ne ekikolwa ekitono eky’okugabana kifuuka ekintu eky’ekitalo mu mikono gya Katonda!',
    pages: [
      [
        'Embaga Ennene ku Lusozi',
        'Olunaku lumu olw’omusana, enkumi n’enkumi za bamaama, bataata, bajjajja n’abaana baatuula ku lusozi oluliko omuddo okumpi n’ennyanja ebbululu okuwulira engero za Yesu ennungi. Enjuba bwe yalinnya waggulu, embuto za buli muntu ne zitandika okuwuluguma olw’enjala!',
        'Mmere ki gy’osinga okwagala okutwala ng’ogenda okulira ebweru?',
      ],
      [
        'Akasero k’Emmere k’Omulenzi Omu',
        'Abayambi ba Yesu ne beebuuza nti, "Tunaggya wa emmere emala abantu bano bonna?" Mu kaseera ako, omulenzi omusanyufu n’ajja mu maaso ng’asitudde akasero ke akaalukibwa. Munda mwalimu emigaati etaano egya zaabu n’ebyennyanja bibiri ebitono.',
        'Omulenzi yali muto, naye yali muvumu ekimala okugabana byonna bye yalina!',
      ],
      [
        'Weebale, Katonda!',
        'Yesu n’amwenyera omulenzi n’okwagala, n’asitula emigaati n’ebyennyanja, n’asaba Katonda essaala ey’okwebaza ey’essanyu. Awo n’atandika okumenyaamenya n’agabira mu bisero. Lindako — emmere n’eyeeyongera okweyongera!',
        'Okugabana kusinga okuwooma bwe tusooka okwebaza Katonda.',
      ],
      [
        'Ebisero Kkumi na Bibiri Byafikkawo',
        'Buli muntu n’alya okutuusa olubuto lwe lwakkuta era nga musanyufu! Abayambi bwe baakuŋŋaanya obutundutundu obwafikkawo, ne bujjuza ebisero kkumi na bibiri byonna. Ne emmere entono egabibwa n’okwagala esobola okuwa ekibiina ekinene omukisa!',
        'Kintu ki kimu ekitono eky’ekisa ky’oyinza okugabana n’omuntu enkya?',
      ],
    ],
    quiz: [
      [
        'Kiki ekyali mu kasero akatono ak’omulenzi?',
        ['Emigaati etaano n’ebyennyanja bibiri', 'Kapati kkumi', 'Emiyembe esatu', 'Ensujju emu ennene ennyo'],
        'Yee! Emigaati etaano egya zaabu n’ebyennyanja bibiri ebitono.',
        'Tunuulira erinnya ly’olugero ofune akabonero!',
      ],
      [
        'Yesu yakola ki nga tannagabana migaati n’ebyennyanja?',
        ['Yabikweka emabega w’ejjinja', 'Yasaba Katonda essaala ey’okwebaza', 'Yagenda okuvuba', 'Yeebaka'],
        'Kituufu! Yesu bulijjo yeebazanga Katonda nga tannalya.',
        'Naffe tukola bwe tutyo bwe tukwata emikono gyaffe nga tetunnalya kyeggulo!',
      ],
      [
        'Ebisero bimeka eby’emmere ebyafikkawo ku nkomerero?',
        ['Tewali', 'Ebisero kkumi na bibiri ebijjudde', 'Ekitundu ky’akakunkumuka', 'Ekijiiko kimu ekitono'],
        'Kya kitalo! Bonna baalya ne bakkuta, ebisero kkumi na bibiri ne bifikkawo!',
        'Gwe muwendo gwe gumu n’ogw’amagi dazini emu!',
      ],
    ],
    talk: [
      'Kyandibadde kyangu oba kizibu omulenzi okugabana emmere ye yonna?',
      'Kintu ki ekitono ky’olina ekiyinza okusanyusa omuntu omulala leero?',
      'Mmere ki ewooma gy’osinga okwebaliza ekiro kya leero?',
      'Gabana akantu k’okulya, eky’okuzannyisa, oba ebigambo ebirungi n’omuntu enkya n’essanyu.',
    ],
  },
};
