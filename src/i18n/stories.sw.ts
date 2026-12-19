import type { StoryTexts } from './storyText';

/**
 * Kiswahili text for the 12 Bible stories.
 * Book names follow the Swahili Union Version (Mwanzo, Luka, Marko…).
 * Quiz options stay in the same order as English — the right answer must not move.
 */
export const STORIES_SW: StoryTexts = {
  creation: {
    title: 'Mungu Aumba Ulimwengu Mzuri',
    shortTitle: 'Uumbaji',
    reference: 'Mwanzo 1',
    summary: 'Jinsi Mungu alivyopaka anga rangi, akajaza bahari samaki wanaorukaruka, na kutuandalia nyumba nzuri yenye furaha.',
    imageAlt: 'Jua likichomoza juu ya milima ya kijani, kijito cha buluu kinachometameta, maua ya porini, swala mdogo na ndege',
    memoryVerse: 'Mungu akaona kila kitu alichokifanya, na tazama, ni chema sana!',
    memoryReference: 'Mwanzo 1:31',
    bigIdea: 'Mungu anapenda kuumba vitu vizuri — na alikuumba wewe kwa namna ya pekee pia!',
    pages: [
      [
        'Iwe Nuru!',
        'Zamani sana, kabla ya kuwepo viwanja vya michezo, watoto wa mbwa, au hadithi za usiku, kila kitu kilikuwa kimya na giza. Kisha Mungu akasema kwa sauti ya upole na yenye nguvu: "Iwe nuru!" Whuuu! Mwanga wa jua ukang’aa, na Mchana na Usiku vikaanza.',
        'Jaribu kufumbua macho yako polepole, ujione ukiliona jua la kwanza kabisa likichomoza!',
      ],
      [
        'Anga la Buluu na Bahari Zinazomwagika',
        'Kisha Mungu akatandaza anga kubwa la buluu juu sana, akalijaza mawingu meupe laini. Akakusanya maji yanayometameta yakawa bahari pana, na milima mikavu ya kijani ikachungulia juu yake.',
        'Kila mto, ufukwe na tone la mvua lilianzia katika mawazo ya Mungu.',
      ],
      [
        'Maua, Nyota na Wanyama',
        'Mungu akapanda miti mirefu, maembe matamu, na maua ya rangi zote. Akaliweka jua la dhahabu, mwezi wenye usingizi, na mamilioni ya nyota zinazometameta. Kisha akaujaza ulimwengu samaki wanaoogelea, ndege wanaoimba, sungura wanaorukaruka, na simba wanaonguruma!',
        'Ni mnyama gani unayempenda zaidi kati ya wale Mungu aliowaumba?',
      ],
      [
        'Uumbaji Bora wa Mungu: Wewe!',
        'Siku ya sita, Mungu akawaumba watu ili wampende, wacheke pamoja, na waitunze vizuri bustani yake nzuri ya ulimwengu. Kisha siku ya saba, Mungu akapumzika na kutabasamu kwa sababu kila kitu kilikuwa chema sana.',
        'Kupumzika ni zawadi kutoka kwa Mungu, kama vile kucheza na kugundua vitu vipya.',
      ],
    ],
    quiz: [
      [
        'Ni kitu gani cha kwanza kabisa Mungu alichofanya wakati ulimwengu ulikuwa na giza?',
        ['Nuru', 'Baiskeli', 'Mipira', 'Chapati'],
        'Ndiyo! Mungu alisema "Iwe nuru!" na mwanga wa jua ukaanza.',
        'Fikiria kitu kinachogeuza giza kuwa mchana.',
      ],
      [
        'Mungu aliwaumba akina nani ili wawatunze wanyama na kuufurahia ulimwengu?',
        ['Roboti', 'Watu', 'Mawingu', 'Mawe'],
        'Sawa kabisa! Mungu aliwaumba watu kwa namna ya pekee ili tumpende na kuutunza ulimwengu wake.',
        'Jiangalie kwenye kioo upate dokezo!',
      ],
      [
        'Mungu alifanya nini siku ya saba?',
        ['Alipanda chombo cha angani', 'Alijenga ngome', 'Alipumzika na kutabasamu', 'Alificha jua'],
        'Kazi nzuri sana! Mungu alipumzika kwa sababu ulimwengu wake mzuri ulikuwa umekamilika.',
        'Baada ya kufanya kazi kwa siku sita kubwa, ni nini kinachopendeza sana?',
      ],
    ],
    talk: [
      'Ni mnyama gani wa kuchekesha au wa ajabu zaidi Mungu aliyemuumba, na kwa nini unampenda?',
      'Kama ungeweza kubuni ua jipya kabisa, lingekuwa na rangi gani na harufu gani?',
      'Familia yetu inaweza kuutunza vipi ulimwengu wa Mungu wiki hii?',
      'Tafuta vitu vitatu nje leo na useme, "Asante, Mungu, kwa kukiumba hicho!"',
    ],
  },

  'noahs-ark': {
    title: 'Nuhu na Safina Kubwa ya Upinde wa Mvua',
    shortTitle: 'Safina ya Nuhu',
    reference: 'Mwanzo 6–9',
    summary: 'Nuhu alimsikiliza Mungu kwa makini, akajenga hifadhi kubwa ya wanyama inayoelea, na akaona ahadi ya upinde wa mvua wa kwanza kabisa.',
    imageAlt: 'Safina ya mbao ya Nuhu ikielea juu ya maji tulivu chini ya upinde wa mvua mkubwa, na jozi za wanyama wanaotabasamu',
    memoryVerse: 'Nimeweka upinde wangu mawinguni kuwa ishara ya ahadi yangu.',
    memoryReference: 'Mwanzo 9:13',
    bigIdea: 'Mungu hutimiza ahadi zake daima, na kumsikiliza hutuweka salama.',
    pages: [
      [
        'Kazi Kubwa ya Ujenzi',
        'Zamani sana, watu wengi walisahau kuwa wema. Mtu mmoja aitwaye Nuhu bado alimpenda Mungu na kumsikiliza. Mungu akamwambia Nuhu, "Mvua kubwa inakuja. Jenga mashua kubwa sana ya mbao iitwayo safina!"',
        'Ko, ko, ko! Nuhu alifanya kazi kwa bidii hata majirani walipoona ni ajabu kujenga mashua nchi kavu.',
      ],
      [
        'Wawili Wawili!',
        'Safina ilipokuwa tayari, Mungu akawaleta wanyama wakaingia ndani wakitembea. Twiga warefu, tembo wapole, kondoo wenye manyoya, na wadudu wadogo walikuja wawili wawili — mama mmoja na baba mmoja wa kila aina!',
        'Unaweza kuwaza kelele zilizokuwa ndani ya hifadhi ile ya wanyama inayoelea?',
      ],
      [
        'Matone ya Mvua na Amani',
        'Mvua ilinyesha tiririri kwa siku arobaini mchana na usiku, maji yakafunika kila kitu. Ndani ya safina, Nuhu, familia yake, na wanyama wote walikaa na joto, wakiwa wakavu na salama huku Mungu akiwalinda.',
        'Mungu alimkumbuka Nuhu kila siku mpaka jua lilipochungulia tena.',
      ],
      [
        'Ahadi ya Rangi Angani',
        'Nuhu akamtuma njiwa mweupe mpole, naye akarudi amebeba jani bichi la kijani! Ardhi ilikuwa imekauka tena. Wote wakatoka nje kwa furaha, na Mungu akachora upinde wa mvua unaong’aa angani kuwa ahadi ya upendo wake.',
        'Kila mara unapoona upinde wa mvua, kumbuka kwamba Mungu hutimiza ahadi zake.',
      ],
    ],
    quiz: [
      [
        'Wanyama waliingiaje katika mashua kubwa ya mbao ya Nuhu?',
        ['Kila mmoja peke yake', 'Wawili wawili', 'Watano ndani ya mkokoteni', 'Wakiteleza kwa magurudumu'],
        'Hongera! Jozi za wanyama ziliingia ndani, wawili wawili.',
        'Kila mnyama alikuja na mwenzake mmoja.',
      ],
      [
        'Ndege gani alimrudishia Nuhu jani bichi la kijani?',
        ['Pengwini', 'Korongo', 'Njiwa mweupe', 'Mbuni'],
        'Unakumbuka vizuri! Njiwa mweupe alionyesha kwamba miti na nchi kavu vimerudi.',
        'Ni ndege mdogo mweupe wa amani.',
      ],
      [
        'Mungu aliweka ahadi gani ya rangi angani?',
        ['Upinde wa mvua', 'Tiara kubwa', 'Taa ya karatasi', 'Puto la kijani'],
        'Ndiyo! Upinde wa mvua unatukumbusha kwamba Mungu hutimiza ahadi zake daima.',
        'Unapinda angani kwa rangi nyekundu, machungwa, njano, kijani, buluu na zambarau.',
      ],
    ],
    talk: [
      'Ni jozi gani ya wanyama ingekuwa na kelele zaidi ndani ya safina ya Nuhu?',
      'Ni nini kinakusaidia kuendelea kusikiliza kazi inapoonekana kubwa sana kama mashua ya Nuhu?',
      'Unapoona upinde wa mvua, unatukumbusha ahadi gani?',
      'Timiza ahadi moja ndogo leo kwa tabasamu la furaha.',
    ],
  },

  'david-goliath': {
    title: 'Daudi Mdogo Ni Jasiri Sana',
    shortTitle: 'Daudi Jasiri',
    reference: '1 Samweli 17',
    summary: 'Hata mvulana mdogo mchungaji anaweza kuwa jasiri sana anapojua Mungu yuko pamoja naye.',
    imageAlt: 'Daudi kijana mchungaji akitabasamu kwenye kilima cha kijani chenye jua, akizungukwa na kondoo weupe',
    memoryVerse: 'Naweza kuwa hodari na jasiri kwa sababu Bwana Mungu wangu yu pamoja nami.',
    memoryReference: 'Yoshua 1:9',
    bigIdea: 'Si lazima uwe mkubwa kuliko wote ili ufanye mambo makubwa na mazuri pamoja na Mungu!',
    pages: [
      [
        'Mchungaji Aliyeimba',
        'Daudi alikuwa kaka mdogo kabisa katika familia yake. Kaka zake wakubwa walikuwa askari warefu, lakini Daudi aliwatunza kondoo weupe kwenye vilima vyenye jua. Alipenda kupiga kinubi na kuimba nyimbo kuhusu jinsi Mungu alivyo mwema na mwenye nguvu.',
        'Daudi alijifunza kumtumaini Mungu kila siku alipokuwa akichunga kondoo.',
      ],
      [
        'Tatizo Kubwa Sana',
        'Siku moja, mnyanyasaji mkubwa sana aitwaye Goliathi aliwapigia kelele za kutisha watu wa Mungu. Askari wote wakubwa walisimama kimya ndani ya mavazi yao ya chuma kwa sababu Goliathi alikuwa mrefu kama mti! Hakuna aliyetaka kusogea mbele.',
        'Hata watu wazima wakati mwingine husahau jinsi Mungu alivyo mkuu jambo linapotisha.',
      ],
      [
        'Mawe Matano Laini',
        'Daudi aliwaletea kaka zake chakula, akasikia kelele zile. "Msiogope," Daudi akasema kwa ujasiri. "Mungu alinisaidia kuwalinda kondoo wangu, naye atanisaidia sasa!" Akaokota mawe matano laini ya mtoni badala ya mavazi mazito ya chuma.',
        'Daudi hakuhitaji mavazi ya kifahari ya vita kwa sababu alimtumaini Mungu kwa moyo wake wote.',
      ],
      [
        'Shujaa Mdogo, Mungu Mkuu',
        'Daudi alisogea mbele akitabasamu kwa ujasiri, akijua hayuko peke yake. Kwa msaada wa Mungu, jiwe moja dogo laini lilimwangusha yule jitu mwenye kelele, na wote wakashangilia kwa furaha! Mungu alionyesha kwamba ukubwa haujalishi Yeye akiwa upande wako.',
        'Unapojiona mdogo au una wasiwasi, kumbuka kwamba Mungu yuko pamoja nawe.',
      ],
    ],
    quiz: [
      [
        'Daudi kijana alikuwa akifanya kazi gani kabla ya kukutana na Goliathi?',
        ['Kuoka mikate', 'Kuchunga kondoo', 'Kuendesha treni', 'Kupaka mashua rangi'],
        'Ndiyo! Daudi alikuwa mvulana mchungaji mwaminifu aliyewatunza kondoo wake.',
        'Ni wanyama weupe wenye manyoya wanaosema "Mee!"',
      ],
      [
        'Daudi aliokota mawe mangapi laini kutoka mtoni?',
        ['Matano', 'Hamsini', 'Mia moja', 'Hakuna hata moja'],
        'Sawa kabisa! Aliokota mawe matano madogo laini.',
        'Hesabu vidole vya mkono wako mmoja!',
      ],
      [
        'Kwa nini Daudi alikuwa jasiri wakati wengine wote waliogopa?',
        ['Alikuwa na viatu vikubwa sana', 'Alimtumaini Mungu kuwa yu pamoja naye', 'Alivaa joho la dhahabu', 'Aliweza kuruka angani'],
        'Jibu zuri sana! Kujua kwamba Mungu yu pamoja nasi hutufanya kuwa jasiri kweli.',
        'Ni Mtu mwenye nguvu kuliko jitu lolote.',
      ],
    ],
    talk: [
      'Ni lini ulijisikia na wasiwasi au mdogo, lakini ukajaribu kuwa jasiri hata hivyo?',
      'Ni wimbo gani au kumbukumbu gani ya furaha inayotuliza moyo wako jambo linapoonekana kubwa?',
      'Unaweza kumtia nani moyo awe jasiri wiki hii?',
      'Jiambie: "Mungu yu pamoja nami, kwa hiyo naweza kuwa jasiri!"',
    ],
  },

  'daniel-lions': {
    title: 'Danieli na Simba Wenye Usingizi',
    shortTitle: 'Danieli na Simba',
    reference: 'Danieli 6',
    summary: 'Danieli aliendelea kuongea na Mungu kila siku, na Mungu akamtuma malaika awageuze simba wakali kuwa marafiki wanaosinzia.',
    imageAlt: 'Danieli kijana ametulia ndani ya pango lenye mwanga, akizungukwa na simba watatu wakubwa wa dhahabu wenye usingizi',
    memoryVerse: 'Mungu wangu amemtuma malaika wake, akavifunga vinywa vya simba.',
    memoryReference: 'Danieli 6:22',
    bigIdea: 'Unaweza kumwomba Mungu mahali popote, naye hukulinda mchana na usiku.',
    pages: [
      [
        'Maombi Matatu Kila Siku',
        'Danieli alikuwa mfanyakazi mwaminifu sana na msaidizi mzuri wa mfalme. Asubuhi, mchana na usiku, Danieli alifungua dirisha lake na kumshukuru Mungu kwa maombi. Kuongea na Mungu ndiyo ilikuwa sehemu aliyoipenda zaidi kila siku!',
        'Ni wakati gani unapenda kumwambia Mungu asante?',
      ],
      [
        'Sheria ya Hila',
        'Wasaidizi fulani wenye wivu walimdanganya mfalme akatia sahihi sheria ya ajabu: "Kwa siku thelathini, hakuna mtu atakayemwomba yeyote isipokuwa mfalme!" Danieli aliisikia sheria hiyo, akavuta pumzi ndefu, akaendelea kumpenda Mungu na kumwomba hata hivyo.',
        'Kufanya jambo lililo sawa kunahitaji wema na ujasiri wa kweli.',
      ],
      [
        'Pango Lililojaa Simba',
        'Mfalme alihuzunika sana, kwa sababu ilimbidi kufuata sheria yake mwenyewe na kumweka Danieli ndani ya pango lenye simba wenye njaa. Mfalme alikesha usiku mzima akiwa na wasiwasi — lakini ndani ya pango, jambo la ajabu likatokea!',
        'Mungu alimtuma malaika mpole awaweke simba watulivu na wenye usingizi.',
      ],
      [
        'Habari za Asubuhi, Mfalme!',
        'Alfajiri na mapema, mfalme aliharakisha kwenda pangoni akaita, "Danieli, je, Mungu wako amekuokoa?" Danieli akatabasamu akajibu, "Ndiyo! Mungu amenilinda salama kabisa usiku mzima!" Ufalme wote ukajifunza jinsi Mungu alivyo wa ajabu.',
        'Simba wale walikuwa kama mito mikubwa ya joto usiku mzima!',
      ],
    ],
    quiz: [
      [
        'Danieli aliomba kwa Mungu mara ngapi kila siku?',
        ['Mara moja kwa mwaka', 'Mara tatu kwa siku', 'Jumanne tu', 'Hata mara moja'],
        'Ndiyo! Asubuhi, mchana na usiku, Danieli aliongea na Mungu.',
        'Wakati wa kifungua kinywa, chakula cha mchana na chakula cha jioni!',
      ],
      [
        'Mungu alimtuma nani kuwanyamazisha na kuwatuliza simba?',
        ['Mzima moto', 'Malaika', 'Mchekeshaji wa sarakasi', 'Filimbi yenye kelele'],
        'Kazi nzuri! Mungu alimtuma malaika wake akavifunga vinywa vya simba.',
        'Ni msaidizi maalum wa mbinguni aliyetumwa na Mungu.',
      ],
      [
        'Mfalme alijisikiaje alipomwona Danieli yu salama asubuhi iliyofuata?',
        ['Alifurahi sana', 'Alikuwa na usingizi', 'Alikasirika', 'Alichoka'],
        'Umepata! Mfalme alishangilia kwa furaha kwa sababu rafiki yake Danieli alikuwa salama.',
        'Alikuwa na wasiwasi usiku mzima, kisha akapata habari njema sana!',
      ],
    ],
    talk: [
      'Unafikiri kwa nini Danieli aliendelea kuomba hata wengine walipomwambia aache?',
      'Kama ungempa mmoja wa simba wale wenye usingizi jina la utani, lingekuwa lipi?',
      'Ni tabia gani moja nzuri ambayo familia yetu inataka kuendelea nayo kila siku?',
      'Sema sala fupi ya shukrani kabla ya kulala usiku wa leo.',
    ],
  },

  'jonah-big-fish': {
    title: 'Yona na Samaki Mkubwa',
    shortTitle: 'Samaki wa Yona',
    reference: 'Yona 1–3',
    summary: 'Yona alijaribu kusafiri mbali na kazi ya Mungu, akapanda kwa kushtukiza ndani ya samaki mkubwa, na akajifunza kuhusu nafasi ya pili.',
    imageAlt: 'Yona ufukweni kando ya samaki mkubwa wa buluu katika mawimbi yenye jua',
    memoryVerse: 'Nilipojiona nimepotea, nilimwita Bwana, naye akanijibu.',
    memoryReference: 'Yona 2:2',
    bigIdea: 'Mungu anapenda kutupa nafasi ya pili tunaposema samahani na kujaribu tena.',
    pages: [
      [
        'Njia Isiyo Sahihi!',
        'Mungu alimwomba Yona aende katika mji uitwao Ninawi kuwaeleza watu ujumbe wa kuwa wema. Yona aliogopa na hakutaka kwenda, kwa hiyo akapanda meli ya mbao iliyokuwa ikienda upande mwingine kabisa!',
        'Lo! Huwezi kujificha kwa Mungu, kwa sababu anakupenda kila mahali.',
      ],
      [
        'Chubwi, Chubwi, Gubu!',
        'Upepo mkubwa ukaitikisa meli. Yona alijua hakutii, kwa hiyo akawaambia mabaharia wamweke majini kwa uangalifu ili upepo utulie. Ghafla — GUBU! — samaki mkubwa sana akammeza Yona mzima!',
        'Kulikuwa na giza, maji na ulaini mwingi ndani ya tumbo la samaki yule!',
      ],
      [
        'Maombi Ndani ya Samaki',
        'Kwa siku tatu ndani ya samaki mkubwa, Yona alifikiri kuhusu upendo wa Mungu. Akaomba, "Samahani, Mungu! Asante kwa kunilinda salama. Nitasikiliza sasa!" Mungu akayasikia maombi ya Yona mara moja.',
        'Mungu husikiliza kila mara tunapoongea naye, hata tukiwa mahali pa ajabu kabisa.',
      ],
      [
        'Karibu, Nafasi ya Pili!',
        'Whuuu! Samaki mkubwa akaogelea karibu na ufukwe wenye jua, akamtema Yona taratibu juu ya mchanga wenye joto. Yona akaenda Ninawi, akawaeleza wote kuhusu upendo wa Mungu, na mji wote ukachagua kuwa mwema!',
        'Kila mtu hukosea, na Mungu anapenda kutusaidia kuanza upya.',
      ],
    ],
    quiz: [
      [
        'Yona alienda wapi alipojaribu kukimbia kazi ya Mungu?',
        ['Ndani ya meli', 'Kwenye nyumba ya mtini', 'Dukani kwa pipi', 'Chini ya kitanda'],
        'Ndiyo! Yona alipanda meli iliyokuwa ikienda upande usio sahihi.',
        'Inaelea baharini ikiwa na matanga makubwa.',
      ],
      [
        'Yona alikaa siku ngapi ndani ya samaki mkubwa?',
        ['Siku tatu', 'Miaka kumi', 'Dakika moja', 'Siku ishirini'],
        'Vizuri sana! Siku tatu ndani ya samaki ni muda mrefu wa kufikiri na kuomba.',
        'Hesabu: moja, mbili, ...',
      ],
      [
        'Yona alifanya nini samaki alipomweka salama ufukweni?',
        ['Alikimbia kurudi baharini', 'Alienda Ninawi akawasaidia', 'Alilala milele', 'Alijenga nyumba ya mchanga'],
        'Hongera! Yona aliipokea nafasi ya pili ya Mungu na kueleza upendo wa Mungu.',
        'Hatimaye alifanya kazi ambayo Mungu alimwomba aifanye!',
      ],
    ],
    talk: [
      'Kwa nini ni jambo zuri sana kwamba Mungu hutupa nafasi ya pili tunapokosea?',
      'Unafikiri Yona aliwaza nini akiwa ndani ya samaki yule mkubwa?',
      'Ni nani tunaweza kumwonyesha uvumilivu au msamaha kesho?',
      'Mpe mtu nafasi ya pili kwa wema bila kunung’unika hata kidogo.',
    ],
  },

  'good-samaritan': {
    title: 'Msaidizi Mwema Njiani',
    shortTitle: 'Msamaria Mwema',
    reference: 'Luka 10:25–37',
    summary: 'Yesu alieleza hadithi inayopendwa inayoonyesha kwamba kuwa jirani mwema ni kumsaidia yeyote anayehitaji rafiki.',
    imageAlt: 'Barabara ya kijiji yenye jua ambapo msafiri mwema anampa msafiri aliyechoka maji baridi, kando ya punda mpole',
    memoryVerse: 'Mpende jirani yako kama unavyojipenda mwenyewe.',
    memoryReference: 'Luka 10:27',
    bigIdea: 'Kila anayehitaji wema ni jirani yetu, na mikono inayosaidia hung’aa kama jua!',
    pages: [
      [
        'Jirani Yangu Ni Nani?',
        'Mchana mmoja wenye jua, mtu mmoja alimwuliza Yesu, "Nimfanyie wema nani? Watoto wa mtaa wangu tu?" Yesu akatabasamu, akaeleza hadithi ya msafiri aliyekuwa akitembea njia yenye vumbi, akajikwaa akaumia.',
        'Yesu alipenda kujibu maswali makubwa kwa hadithi za kufurahisha zisizosahaulika!',
      ],
      [
        'Walipita Tu',
        'Watu wawili wenye shughuli nyingi walipita njia ile ile wakamwona msafiri ameketi chini. "Lo, nina shughuli nyingi leo," walifikiri, wakapita haraka upande mwingine wa njia bila hata kumwuliza kama yuko salama.',
        'Unafikiri yule msafiri alijisikiaje hakuna aliyesimama?',
      ],
      [
        'Rafiki Asimama Kusaidia',
        'Kisha msafiri kutoka mji mwingine uitwao Samaria akaja na punda wake mpole. Ingawa hawakufahamiana, yule Msamaria alisimama mara moja! Akampa maji baridi, akamfunga majeraha, na akampandisha juu ya punda hadi mjini.',
        'Wema haungojei mtu afanane nasi kwanza.',
      ],
      [
        'Kuwa Msaidizi Kama Jua',
        'Yule msaidizi mwema alihakikisha mtu yule amepata kitanda kizuri na supu ya moto mpaka akapona kabisa. Yesu akawatazama wote waliokuwa wakisikiliza, akatabasamu: "Nendeni mkawe wasaidizi wema kama yeye!"',
        'Ni jambo gani moja jema unaloweza kumfanyia mtu nyumbani au shuleni leo?',
      ],
    ],
    quiz: [
      [
        'Ni nani aliyesimama kumsaidia msafiri aliyeumia njiani?',
        ['Msamaria mwema', 'Mwokaji mwenye haraka', 'Hakuna aliyesimama', 'Kindi mwenye usingizi'],
        'Ndiyo! Msamaria alisimama mara moja akamtunza kwa upole.',
        'Angalia jina la hadithi!',
      ],
      [
        'Ni mnyama gani alimbeba msafiri aliyechoka salama hadi mjini?',
        ['Chura', 'Punda mpole', 'Korongo', 'Pengwini'],
        'Umeona vizuri! Msamaria alimpandisha juu ya punda wake mpole.',
        'Ana masikio marefu na hulia "Hii-hoo!"',
      ],
      [
        'Yesu alitaka tujifunze nini kutoka kwenye hadithi hii?',
        ['Kuwapita watu haraka zaidi', 'Kugawana na marafiki wakubwa tu', 'Kuwa mwema kwa kila anayehitaji msaada', 'Kutopita barabarani kamwe'],
        'Vizuri sana! Kuwa jirani mwema ni kuonyesha wema kwa kila mtu.',
        'Fikiria Kanuni ya Dhahabu: wapende wengine!',
      ],
    ],
    talk: [
      'Tunawezaje kutambua mtu aliye karibu nasi anapohitaji rafiki mwema?',
      'Ni nini kiliufanya wema wa Msamaria Mwema kuwa wa pekee sana?',
      'Ni jambo gani moja la msaada unaloweza kumfanyia jirani, ndugu au mwanafunzi mwenzako?',
      'Fanya kazi moja ya msaada ya kushtukiza au andika ujumbe mzuri kwa mtu wa nyumbani kwetu.',
    ],
  },

  'jesus-calms-storm': {
    title: 'Yesu Atuliza Mawimbi Makubwa',
    shortTitle: 'Dhoruba Yatulia',
    reference: 'Marko 4:35–41',
    summary: 'Mawimbi makubwa yalipowatisha wanafunzi, Yesu aliamka akaigeuza dhoruba kuwa maji tulivu kama kioo.',
    imageAlt: 'Mashua ya mbao ya kuvulia samaki juu ya mawimbi madogo yanayometameta, miale ya jua na upinde wa mvua ikimwangazia Yesu na marafiki zake',
    memoryVerse: 'Wakati wowote ninapoogopa, nitakutumaini Wewe.',
    memoryReference: 'Zaburi 56:3',
    bigIdea: 'Hata mambo yanapokuwa na kelele au kutisha, Yesu huleta amani tulivu mioyoni mwetu.',
    pages: [
      [
        'Safari ya Mashua Ziwani',
        'Baada ya siku ndefu yenye jua ya kufundisha hadithi, Yesu na marafiki zake walipanda mashua ya mbao ya kuvulia samaki ili kuvuka ziwa linalometameta. Yesu alikuwa amechoka sana, akajilaza juu ya mto laini nyuma ya mashua, akapitiwa na usingizi.',
        'Mawimbi madogo yanayobembea ni kama wimbo mzuri wa kulala!',
      ],
      [
        'Upepo Ukavuma Whuuu!',
        'Ghafla, mawingu yakaingia na upepo ukavuma WHUUU! Mawimbi makubwa yakaanza kurukia ndani ya mashua. Marafiki zake wakaogopa sana, wakaharakisha kumwamsha Yesu: "Yesu! Tafadhali tusaidie!"',
        'Kumwomba Yesu msaada ni jambo la busara sana kila mara.',
      ],
      [
        'Nyamaza, Utulie!',
        'Yesu akasimama kwa utulivu, akawatabasamia marafiki zake wenye wasiwasi, akalitazama ziwa lenye kelele. Kwa sauti ya upole yenye nguvu akasema, "Nyamaza, utulie!" Mara moja upepo ukakoma na mawimbi yakatulia kama kioo!',
        'Hata upepo na bahari huisikia sauti ya Yesu.',
      ],
      [
        'Jua Baada ya Dhoruba',
        'Miale ya jua ya dhahabu ikapenya mawinguni, na wote wakashangaa kwa furaha! Yesu akawakumbusha marafiki zake kwamba hawakuhitaji kuogopa kamwe kwa sababu Yeye alikuwa pamoja nao ndani ya mashua.',
        'Jaribu kuvuta pumzi polepole na kwa utulivu — kama lile ziwa tulivu!',
      ],
    ],
    quiz: [
      [
        'Yesu alikuwa akifanya nini mawimbi makubwa yalipoanza kumwagika?',
        ['Akipaka makombe rangi', 'Akilala usingizi wa amani', 'Akicheza kukimbizana', 'Akipika supu'],
        'Ndiyo! Yesu alikuwa amelala kwa amani juu ya mto nyuma ya mashua.',
        'Marafiki zake walilazimika kumwamsha taratibu.',
      ],
      [
        'Yesu alisema maneno gani kutuliza upepo na mawimbi?',
        ['"Nendeni kasi zaidi!"', '"Nyamaza, utulie!"', '"Rukeni juu zaidi!"', '"Usiku mwema!"'],
        'Sawa! "Nyamaza, utulie!" na ziwa lote likawa tulivu na kimya.',
        'Maneno ya upole ya kuwa kimya na kutulia.',
      ],
      [
        'Ni nani yuko pamoja nasi kila mara tunapokuwa na wasiwasi?',
        ['Yesu', 'Hakuna mtu', 'Radi', 'Haramia mwenye hasira'],
        'Ndiyo! Yesu hukaa karibu nasi na hutupa amani.',
        'Alikuwa ndani ya mashua pamoja na marafiki zake.',
      ],
    ],
    talk: [
      'Ni sauti gani zinazokusaidia kujisikia na amani dhoruba inapovuma nje?',
      'Familia yetu inaweza kufanya nini wasiwasi unapokuwa na kelele kama mawimbi makubwa?',
      'Unafikiri marafiki wale walijisikiaje ziwa lilipotulia kabisa?',
      'Vuta pumzi tatu polepole kwa utulivu na unong’oneze, "Yesu hunipa amani."',
    ],
  },

  'jesus-loves-children': {
    title: 'Yesu Anawapenda Watoto Wadogo',
    shortTitle: 'Yesu na Watoto',
    reference: 'Marko 10:13–16',
    summary: 'Watu wazima walipodhani Yesu ana shughuli nyingi mno kwa ajili ya watoto, Yesu alimkaribisha kila mtoto kwa tabasamu kubwa la upendo.',
    imageAlt: 'Yesu akiwakaribisha watoto wanaotabasamu katika uwanja wa maua wenye jua',
    memoryVerse: 'Waacheni watoto wadogo waje kwangu.',
    memoryReference: 'Marko 10:14',
    bigIdea: 'Watoto si wadogo mno kwa Yesu kamwe — Yeye ana muda wa kukusikiliza na kukupenda kila mara!',
    pages: [
      [
        'Wakikimbia Kumwona Yesu',
        'Mchana mmoja mzuri, akina mama na akina baba waliwaleta watoto wao wakirukaruka kushuka kilima chenye nyasi ili kumwona Yesu. Walitaka watoto wao wasikie kicheko cha furaha cha Yesu na wapokee baraka yake ya upole.',
        'Unafikiri watoto walifurahi kukutana na Yesu?',
      ],
      [
        'Shughuli Nyingi Mno? Kamwe!',
        'Baadhi ya wasaidizi wakubwa walipunga mikono wakasema, "Ngojeni kidogo! Yesu ana shughuli nyingi na mazungumzo muhimu ya watu wazima sasa hivi." Tabasamu za watoto zikafifia kidogo.',
        'Umewahi kujiona umeachwa nje watu wazima walipoonekana na shughuli nyingi?',
      ],
      [
        'Njooni Hapa, Watoto!',
        'Yesu aliona kilichotokea akatikisa kichwa taratibu. "Waacheni watoto wadogo waje kwangu!" akasema kwa upendo. "Msiwazuie! Watoto wana mioyo iliyojaa mshangao, na mahali pao ni hapa pamoja nami."',
        'Yesu anapenda udadisi wako, maswali yako, na kicheko chako!',
      ],
      [
        'Makumbatio na Baraka',
        'Yesu aliketi kwenye nyasi zenye jua, akasikiliza hadithi za watoto, akambariki kila mvulana na kila msichana kwa furaha. Haijalishi wewe ni mdogo kiasi gani, Yesu anapenda kuwa rafiki yako milele!',
        'Wewe si mdogo mno kumpenda Mungu na kushiriki furaha yake!',
      ],
    ],
    quiz: [
      [
        'Kwa nini wazazi waliwaleta watoto wao kwa Yesu?',
        ['Kununua juisi', 'Ili Yesu awabariki', 'Kuazima jembe', 'Kutafuta kofia iliyopotea'],
        'Ndiyo! Wazazi walitaka Yesu awatabasamie na kuwabariki watoto wao.',
        'Walitaka kitu chenye upendo kwa ajili ya watoto wao.',
      ],
      [
        'Yesu alisema nini wasaidizi walipojaribu kuwafukuza watoto?',
        ['"Rudini mwaka ujao"', '"Waacheni watoto wadogo waje kwangu!"', '"Nyamazeni milele"', '"Nendeni mkapande kilima"'],
        'Hongera! Yesu huwakaribisha watoto kila mara kwa mikono iliyo wazi.',
        'Aliwaalika wasogee karibu zaidi.',
      ],
      [
        'Je, kuna wakati wewe ni mdogo mno kuwa rafiki wa Yesu?',
        ['Hapana! Yesu anawapenda watoto sasa hivi', 'Baada ya miaka 100 tu', 'Labda ukiota ndevu', 'Ukiwa mrefu sana tu'],
        'Umepata! Yesu anakupenda jinsi ulivyo sasa hivi.',
        'Yesu aliwatabasamia watoto wa kila ukubwa!',
      ],
    ],
    talk: [
      'Kama ungeweza kuketi kando ya Yesu kwenye uwanja ule, ungemwuliza swali gani?',
      'Unafikiri kwa nini Yesu anapenda sana udadisi na vicheko vya watoto?',
      'Ni nini kinakufanya ujisikie unapendwa na kusikilizwa zaidi katika familia yetu?',
      'Msikilize kwa makini sana mtu mmoja wa familia yako leo.',
    ],
  },

  'josephs-coat': {
    title: 'Yusufu na Kanzu Yake ya Rangi Nyingi',
    shortTitle: 'Kanzu ya Yusufu',
    reference: 'Mwanzo 37–45',
    summary: 'Yusufu alivaa kanzu ya rangi za upinde wa mvua, akamtumaini Mungu katika siku ngumu, na akawasamehe kaka zake kwa kumbatio kubwa.',
    imageAlt: 'Yusufu kijana akitabasamu akiwa amevaa kanzu yenye mistari ya rangi katika shamba la ngano la dhahabu lenye mitende na njiwa',
    memoryVerse: 'Mungu aligeuza jambo hilo kuwa jema ili kuokoa maisha ya watu wengi.',
    memoryReference: 'Mwanzo 50:20',
    bigIdea: 'Mungu yu pamoja nawe kila mara — hata katika siku ngumu — na kusamehe huleta amani!',
    pages: [
      [
        'Zawadi ya Kanzu ya Upinde wa Mvua',
        'Zamani sana, baba mmoja aitwaye Yakobo alimpenda sana mwanawe Yusufu. Alimpa Yusufu kanzu nzuri sana iliyoshonwa kwa mistari ya njano kama jua, buluu kama anga, kijani kibichi na nyekundu inayong’aa! Yusufu alizunguka kwa furaha katika mashamba ya ngano ya dhahabu.',
        'Ungeweka rangi gani kwenye kanzu maalum ya upinde wa mvua?',
      ],
      [
        'Kaka Wenye Hasira',
        'Yusufu alikuwa na ndoto kubwa kutoka kwa Mungu, na kaka zake wakubwa wakamwonea wivu kwa sababu ya kanzu yake nzuri. Siku moja, walifanya uamuzi mbaya sana wakampeleka Yusufu mbali hadi Misri. Ingawa Yusufu alihuzunika na kujiona mpweke, Mungu hakumwacha kamwe.',
        'Kila unapojiona mpweke, kumbuka kwamba Mungu bado yuko kando yako!',
      ],
      [
        'Akisaidia Ufalme Mzima',
        'Huko Misri, Yusufu alifanya kazi kwa bidii, akabaki mwaminifu, na akamwomba Mungu hekima. Alimsaidia mfalme kuhifadhi ghala kubwa zilizojaa nafaka tamu kabla ya miaka saba ya ukame kufika. Punde, familia zenye njaa zilikuja kutoka mbali kununua chakula!',
        'Kuwa mwaminifu kunawezaje kuwasaidia watu walio karibu nawe?',
      ],
      [
        'Kumbatio Kubwa la Msamaha',
        'Unadhani ni nani aliyekuja Misri kutafuta mkate? Kaka zake Yusufu! Walishangaa kumwona Yusufu akiwa kiongozi mwema. Yusufu alifuta machozi ya furaha, akawasamehe kaka zake kabisa, akawakumbatia wote kwa kumbatio kubwa kuliko yote.',
        'Kumsamehe mtu ni kama kuruhusu mwanga wa jua uingie tena moyoni mwako.',
      ],
    ],
    quiz: [
      [
        'Yakobo alimpa mwanawe Yusufu zawadi gani maalum?',
        ['Ubao wa kuteleza wa mbao', 'Kanzu ya rangi nyingi', 'Twiga wa kufuga', 'Ngoma kubwa sana'],
        'Ndiyo! Baba yake Yusufu alimpa kanzu yenye mistari ya rangi nyingi zinazong’aa.',
        'Fikiria nguo unayovaa inayofanana na upinde wa mvua.',
      ],
      [
        'Yusufu aliwasaidiaje watu wa Misri wakati wa miaka ya ukame?',
        ['Alihifadhi nafaka ya ziada kwa chakula', 'Alificha vijiko vyote', 'Alijenga bembea kubwa', 'Alisafiri kwa meli mbali'],
        'Kazi nzuri! Mungu alimpa Yusufu hekima ya kuhifadhi chakula kingi kwa ajili ya wote.',
        'Familia zenye njaa zinahitaji nini zaidi mazao yasipoota?',
      ],
      [
        'Yusufu alifanya nini kaka zake walipokuja kumtembelea?',
        ['Aliwafukuza', 'Aliwasamehe na kuwakumbatia', 'Alijificha nyuma ya mtende', 'Aliwarushia ngano'],
        'Hongera! Yusufu aliwasamehe kaka zake na kuwaonyesha upendo wa Mungu.',
        'Alichagua wema na kumbatio kubwa la upendo.',
      ],
    ],
    talk: [
      'Ungeshona rangi gani kwenye kanzu yako mwenyewe ya rangi nyingi?',
      'Kwa nini kumsamehe mtu kunaweza kuwa kugumu mwanzoni — na kuwa kuzuri baadaye?',
      'Yusufu alibakije mwema na mwaminifu hata maisha yalipoonekana si ya haki?',
      'Sema "Nimekusamehe" au toa kumbatio la amani ikiwa kuna aliyeumizwa moyo leo.',
    ],
  },

  'baby-jesus': {
    title: 'Mtoto Yesu na Nyota Inayong’aa',
    shortTitle: 'Mtoto Yesu',
    reference: 'Luka 2:1–20',
    summary: 'Chini ya nyota ya dhahabu inayong’aa huko Bethlehemu, Mungu alituma zawadi kuu kuliko zote — mtoto mdogo Yesu!',
    imageAlt: 'Nyota ya dhahabu ikiangaza juu ya zizi la mbao huko Bethlehemu, pamoja na Mariamu, Yusufu, mtoto Yesu horini, mwanakondoo na punda',
    memoryVerse: 'Leo mmezaliwa Mwokozi!',
    memoryReference: 'Luka 2:11',
    bigIdea: 'Yesu ndiye zawadi kuu ya upendo wa Mungu, aliyezaliwa kuleta furaha na amani kwa ulimwengu wote!',
    pages: [
      [
        'Safari ya Kwenda Bethlehemu',
        'Mariamu na Yusufu walisafiri kwenye barabara ya vumbi yenye kona nyingi hadi mji mtulivu uitwao Bethlehemu. Kila nyumba ya wageni mjini ilikuwa imejaa kabisa, kwa hiyo mtu mwema akawapa zizi dogo lenye joto ambamo wanyama wapole walipumzika usiku.',
        'Waza ukisikia hatua laini za punda na sauti za panzi usiku nje!',
      ],
      [
        'Kitanda cha Nyasi Kavu',
        'Usiku ule ule, mtoto Yesu alizaliwa! Mariamu akamfunga vizuri kwa vitambaa laini akamlaza taratibu horini, sanduku la mbao lililojaa nyasi kavu safi. Mwanakondoo mweupe akapepesa macho kwa usingizi akimtazama Mfalme yule mchanga.',
        'Yesu hakuhitaji jumba la kifalme — alikuja karibu na kila mtu.',
      ],
      [
        'Malaika Wakiimba Angani',
        'Juu ya vilima vitulivu nje ya mji, wachungaji walikuwa wakilinda kondoo wao chini ya anga lenye giza. Ghafla, malaika mwenye kung’aa akatokea akasema, "Msiogope! Nawaletea habari za furaha kuu!" Kisha kundi zima la malaika likajaza anga likimsifu Mungu kwa nyimbo.',
        'Ungeimba wimbo gani wa furaha kama ungewaona malaika angani?',
      ],
      [
        'Wakiifuata Nyota ya Dhahabu',
        'Wachungaji wale wenye furaha waliharakisha moja kwa moja hadi Bethlehemu, wakatabasamu walipomwona mtoto mdogo Yesu amelala chini ya nyota inayong’aa. Mungu alikuwa ametimiza ahadi yake kubwa kuliko zote na kutuma upendo wake ulimwenguni!',
        'Unaweza kumshukuru Mungu usiku wa leo kwa zawadi yake nzuri ya Yesu.',
      ],
    ],
    quiz: [
      [
        'Mtoto Yesu alizaliwa katika mji gani?',
        ['Bethlehemu', 'Mji wa Mawingu', 'Ninawi', 'Kisiwa cha Upinde wa Mvua'],
        'Ndiyo! Mariamu na Yusufu walisafiri hadi mji mtulivu wa Bethlehemu.',
        'Unaanza na herufi B!',
      ],
      [
        'Mariamu alimlaza mtoto Yesu wapi?',
        ['Juu ya godoro la kurukia', 'Horini, ndani ya nyasi kavu', 'Ndani ya mashua ya matanga', 'Juu ya baiskeli'],
        'Sawa! Mtoto Yesu alilala vizuri horini, kwenye nyasi kavu safi na laini.',
        'Lilikuwa sanduku la kulishia wanyama ndani ya zizi.',
      ],
      [
        'Ni nani waliimba sifa za furaha angani kuwaeleza wachungaji habari njema?',
        ['Vyura', 'Malaika', 'Kindi', 'Mabaharia'],
        'Vizuri sana! Kundi zima la malaika lilisherehekea kuzaliwa kwa Yesu.',
        'Wasaidizi maalum wa Mungu wa mbinguni waliangaza anga la usiku!',
      ],
    ],
    talk: [
      'Unafikiri ilikuwaje ndani ya zizi lile tulivu chini ya nyota ya dhahabu?',
      'Kwa nini Mungu alimtuma mtoto mdogo Yesu horini badala ya kwenye jumba la kifalme?',
      'Ni zawadi gani ya wema tunaweza kushiriki kusherehekea upendo wa Mungu wiki hii?',
      'Tazama nyota usiku wa leo na umshukuru Mungu kwa kumtuma Yesu.',
    ],
  },

  'lost-sheep': {
    title: 'Kondoo Mdogo Aliyepotea',
    shortTitle: 'Kondoo Aliyepotea',
    reference: 'Luka 15:1–7',
    summary: 'Mwanakondoo mmoja mdogo alipopotea, mchungaji mwenye upendo alimtafuta kila mahali mpaka akamrudisha nyumbani salama.',
    imageAlt: 'Mchungaji mwema akitabasamu huku akimkumbatia mwanakondoo mweupe mwenye furaha kwenye kilima cha kijani chenye maua',
    memoryVerse: 'Furahini pamoja nami; nimempata kondoo wangu aliyepotea!',
    memoryReference: 'Luka 15:6',
    bigIdea: 'Wewe ni wa thamani kubwa sana kwa Mungu — hakusahau kamwe na huwaleta watoto wake karibu kila mara!',
    pages: [
      [
        'Akihesabu Kondoo Mia Moja',
        'Yesu alieleza hadithi tamu ya mchungaji mwema aliyewatunza kondoo mia moja. Kila jioni, aliwahesabu kwa makini walipokuwa wakielekea malishoni kwenye kilima cha kijani: tisini na saba, tisini na nane, tisini na tisa... ngoja kidogo!',
        'Jaribu kuhesabu mpaka kumi kwa vidole vyako kama mchungaji alivyokagua kundi lake!',
      ],
      [
        'Mwanakondoo Mdogo Ameenda Wapi?',
        'Mwanakondoo mmoja mdogo hakuwepo! Alikuwa amemfukuza kipepeo akaruka nje ya njia yenye nyasi. Mchungaji akawaweka wale kondoo tisini na tisa mahali salama, akaharakisha kwenda kumtafuta rafiki yake mmoja aliyepotea.',
        'Unafikiri kwa nini mchungaji alimjali sana kondoo mmoja tu?',
      ],
      [
        'Juu ya Vilima na Maua',
        'Mchungaji alichungulia nyuma ya mizeituni mirefu, akasikiliza kando ya vijito vinavyotiririka, akaita kwa upole katika uwanda wote. Mwishowe, akasikia sauti ndogo "Mee!" ikitoka nyuma ya kichaka chenye majani!',
        'Unaweza kunong’oneza "Mee!" kidogo kama mwanakondoo mwenye usingizi?',
      ],
      [
        'Salama Mabegani Mwake',
        'Mchungaji akacheka kwa furaha, akamwinua mwanakondoo akamkumbatia, akambeba mabegani hadi nyumbani! "Hongera!" akawaambia marafiki zake. "Tusherehekee kwa sababu mwanakondoo wangu aliyepotea amepatikana!" Yesu anatupenda kila mmoja wetu namna hiyo hiyo.',
        'Mungu anajua jina lako na anakupenda kuliko unavyoweza kuhesabu!',
      ],
    ],
    quiz: [
      [
        'Mchungaji mwema alikuwa na kondoo wangapi katika kundi lake lote?',
        ['Kondoo 5', 'Kondoo 100', 'Kondoo 2', 'Kondoo 1,000,000'],
        'Ndiyo! Alihesabu kondoo 99 akajua mwanakondoo 1 mdogo hayupo.',
        'Tisini na tisa ukiongeza mmoja zaidi ni...',
      ],
      [
        'Mchungaji alifanya nini alipogundua kondoo mmoja hayupo?',
        ['Alienda kulala mara moja', 'Alitafuta mpaka akampata', 'Alinunua kobe', 'Alimsahau'],
        'Sawa! Alitafuta kila mahali mpaka mwanakondoo wake mdogo akawa salama.',
        'Mchungaji mwema anampenda kila kondoo anayemtunza.',
      ],
      [
        'Hadithi hii inatukumbusha nini kuhusu upendo wa Mungu?',
        ['Mungu huwasahau watoto wadogo', 'Mungu anamjua na kumpenda kila mmoja wetu', 'Mungu anawapenda watu warefu tu', 'Kondoo wanaweza kuruka'],
        'Hongera! Kila mtu ni wa thamani kwa Mungu.',
        'Hata mwanakondoo mmoja mdogo alistahili sherehe!',
      ],
    ],
    talk: [
      'Umewahi kupoteza kitu cha kuchezea unachokipenda ukashangilia ulipokipata?',
      'Unajisikiaje kujua kwamba Mungu humtafuta na kumpenda kila mtu?',
      'Ni nani tunaweza kumkaribisha kwenye michezo yetu au mezani ili asijione ameachwa?',
      'Mkaribishe mtu anayeonekana mpweke ajiunge na mchezo, au mtabasamie.',
    ],
  },

  'loaves-and-fish': {
    title: 'Mikate Mitano na Samaki Wawili',
    shortTitle: 'Mikate na Samaki',
    reference: 'Yohana 6:1–14',
    summary: 'Mvulana mwema alimpa Yesu kikapu chake kidogo cha chakula — na Yesu akakigeuza kuwa karamu ya furaha kwa maelfu ya watu!',
    imageAlt: 'Mvulana mchangamfu amebeba kikapu chenye mikate ya dhahabu na samaki wawili kando ya ziwa lenye jua na familia zenye furaha',
    memoryVerse: 'Mungu humpenda mtu atoaye kwa moyo wa furaha.',
    memoryReference: '2 Wakorintho 9:7',
    bigIdea: 'Hata tendo dogo la kugawana huwa jambo la ajabu mikononi mwa Mungu!',
    pages: [
      [
        'Karamu Kubwa Kilimani',
        'Siku moja yenye jua, maelfu ya akina mama, akina baba, bibi na watoto waliketi kwenye kilima chenye nyasi kando ya ziwa la buluu kusikiliza hadithi nzuri za Yesu. Jua lilipopanda juu, matumbo ya kila mtu yakaanza kunguruma kwa njaa!',
        'Ni chakula gani unachokipenda zaidi kubeba kwa ajili ya pikiniki?',
      ],
      [
        'Kikapu cha Chakula cha Mvulana Mmoja',
        'Wasaidizi wa Yesu wakajiuliza, "Tutapata wapi chakula cha kutosha kwa watu wote hawa?" Mara hiyo, mvulana mchangamfu akasogea mbele amebeba kikapu chake kilichosukwa. Ndani yake kulikuwa na mikate mitano ya dhahabu na samaki wawili wadogo.',
        'Mvulana alikuwa mdogo, lakini alikuwa jasiri kiasi cha kugawa kila kitu alichokuwa nacho!',
      ],
      [
        'Asante, Mungu!',
        'Yesu akamtabasamia mvulana kwa upendo, akainua mikate na samaki, akamwomba Mungu sala ya shukrani ya furaha. Kisha akaanza kumega vipande na kuvigawa katika vikapu. Ngoja kidogo — chakula kikaendelea kuongezeka na kuongezeka!',
        'Kugawana kunapendeza zaidi tunapomshukuru Mungu kwanza.',
      ],
      [
        'Vikapu Kumi na Viwili Vilibaki',
        'Kila mtu alikula mpaka tumbo likashiba na kufurahi! Wasaidizi walipookota vipande vilivyobaki, vilijaza vikapu kumi na viwili vizima. Hata chakula kidogo kinachogawiwa kwa upendo kinaweza kubariki umati mkubwa!',
        'Ni kitu gani kimoja kidogo chema unachoweza kumgawia mtu kesho?',
      ],
    ],
    quiz: [
      [
        'Kulikuwa na nini ndani ya kikapu kidogo cha mvulana?',
        ['Mikate mitano na samaki wawili', 'Chapati kumi', 'Maembe matatu', 'Tikiti maji moja kubwa'],
        'Ndiyo! Mikate mitano ya dhahabu na samaki wawili wadogo.',
        'Angalia jina la hadithi upate dokezo!',
      ],
      [
        'Yesu alifanya nini kabla ya kugawa mikate na samaki?',
        ['Alivificha nyuma ya jiwe', 'Alimwomba Mungu sala ya shukrani', 'Alienda kuvua samaki', 'Alilala'],
        'Sawa! Yesu alimshukuru Mungu kila mara kabla ya kula.',
        'Sisi pia hufanya hivyo tunapokunja mikono kabla ya chakula cha jioni!',
      ],
      [
        'Vikapu vingapi vya ziada vya chakula vilibaki mwishoni?',
        ['Hakuna', 'Vikapu kumi na viwili vimejaa', 'Nusu ya chembe', 'Kijiko kimoja kidogo'],
        'Ajabu! Wote walikula wakashiba, na vikapu kumi na viwili vikabaki!',
        'Ni idadi sawa na dazeni moja ya mayai!',
      ],
    ],
    talk: [
      'Je, ingekuwa rahisi au vigumu kwa mvulana kugawa chakula chake chote?',
      'Ni kitu gani kidogo ulicho nacho kinachoweza kumfurahisha mtu mwingine leo?',
      'Ni chakula gani kitamu unachoshukuru zaidi usiku wa leo?',
      'Mgawie mtu kitafunio, kitu cha kuchezea au maneno mazuri kwa furaha kesho.',
    ],
  },
};
