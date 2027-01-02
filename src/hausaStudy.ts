// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
// Draft Nigerian Hausa translation of the actual course text and questions.
// Translations keep the original question order/answer index; do not change grading.
// Human native-language review remains required before describing these as reviewed.
import type { Course } from './courses.ts'
type Translation = {title:string; paragraphs:string[]; questions:{prompt:string;choices:string[];hint:string}[]}
const q=(prompt:string,choices:string[],hint:string)=>({prompt,choices,hint})
export const HAUSA_STUDY:Partial<Record<Course['id'],Translation>>={
 internet:{title:'Yadda intanet ke aiki',paragraphs:[
 'Intanet haɗin kwamfutoci da sabobi (servers) ne a duk faɗin duniya. Wayarka ma ɗaya ce daga cikinsu. Sabar kwamfuta ce da ke aiki tana amsa buƙatun da aka aika mata.',
 'Idan ka buɗe shafin yanar gizo, wayarka tana neman shafin daga sabar. Amsa tana dawowa cikin ƙananan fakitin bayanai. Ana aikawa da su bisa ƙa’idojin sadarwa da ake kira protocols.',
 'Mutane suna amfani da intanet don hira, raba bayanai, koyo, wasa da saye da sayarwa. Babu kamfani guda da ya mallaki dukkan intanet.',
 'Madogara: Mozilla MDN, How does the Internet work?; ƙa’idojin TCP/IP.'
 ],questions:[
 q('Idan ka buɗe shafin yanar gizo, wayarka tana aika buƙata zuwa…',['Wata waya kawai','Sabar da ke ɗauke da shafin','Banki','Babu kowa, shafin yana kan allon tun farko'],'Sabobin yanar gizo suna amsa buƙatun shafuka.'),
 q('Ta yaya bayanai suke ratsa intanet?',['Fayil guda babba lokaci ɗaya','Ƙananan fakiti masu bin ƙa’idojin sadarwa','Haruffan wasiƙa','Hotunan allo'],'Ana aika fakiti bisa ƙa’idojin da kowa ke bi.'),
 q('Intanet tana ci gaba da aiki saboda…',['Kamfani guda ne ke tafiyar da ita','Kowa yana bin ƙa’idoji iri ɗaya','Wayoyi ba sa fita daga intanet','An adana ta a blockchain'],'Ƙa’idojin sadarwa ne, ba mallakar kamfani guda ba.')
 ]},
 money:{title:'Menene kuɗi?',paragraphs:[
 'Kuɗi suna da ayyuka uku: hanyar musaya (ana amfani da su don saye), ma’aunin lissafin ƙima (ana faɗin farashi da su), da ajiyar ƙima (za su iya sayen abu nan gaba).',
 'Kuɗi suna zuwa ta hanyoyi daban-daban: tsabar kuɗi, kuɗin dijital a banki ko manhajar walat, da crypto. An samu sauyi daga tsabar kuɗi da takardu zuwa biyan kuɗi ta intanet, sannan crypto.',
 'Kafin ka amince da wani abu don ajiyar kuɗinka, tambayi wane daga ayyukan nan uku yake yi.',
 'Madogara: Bayanin Bank of England, What is money?'
 ],questions:[
 q('“Farashin rigar ₦5,000” yana nuna kuɗi a matsayin…',['Hanyar musaya','Ma’aunin lissafin ƙima','Ajiyar ƙima'],'Faɗin farashi aikin ma’aunin lissafin ƙima ne.'),
 q('“Na biya tela da kuɗi” yana nuna kuɗi a matsayin…',['Hanyar musaya','Ma’aunin lissafin ƙima','Ajiyar ƙima'],'An yi musayar kuɗi da hidima.'),
 q('“Na ajiye kuɗi don shekara mai zuwa” yana nuna…',['Hanyar musaya','Ma’aunin lissafin ƙima','Ajiyar ƙima'],'Ana adana ƙima don amfani nan gaba.')
 ]},
 webEras:{title:'Web 1, Web 2 da Web 3',paragraphs:[
 'Web 1 (shekarun 1990 zuwa farkon 2000) ya fi karkata ga karatu kawai: shafukan da ba sa canzawa, kamar ɗakin karatu na dijital.',
 'Web 2 shi ne yanar gizon zamantakewa: karatu, rubutu da rabawa. Kana wallafa bayanai, amma kamfanin dandali yana kula da asusu, bayanai da dokoki.',
 'Web 3 yana nufin karatu, rubutu da mallaka ta hanyar walat da blockchain. Masu amfani za su iya riƙe kadarori da mabuɗansu; hakan yana nufin su ma suna da alhakin kiyaye mabuɗan.',
 'Madogara: Chris Dixon, Read Write Own (2024), da bayanin karatu/rubutu/mallaka.'
 ],questions:[
 q('Wane zamani ne ke nufin “karatu, rubutu da mallaka”?',['Web 1','Web 2','Web 3'],'Mallakar kadara ta walat ita ce manufar Web 3.'),
 q('Manhajar sada zumunta tana kula da asusunka kuma za ta iya goge shi. Wane iri ne?',['Web 1','Web 2','Web 3'],'Karatu da rubutu a dandalin wani: Web 2.'),
 q('Me mallakar kadararka a Web 3 take buƙata?',['Babu komai','Dole ka kiyaye mabuɗanka','Dole ka biya dandali kowane wata','Ba za ka iya karanta shafuka ba'],'Mallaka tana tare da alhakin kiyaye mabuɗanka.')
 ]},
 w1Boss:{title:'Gwajin Web 1, Web 2 da Web 3',paragraphs:[
 'A ware misalai zuwa Web 1, Web 2 ko Web 3.',
 'Web 1 karatu ne. Web 2 karatu da rubutu ne a dandalin wani. Web 3 karatu, rubutu da mallaka ne.',
 'Idan ka amsa daidai, za ka samu alamar Netizen wadda take buɗe darussan zamba a Campus.',
 'Madogara: Bayanin karatu/rubutu/mallaka a darasin Web 1, Web 2 da Web 3.'
 ],questions:[
 q('Shafin kamfani a shekarun 1990 da ake iya karantawa kawai',['Web 1','Web 2','Web 3'],'Web 1 karatu kawai ne.'),
 q('Wallafa bidiyo a babban dandalin bidiyo',['Web 1','Web 2','Web 3'],'Karatu da rubutu a dandalin wani: Web 2.'),
 q('Riƙe token a walat ɗinka',['Web 1','Web 2','Web 3'],'Riƙe kadara a walat ɗinka: Web 3.'),
 q('Rubuta sharhi a shafin sayayya',['Web 1','Web 2','Web 3'],'Kana rubutawa, shafin yana kula da bayanan: Web 2.'),
 q('Kaɗa ƙuri’a a DAO da governance token ɗinka',['Web 1','Web 2','Web 3'],'Mallaka da ƙuri’ar blockchain: Web 3.'),
 q('Karanta shafin kundin bayanai a intanet a 1996',['Web 1','Web 2','Web 3'],'Shafin karatu kawai: Web 1.'),
 q('Raba hotuna a manhajar sada zumunta',['Web 1','Web 2','Web 3'],'Wallafa a dandalin wani: Web 2.'),
 q('Riƙe sunan onchain (kamar ENS) a walat ɗinka',['Web 1','Web 2','Web 3'],'Kana mallakar sunan a walat ɗinka: Web 3.')
 ]},
 redFlags:{title:'Alamomin zamba',paragraphs:[
 'A Web3, alamomin haɗari sun haɗa da matsin lambar ka yi abu nan take, alkawarin tabbatacciyar riba, ko neman mabuɗanka ko kalmomin dawo da walat (seed phrase).',
 'Asusun bogi na masu taimako, shafukan bogi masu kama da na gaskiya, hanyoyin airdrop masu neman izinin cire kuɗi da ƙungiyoyin ciniki masu neman kuɗin sigina suna amfani da waɗannan dabarun.',
 'Idan abu ya yi gaggawa ko ya yi kyau fiye da yadda ake tsammani, tsaya. Bincika shafin hukuma da kanka. Kada ka taɓa raba kalmomin dawo da walat.',
 'Madogara: US FTC, What to know about cryptocurrency and scams; shafukan tsaro na masu samar da walat.'
 ],questions:[
 q('Wani da ya ce shi ma’aikacin taimako ne ya fara turo saƙo yana neman seed phrase don gyara walat.',['Lafiyayye','Alamar zamba'],'Ma’aikacin taimako na gaskiya ba ya neman seed phrase.'),
 q('Wata hanya ta ce “karɓi airdrop cikin minti 10 ko ka rasa shi”.',['Lafiyayye','Alamar zamba'],'Gaggawa da hanyar karɓar kyauta alama ce ta haɗari.'),
 q('Idan ba ka da tabbaci, me ya kamata ka fara yi?',['Danna nan take kafin lokaci ya ƙare','Nemo shafin hukuma da kanka ka bincika','Tambayi wanda ya turo ko gaskiya ne','Tura ɗan kuɗi don gwaji'],'Tabbatar ta wata madogara da ka nemo da kanka.')
 ]},
 wallets:{title:'Kariya ga walat da kalmomin dawo da shi',paragraphs:[
 'Walat mai kula da kai (self-custody) manhaja ce da ke riƙe mabuɗanka na sirri don sanya hannu kan ma’amaloli. Kadarorin suna kan blockchain; walat yana ba ka damar tabbatar da ikon su.',
 'Seed phrase ko recovery phrase kalmomi 12 ko 24 ne da za su iya dawo da mabuɗan walat. Duk wanda ya samu kalmomin yana iya sarrafa walat. Rubuta su ka adana a wajen intanet, kada ka rubuta su a shafin yanar gizo, hira, fom ko kiran taimako.',
 'Babu ma’aikacin taimako na gaskiya, dandalin musaya ko airdrop da zai nemi seed phrase. Saƙon da ke neman kalmomin ƙoƙarin satar kadara ne.',
 'Yi amfani da wani hot wallet dabam mai ɗan kuɗi don gwada sabbin manhajoji. Ajiye manyan kuɗi a walat da ba ka yawan haɗawa da yanar gizo ko hardware wallet. Bincika adireshin kafin aika kuɗi; akwai malware masu sauya adireshi da adiresoshi masu kama da juna.',
 'Walat manhaja ko na’ura ce da ke nuna ma’aunin kuɗi, ba da damar karɓa ta adireshin jama’a ko amincewa da ma’amala. Token yana kan blockchain; mabuɗan sirri ne ke ba da iko.',
 'Custody na nufin wanda yake kula da mabuɗan. A walat mai kula da wani, kamfanin hidima yana riƙe mabuɗan. A self-custody kai ne ke kula da su da ajiyar bayanka.',
 'Hot da cold suna bayyana yadda ake ajiye mabuɗan, ba wanda ya mallake su ba. Hot wallet yana aiki a na’urar da ke haɗe da intanet. Cold wallet yana riƙe mabuɗan sanya hannu a wajen intanet; hardware wallet zai iya yin haka yayin da manhajarsa ke haɗe da intanet.',
 'Madogara: ethereum.org, wallets and security; Coinbase Help, protecting your recovery phrase.'
 ],questions:[
 q('Wani a hirar taimako ya nemi seed phrase don “gyara” walat. Me za ka yi?',['Tura shi domin ma’aikacin taimako ne','Ƙi. Babu halaltaccen mai taimako da ke buƙatarsa','Tura rabin kalmomin','Tura hoto maimakon kalmomi'],'Seed phrase ita ce ikon walat. Ma’aikacin taimako ba ya nemanta.'),
 q('Ina ya fi aminci a adana seed phrase?',['Hoton allo a wayarka','A rubuce, a wajen intanet','A cikin email draft','A manhajar bayanin da ke adana bayanai a cloud'],'A wajen intanet, a takarda ko ƙarfe, nesa da barazanar intanet.'),
 q('Wace dabara ta fi kyau don gwada sabuwar manhaja?',['Haɗa babban walat da dukiyar cikinsa','Yi amfani da walat dabam mai ɗan kuɗi','Raba mabuɗanka da manhajar','Kashe binciken adireshi'],'Ware ƙaramin hot wallet daga ajiyar kuɗinka.'),
 q('Kafin tura kuɗi ya kamata…',['Ka bincika cikakken adireshi da network','Ka bincika haruffa biyu na farko kawai','Kada ka bincika, blockchain zai mayar da kuɗin','Ka nemi baƙo ya tura'],'Yawancin aika kuɗin blockchain ba sa komawa. Bincika adireshi da network.')
 ]}
}
export function hausaStudy(course:Course):Translation|null{
 const t=HAUSA_STUDY[course.id]
 if(!t||t.paragraphs.length!==course.paragraphs.length||t.questions.length!==course.questions.length||t.questions.some((q,i)=>q.choices.length!==course.questions[i]?.choices.length))return null
 return t
}
