import type { MemoryVerseSegment } from '../data/memoryVerses';

/**
 * The weekly memory verses in Luganda and Kiswahili, matching the stories' memory verses.
 * Segments: ['t', text] or ['b', blankWord, hint]. Blanks are whole words the child drags in;
 * distractors are the wrong words mixed into the word bank.
 */
export interface VerseText {
  reference: string;
  fullText: string;
  themeLabel: string;
  segments: (['t', string] | ['b', string, string])[];
  distractors: string[];
  encouragement: string;
}

export function toSegments(v: VerseText): MemoryVerseSegment[] {
  return v.segments.map((s) => (s[0] === 't' ? { type: 'text', value: s[1] } : { type: 'blank', value: s[1], hint: s[2] }));
}

export const VERSES_SW: Record<string, VerseText> = {
  creation: {
    reference: 'Mwanzo 1:31',
    fullText: 'Mungu akaona kila kitu alichokifanya, na tazama, ni chema sana!',
    themeLabel: 'Ulimwengu Mzuri wa Mungu',
    segments: [
      ['t', 'Mungu akaona kila kitu'],
      ['b', 'alichokifanya', 'Kile ambacho Mungu aliumba!'],
      ['t', ', na tazama, ni'],
      ['b', 'chema', 'Kinyume cha "kibaya"!'],
      ['b', 'sana', 'Maana yake ni "kweli kabisa"!'],
      ['t', '!'],
    ],
    distractors: ['usingizi', 'kidogo', 'kelele'],
    encouragement: 'Hongera! Mungu aliona kila kitu alichokifanya, akatabasamu kwa sababu ni chema sana.',
  },
  'noahs-ark': {
    reference: 'Mwanzo 9:13',
    fullText: 'Nimeweka upinde wangu mawinguni kuwa ishara ya ahadi yangu.',
    themeLabel: 'Kutimiza Ahadi',
    segments: [
      ['t', 'Nimeweka'],
      ['b', 'upinde', 'Huonekana angani kwa rangi nyingi baada ya mvua!'],
      ['t', 'wangu'],
      ['b', 'mawinguni', 'Juu kule ambako vitu vyeupe laini huelea!'],
      ['t', 'kuwa ishara ya'],
      ['b', 'ahadi', 'Neno maalum unalotimiza kila mara!'],
      ['t', 'yangu.'],
    ],
    distractors: ['baiskeli', 'kitanda', 'jiwe'],
    encouragement: 'Vizuri sana! Kila upinde wa mvua unatukumbusha kwamba Mungu hutimiza ahadi zake.',
  },
  'david-goliath': {
    reference: 'Yoshua 1:9',
    fullText: 'Naweza kuwa hodari na jasiri kwa sababu Bwana Mungu wangu yu pamoja nami.',
    themeLabel: 'Kuwa Jasiri',
    segments: [
      ['t', 'Naweza kuwa'],
      ['b', 'hodari', 'Mwenye nguvu nyingi!'],
      ['t', 'na'],
      ['b', 'jasiri', 'Asiyeogopa hata jambo likiwa kubwa!'],
      ['t', 'kwa sababu Bwana Mungu wangu yu'],
      ['b', 'pamoja', 'Kando yako kabisa — linaanza na P!'],
      ['t', 'nami.'],
    ],
    distractors: ['usingizi', 'kujificha', 'chini'],
    encouragement: 'Hongera! Unaweza kuwa hodari na jasiri kwa sababu Mungu yu pamoja nawe kila mara.',
  },
  'daniel-lions': {
    reference: 'Danieli 6:22',
    fullText: 'Mungu wangu amemtuma malaika wake, akavifunga vinywa vya simba.',
    themeLabel: 'Mungu Hutulinda',
    segments: [
      ['t', 'Mungu wangu amemtuma'],
      ['b', 'malaika', 'Msaidizi maalum wa mbinguni!'],
      ['t', 'wake,'],
      ['b', 'akavifunga', 'Alivifunga kabisa!'],
      ['t', 'vinywa vya'],
      ['b', 'simba', 'Paka wakubwa wa dhahabu wanaonguruma!'],
      ['t', '.'],
    ],
    distractors: ['bata', 'vipepeo', 'akaoka'],
    encouragement: 'Kazi nzuri! Mungu alimtuma malaika wake kumlinda Danieli usiku mzima.',
  },
  'jonah-big-fish': {
    reference: 'Yona 2:2',
    fullText: 'Nilipojiona nimepotea, nilimwita Bwana, naye akanijibu.',
    themeLabel: 'Nafasi ya Pili',
    segments: [
      ['t', 'Nilipojiona'],
      ['b', 'nimepotea', 'Usipojua njia ya kwenda!'],
      ['t', ','],
      ['b', 'nilimwita', 'Niliongea na Mungu kwa sauti katika maombi!'],
      ['t', 'Bwana, naye'],
      ['b', 'akanijibu', 'Alinirudishia jibu!'],
      ['t', '.'],
    ],
    distractors: ['nilicheza', 'nilipaka', 'nililala'],
    encouragement: 'Vizuri sana! Mungu hutusikia na hutujibu kila tunapoomba.',
  },
  'good-samaritan': {
    reference: 'Luka 10:27',
    fullText: 'Mpende jirani yako kama unavyojipenda mwenyewe.',
    themeLabel: 'Wema kwa Kila Mtu',
    segments: [
      ['b', 'Mpende', 'Hisia ya joto ya kujali moyoni mwako!'],
      ['b', 'jirani', 'Yeyote anayeishi karibu au anayehitaji rafiki!'],
      ['t', 'yako kama unavyojipenda'],
      ['b', 'mwenyewe', 'Wewe binafsi!'],
      ['t', '.'],
    ],
    distractors: ['baiskeli', 'mkate', 'sahau'],
    encouragement: 'Hongera! Kuonyesha wema hufanya kila siku iwe angavu zaidi.',
  },
  'jesus-calms-storm': {
    reference: 'Zaburi 56:3',
    fullText: 'Wakati wowote ninapoogopa, nitakutumaini Wewe.',
    themeLabel: 'Amani na Kutumaini',
    segments: [
      ['t', 'Wakati wowote'],
      ['b', 'ninapoogopa', 'Ninapohisi hofu!'],
      ['t', ','],
      ['b', 'nitakutumaini', 'Nitaamini kwamba Mungu atanitunza!'],
      ['b', 'Wewe', 'Unaongea na Mungu moja kwa moja — linaanza na W!'],
      ['t', '.'],
    ],
    distractors: ['njaa', 'chapati', 'kimbia'],
    encouragement: 'Unakumbuka vizuri! Kila tunapoogopa, tunaweza kumtumaini Yesu.',
  },
  'jesus-loves-children': {
    reference: 'Marko 10:14',
    fullText: 'Waacheni watoto wadogo waje kwangu.',
    themeLabel: 'Yesu Anawapenda Watoto',
    segments: [
      ['b', 'Waacheni', 'Neno la upole linalomaanisha "waruhusuni"!'],
      ['b', 'watoto', 'Watoto kama wewe!'],
      ['b', 'wadogo', 'Neno jingine la "si wakubwa"!'],
      ['t', 'waje kwangu.'],
    ],
    distractors: ['majitu', 'ndege', 'jificha'],
    encouragement: 'Hongera! Yesu ana muda kila mara kwa ajili ya watoto wadogo kama wewe.',
  },
};

export const VERSES_LG: Record<string, VerseText> = {
  creation: {
    reference: 'Olubereberye 1:31',
    fullText: 'Katonda n’alaba buli kye yali akoze, era laba, kyali kirungi nnyo!',
    themeLabel: 'Ensi ya Katonda Ennungi',
    segments: [
      ['t', 'Katonda n’alaba buli kye yali'],
      ['b', 'akoze', 'Ekyo Katonda kye yatonda!'],
      ['t', ', era laba, kyali'],
      ['b', 'kirungi', 'Ekikontana n’ekibi!'],
      ['b', 'nnyo', 'Kitegeeza "ddala ddala"!'],
      ['t', '!'],
    ],
    distractors: ['otulo', 'katono', 'oluyoogaano'],
    encouragement: 'Kale nnyo! Katonda yalaba buli kye yali akoze n’amwenya kubanga kyali kirungi nnyo.',
  },
  'noahs-ark': {
    reference: 'Olubereberye 9:13',
    fullText: 'Nteeka musoke wange mu bire okuba akabonero k’ekisuubizo kyange.',
    themeLabel: 'Okutuukiriza Ebisuubizo',
    segments: [
      ['t', 'Nteeka'],
      ['b', 'musoke', 'Alabika mu ggulu ng’alina langi nnyingi oluvannyuma lw’enkuba!'],
      ['t', 'wange mu'],
      ['b', 'bire', 'Ebintu ebyeru ebigonvu ebiseeyeeya waggulu!'],
      ['t', 'okuba'],
      ['b', 'akabonero', 'Ekintu ekikujjukiza ekirala!'],
      ['t', 'k’ekisuubizo kyange.'],
    ],
    distractors: ['ggaali', 'omutto', 'ekikopo'],
    encouragement: 'Weebale nnyo! Buli musoke atujjukiza nti Katonda atuukiriza ebisuubizo bye.',
  },
  'david-goliath': {
    reference: 'Yoswa 1:9',
    fullText: 'Nsobola okuba n’amaanyi era omuvumu kubanga Mukama Katonda wange ali nange.',
    themeLabel: 'Okuba Omuvumu',
    segments: [
      ['t', 'Nsobola okuba n’amaanyi era'],
      ['b', 'omuvumu', 'Atatya ne bwe wabaawo ekintu ekinene!'],
      ['t', 'kubanga'],
      ['b', 'Mukama', 'Erinnya erirala lya Katonda — litandika ne M!'],
      ['t', 'Katonda wange ali'],
      ['b', 'nange', 'Kitegeeza "wamu nange"!'],
      ['t', '.'],
    ],
    distractors: ['otulo', 'okwekweka', 'wansi'],
    encouragement: 'Kale nnyo! Osobola okuba n’amaanyi era omuvumu kubanga Katonda bulijjo ali naawe.',
  },
  'daniel-lions': {
    reference: 'Danyeri 6:22',
    fullText: 'Katonda wange yatuma malayika we, n’aggala emimwa gy’empologoma.',
    themeLabel: 'Katonda Atukuuma',
    segments: [
      ['t', 'Katonda wange yatuma'],
      ['b', 'malayika', 'Omuyambi ow’enjawulo ava mu ggulu!'],
      ['t', 'we, n’aggala'],
      ['b', 'emimwa', 'Mwe tuyita emmere nga tulya!'],
      ['t', 'gy’'],
      ['b', 'empologoma', 'Ensolo ennene eza zaabu ezikaaba!'],
      ['t', '.'],
    ],
    distractors: ['embaata', 'ebiwojjolo', 'yafumba'],
    encouragement: 'Okoze bulungi nnyo! Katonda yatuma malayika we okukuuma Danyeri ekiro kyonna.',
  },
  'jonah-big-fish': {
    reference: 'Yona 2:2',
    fullText: 'Bwe nnawulira nga mbuze, nnakoowoola Mukama, n’anziramu.',
    themeLabel: 'Omukisa Ogwokubiri',
    segments: [
      ['t', 'Bwe nnawulira nga'],
      ['b', 'mbuze', 'Bw’oba tomanyi kkubo lya kukwata!'],
      ['t', ','],
      ['b', 'nnakoowoola', 'Nnayita Katonda mu kusaba!'],
      ['b', 'Mukama', 'Erinnya erirala lya Katonda!'],
      ['t', ','],
      ['b', 'n’anziramu', 'Yanzirako n’ekyokuddamu!'],
      ['t', '.'],
    ],
    distractors: ['nnazina', 'nnasiiga', 'nneebaka'],
    encouragement: 'Kirungi nnyo! Katonda atuwulira era atuddamu buli lwe tusaba.',
  },
  'good-samaritan': {
    reference: 'Lukka 10:27',
    fullText: 'Yagalanga muliraanwa wo nga bwe weeyagala wekka.',
    themeLabel: 'Ekisa eri Buli Muntu',
    segments: [
      ['b', 'Yagalanga', 'Okufaayo okw’ebbugumu mu mutima gwo!'],
      ['b', 'muliraanwa', 'Buli abeera okumpi oba eyeetaaga mukwano!'],
      ['t', 'wo nga bwe'],
      ['b', 'weeyagala', 'Nga bw’ofaayo ku ggwe wennyini!'],
      ['t', 'wekka.'],
    ],
    distractors: ['ggaali', 'omugaati', 'weerabire'],
    encouragement: 'Kale nnyo! Okulaga ekisa kufuula buli lunaku okuba olulungi.',
  },
  'jesus-calms-storm': {
    reference: 'Zabbuli 56:3',
    fullText: 'Buli lwe ntya, nja kukwesiganga Ggwe.',
    themeLabel: 'Emirembe n’Okwesiga',
    segments: [
      ['t', 'Buli lwe'],
      ['b', 'ntya', 'Bwe mba nga ntidde!'],
      ['t', ', nja'],
      ['b', 'kukwesiganga', 'Okukkiriza nti Katonda ajja kundabirira!'],
      ['b', 'Ggwe', 'Oyogera ne Katonda butereevu!'],
      ['t', '.'],
    ],
    distractors: ['enjala', 'kapati', 'dduka'],
    encouragement: 'Ojjukira bulungi! Buli lwe tutya, tuyinza okwesiga Yesu.',
  },
  'jesus-loves-children': {
    reference: 'Makko 10:14',
    fullText: 'Muleke abaana abato bajje gye ndi.',
    themeLabel: 'Yesu Ayagala Abaana',
    segments: [
      ['b', 'Muleke', 'Ekigambo ekiteefu ekitegeeza "mukkirize"!'],
      ['b', 'abaana', 'Abaana nga ggwe!'],
      ['b', 'abato', 'Ekitali kinene!'],
      ['t', 'bajje gye ndi.'],
    ],
    distractors: ['abawagguufu', 'ennyonyi', 'weekweke'],
    encouragement: 'Kale nnyo! Yesu bulijjo alina obudde eri abaana abato nga ggwe.',
  },
};
