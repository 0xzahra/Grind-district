// Languages. The player picks one on the title screen or in Settings (stored on this device, not in the save).
// The interface is written in English; this module swaps exact English UI strings (buttons, menus, settings,
// Zahra's tour) for the chosen language as they appear on screen, so every panel is covered without each one
// knowing about languages. Player content (names, chat, messages), the CV page and lesson text stay as written.
// English (US) also turns UK spellings into US ones. Arabic and Hebrew panels read right to left.
import { entryTranslations } from './entryCopy.ts'
import { HAUSA_UI } from './i18nHausa.ts'
import { HE } from './i18nHe.ts'
import { interfaceRows } from './i18nInterface.ts'
import { regional } from './i18nRegional.ts'
import { STARTER_STRINGS } from './i18nStarter.ts'
export type LangId = 'en-US' | 'en-GB' | 'ar' | 'he' | 'zh' | 'es' | 'ha' | 'sw' | 'ja' | 'ko' | 'tr' | 'fr' | 'pt' | 'hi' | 'yo' | 'ig' | 'fuv'
export const LANGS: Array<{ id: LangId; name: string; speech: string; partial?: boolean }> = [
  { id: 'en-US', name: 'English (US)', speech: 'en-US' },
  { id: 'en-GB', name: 'English (UK)', speech: 'en-GB' },
  { id: 'ar', name: 'العربية', speech: 'ar' },
  { id: 'he', name: 'עברית', speech: 'he' },
  { id: 'zh', name: '中文', speech: 'zh-CN' },
  { id: 'es', name: 'Español', speech: 'es' },
  { id: 'ha', name: 'Hausa', speech: 'ha' },
  { id: 'sw', name: 'Kiswahili', speech: 'sw' },
  { id: 'ja', name: '日本語', speech: 'ja' },
  { id: 'ko', name: '한국어', speech: 'ko' },
  { id: 'tr', name: 'Türkçe', speech: 'tr' },
  { id: 'fr', name: 'Français', speech: 'fr' },
  { id: 'pt', name: 'Português', speech: 'pt-BR' },
  { id: 'hi', name: 'हिन्दी', speech: 'hi' },
  { id: 'yo', name: 'Yorùbá', speech: 'yo' },
  { id: 'ig', name: 'Igbo', speech: 'ig-NG', partial: true },
  { id: 'fuv', name: 'Fulfulde (Nigeria)', speech: 'fuv-NG', partial: true },
]
const ORDER = ['ar', 'zh', 'es', 'ha', 'sw', 'ja', 'ko', 'tr', 'fr', 'pt', 'hi', 'yo'] as const
// English, then: Arabic, Chinese, Spanish, Hausa, Swahili, Japanese, Korean, Turkish, French, Portuguese, Hindi, Yoruba.
const ROWS: string[][] = [
  // Title screen and sign-in
  ["Interactive demo", "عرض تفاعلي", "互动演示", "Demo interactiva", "Gwajin hulɗa", "Onyesho shirikishi", "操作できるデモ", "인터랙티브 데모", "Etkileşimli demo", "Démo interactive", "Demonstração interativa", "इंटरैक्टिव डेमो", "Àfihàn tí o lè dán wò"],
  ["No wallet needed to start.", "لا تحتاج إلى محفظة للبدء.", "开始无需钱包。", "No necesitas una billetera para empezar.", "Ba sai ka haɗa walat ba kafin ka fara.", "Huhitaji pochi ya kidijitali ili kuanza.", "ウォレットなしで始められます。", "지갑 없이 시작할 수 있어요.", "Başlamak için cüzdan gerekmez.", "Aucun portefeuille n’est nécessaire pour commencer.", "Não precisa de carteira para começar.", "शुरू करने के लिए वॉलेट की ज़रूरत नहीं है।", "O kò nílò àpò crypto láti bẹ̀rẹ̀."],
  ['Learn digital skills in a 3D city.', 'تعلّم مهارات رقمية في مدينة ثلاثية الأبعاد.', '在三维城市里学习数字技能。', 'Aprende habilidades digitales en una ciudad 3D.', 'Koyi fasahar zamani a birnin 3D.', 'Jifunze ujuzi wa kidijitali katika jiji la 3D.', '3Dの街でデジタルスキルを学ぼう。', '3D 도시에서 디지털 기술을 배워 보세요.', '3B şehirde dijital beceriler edin.', 'Apprends le numérique dans une ville en 3D.', 'Aprenda habilidades digitais em uma cidade 3D.', '3D शहर में डिजिटल कौशल सीखें।', 'Kọ́ ọgbọ́n ìmọ̀ ẹ̀rọ nínú ìlú 3D.'],
  ['Try a job, trade with play money and pass lessons to build your CV.', 'جرّب مهنة وتداول بأموال افتراضية وأضف الدروس التي تجتازها إلى سيرتك الذاتية.', '体验职业，用模拟资金交易，把通过的课程写进简历。', 'Prueba un oficio, usa dinero ficticio y suma cursos a tu CV.', 'Gwada aiki, yi ciniki da kuɗin wasa, ka ƙara darussan da ka ci a CV ɗinka.', 'Jaribu kazi, fanya biashara kwa pesa za mchezo na uongeze masomo uliyofaulu kwenye CV yako.', '仕事を体験し、ゲーム内のお金で取引。合格した講座を履歴書に加えよう。', '직업을 체험하고 게임 머니로 거래하며, 통과한 수업을 이력서에 추가하세요.', 'Bir meslek dene, oyun parasıyla işlem yap ve geçtiğin dersleri özgeçmişine ekle.', 'Teste un métier, investis avec de l’argent fictif et enrichis ton CV avec tes cours réussis.', 'Experimente uma profissão, negocie com dinheiro fictício e inclua os cursos concluídos no currículo.', 'काम आज़माएँ, खेल के पैसों से ट्रेड करें और पास किए गए पाठ अपने सीवी में जोड़ें।', 'Dán iṣẹ́ wò, fi owó eré ṣòwò, kí o sì fi àwọn ẹ̀kọ́ tí o yege sí CV rẹ.'],
  ['Enter the City', 'ادخل المدينة', '进入城市', 'Ir a la ciudad', 'Shiga birni', 'Ingia jijini', '街へ入る', '도시 입장', 'Şehre gir', 'Entrer en ville', 'Entrar na cidade', 'शहर में जाएँ', 'Wọ ìlú'],
  ['1-minute demo', 'عرض في دقيقة', '1 分钟演示', 'Demo de 1 min', 'Gwajin minti 1', 'Onyesho la dk 1', '1分デモ', '1분 데모', '1 dk. demo', 'Démo de 1 min', 'Demo de 1 min', '1 मिनट का डेमो', 'Àfihàn ìṣẹ́jú 1'],
  ['Already have an account?', 'لديك حساب؟', '已有账号？', '¿Ya tienes cuenta?', 'Kana da asusu?', 'Una akaunti?', 'アカウントをお持ちですか？', '이미 계정이 있나요?', 'Hesabın var mı?', 'Déjà un compte ?', 'Já tem conta?', 'पहले से खाता है?', 'Ṣé o ní àkáǹtì?'],
  ['Start your first lesson', 'ابدأ درسك الأول', '开始第一课', 'Empieza tu primera lección', 'Fara darasinka na farko', 'Anza somo lako la kwanza', '最初のレッスンへ', '첫 수업 시작', 'İlk dersine başla', 'Commence ton premier cours', 'Comece a primeira aula', 'पहला पाठ शुरू करें', 'Bẹ̀rẹ̀ ẹ̀kọ́ àkọ́kọ́ rẹ'],
  ['How the internet works', 'كيف يعمل الإنترنت', '互联网如何运作', 'Cómo funciona internet', 'Yadda intanet ke aiki', 'Jinsi intaneti inavyofanya kazi', 'インターネットの仕組み', '인터넷의 작동 원리', 'İnternet nasıl çalışır?', 'Comment fonctionne Internet', 'Como funciona a internet', 'इंटरनेट कैसे काम करता है', 'Bí íńtánẹ́ẹ̀tì ṣe ń ṣiṣẹ́'],
  ['Sign up', 'إنشاء حساب', '注册', 'Registrarse', 'Yi rajista', 'Jisajili', '新規登録', '가입하기', 'Kaydol', "S'inscrire", 'Criar conta', 'साइन अप करें', 'Forúkọsílẹ̀'],
  ['Sign in', 'تسجيل الدخول', '登录', 'Iniciar sesión', 'Shiga', 'Ingia', 'ログイン', '로그인', 'Giriş yap', 'Se connecter', 'Entrar', 'साइन इन करें', 'Wọlé'],
  ['Agents', 'الوكلاء', '智能体', 'Agentes', 'Wakilai', 'Mawakala', 'エージェント', '에이전트', 'Ajanlar', 'Agents', 'Agentes', 'एजेंट', 'Àwọn aṣojú'],
  ['Continue', 'متابعة', '继续', 'Continuar', 'Ci gaba', 'Endelea', '続ける', '계속', 'Devam et', 'Continuer', 'Continuar', 'जारी रखें', 'Tẹ̀síwájú'],
  ['Back', 'رجوع', '返回', 'Atrás', 'Koma baya', 'Rudi', '戻る', '뒤로', 'Geri', 'Retour', 'Voltar', 'वापस', 'Padà'],
  ['‹ Back', '‹ رجوع', '‹ 返回', '‹ Atrás', '‹ Koma baya', '‹ Rudi', '‹ 戻る', '‹ 뒤로', '‹ Geri', '‹ Retour', '‹ Voltar', '‹ वापस', '‹ Padà'],
  ['Create account', 'إنشاء الحساب', '创建账户', 'Crear cuenta', 'Ƙirƙiri asusu', 'Fungua akaunti', 'アカウント作成', '계정 만들기', 'Hesap oluştur', 'Créer le compte', 'Criar conta', 'खाता बनाएँ', 'Ṣẹ̀dá àkáǹtì'],
  ['Enter the district', 'ادخل الحي', '进入城区', 'Entra al distrito', 'Shiga unguwar', 'Ingia mtaani', '街へ入る', '도시로 들어가기', 'Bölgeye gir', 'Entrer dans le quartier', 'Entrar no distrito', 'डिस्ट्रिक्ट में जाएँ', 'Wọ inú àdúgbò'],
  ['Choose your look', 'اختر مظهرك', '选择你的形象', 'Elige tu estilo', 'Zaɓi kamanninka', 'Chagua mwonekano wako', '見た目を選ぶ', '모습을 선택하세요', 'Görünümünü seç', 'Choisis ton style', 'Escolha seu visual', 'अपना लुक चुनें', 'Yan ìrísí rẹ'],
  ['Walk out with a CV, resume and portfolio', 'اخرج بسيرة ذاتية وملخص مهني وملف أعمال', '带走一份简历、履历和作品集', 'Sal con un CV, un currículum y un portafolio', 'Ka fita da CV, takaitaccen bayanin aiki da tarin ayyukanka', 'Ondoka na CV, wasifu na jalada la kazi zako', '履歴書・職務経歴書・ポートフォリオを手に入れよう', '이력서, 경력 요약, 포트폴리오를 들고 나가세요', 'Bir CV, özgeçmiş ve portfolyo ile çık', 'Repars avec un CV, un résumé de parcours et un portfolio', 'Saia com um CV, um currículo e um portfólio', 'एक सीवी, रिज़्यूमे और पोर्टफोलियो के साथ निकलें', 'Jáde pẹ̀lú CV, àkọsílẹ̀ iṣẹ́ àti àkójọpọ̀ iṣẹ́ rẹ'],
  ['Walk out with a CV, Resume and Portfolio.', 'اخرج بسيرة ذاتية وملخص مهني وملف أعمال', '带走一份简历、履历和作品集', 'Sal con un CV, un currículum y un portafolio', 'Ka fita da CV, takaitaccen bayanin aiki da tarin ayyukanka', 'Ondoka na CV, wasifu na jalada la kazi zako', '履歴書・職務経歴書・ポートフォリオを手に入れよう', '이력서, 경력 요약, 포트폴리오를 들고 나가세요', 'Bir CV, özgeçmiş ve portfolyo ile çık', 'Repars avec un CV, un résumé de parcours et un portfolio', 'Saia com um CV, um currículo e um portfólio', 'एक सीवी, रिज़्यूमे और पोर्टफोलियो के साथ निकलें', 'Jáde pẹ̀lú CV, àkọsílẹ̀ iṣẹ́ àti àkójọpọ̀ iṣẹ́ rẹ'],
  ['Learn · certificate · CV · NEAR', 'تعلّم · شهادة · سيرة ذاتية · NEAR', '学习 · 证书 · 简历 · NEAR', 'Aprende · certificado · CV · NEAR', 'Koyo · takardar shaida · CV · NEAR', 'Jifunze · cheti · CV · NEAR', '学ぶ · 修了証 · 履歴書 · NEAR', '배우기 · 수료증 · 이력서 · NEAR', 'Öğren · sertifika · CV · NEAR', 'Apprends · certificat · CV · NEAR', 'Aprenda · certificado · CV · NEAR', 'सीखें · प्रमाणपत्र · सीवी · NEAR', 'Kọ́ ẹ̀kọ́ · ìwé ẹ̀rí · CV · NEAR'],
  ['Play a 3D city. Learn crypto. Walk out with a CV.', 'العب في مدينة ثلاثية الأبعاد. تعلّم الكريبتو. اخرج بسيرة ذاتية.', '畅玩 3D 城市，学习加密货币，带走一份简历。', 'Juega en una ciudad 3D. Aprende cripto. Sal con un CV.', 'Yi wasa a birnin 3D. Koyi kripto. Ka fita da CV.', 'Cheza katika jiji la 3D. Jifunze kripto. Ondoka na CV.', '3Dの街で遊んで、暗号資産を学び、履歴書を手に入れよう。', '3D 도시에서 놀고, 크립토를 배우고, 이력서를 챙기세요.', '3D bir şehirde oyna. Kripto öğren. CV ile çık.', 'Joue dans une ville 3D. Apprends la crypto. Repars avec un CV.', 'Jogue numa cidade 3D. Aprenda cripto. Saia com um CV.', '3D शहर में खेलें। क्रिप्टो सीखें। CV लेकर निकलें।', 'Ṣeré nínú ìlú 3D. Kọ́ crypto. Jáde pẹ̀lú CV.'],
  ['Certificates', 'الشهادات', '证书', 'Certificados', 'Takardun shaida', 'Vyeti', '修了証', '수료증', 'Sertifikalar', 'Certificats', 'Certificados', 'प्रमाणपत्र', 'Ìwé-ẹ̀rí'],
  ['Free lessons', 'دروس مجانية', '免费课程', 'Lecciones gratis', 'Darussa kyauta', 'Masomo bure', '無料レッスン', '무료 수업', 'Ücretsiz dersler', 'Leçons gratuites', 'Aulas grátis', 'मुफ़्त पाठ', 'Ẹ̀kọ́ ọ̀fẹ́'],
  ['Live markets', 'أسواق مباشرة', '实时行情', 'Mercados en vivo', 'Kasuwanni kai tsaye', 'Masoko ya moja kwa moja', 'ライブ市場', '실시간 시장', 'Canlı piyasalar', 'Marchés en direct', 'Mercados ao vivo', 'लाइव बाज़ार', 'Ọjà tààrà'],
  ['Jobs & games', 'وظائف وألعاب', '工作和游戏', 'Trabajos y juegos', 'Ayyuka da wasanni', 'Kazi na michezo', '仕事とゲーム', '일과 게임', 'İşler ve oyunlar', 'Jobs et jeux', 'Empregos e jogos', 'नौकरियाँ और खेल', 'Iṣẹ́ àti eré'],
  ['CV & certificates', 'سيرة ذاتية وشهادات', '简历和证书', 'CV y certificados', 'CV da takardun shaida', 'CV na vyeti', '履歴書と修了証', '이력서와 수료증', 'CV ve sertifikalar', 'CV et certificats', 'CV e certificados', 'CV और प्रमाणपत्र', 'CV àti ìwé-ẹ̀rí'],
  ['1-minute tour','جولة في دقيقة', '1 分钟导览', 'Recorrido de 1 minuto', 'Rangadi na minti 1', 'Ziara ya dakika 1', '1分ツアー', '1분 둘러보기', '1 dakikalık tur', 'Visite en 1 minute', 'Tour de 1 minuto', '1 मिनट का टूर', 'Ìrìn-àjò ìṣẹ́jú kan'],
  ['See it first', 'شاهدها أولًا', '先看一看', 'Míralo primero', 'Ka gani tukuna', 'Ione kwanza', 'まずは見てみる', '먼저 보기', 'Önce gör', 'Voir d’abord', 'Veja primeiro', 'पहले देखें', 'Wò ó ná'],
  ['AI agents · MCP', 'وكلاء الذكاء الاصطناعي · MCP', 'AI 智能体 · MCP', 'Agentes de IA · MCP', 'Wakilan AI · MCP', 'Mawakala wa AI · MCP', 'AIエージェント · MCP', 'AI 에이전트 · MCP', 'Yapay zekâ ajanları · MCP', 'Agents IA · MCP', 'Agentes de IA · MCP', 'AI एजेंट · MCP', 'Àwọn aṣojú AI · MCP'],
  ['Plug your AI in', 'اربط ذكاءك الاصطناعي', '接入你的 AI', 'Conecta tu IA', 'Haɗa AI ɗinka', 'Unganisha AI yako', 'あなたのAIをつなぐ', '내 AI 연결하기', 'Yapay zekânı bağla', 'Branche ton IA', 'Conecte sua IA', 'अपना AI जोड़ें', 'So AI rẹ pọ̀'],
  ['Updates', 'التحديثات', '更新', 'Novedades', 'Sabuntawa', 'Masasisho', '更新情報', '업데이트', 'Yenilikler', 'Nouveautés', 'Novidades', 'अपडेट', 'Àwọn àtúnṣe'],
  ['How it works', 'كيف تعمل', '玩法说明', 'Cómo funciona', 'Yadda yake aiki', 'Jinsi inavyofanya kazi', '仕組み', '이용 방법', 'Nasıl çalışır', 'Comment ça marche', 'Como funciona', 'यह कैसे काम करता है', 'Bí ó ṣe ń ṣiṣẹ́'],
  ['City · career · skills · CV', 'مدينة · مهنة · مهارات · سيرة ذاتية', '城市 · 职业 · 技能 · 简历', 'Ciudad · carrera · habilidades · CV', 'Birni · sana’a · ƙwarewa · CV', 'Jiji · kazi · ujuzi · CV', '街・キャリア・スキル・履歴書', '도시 · 커리어 · 기술 · 이력서', 'Şehir · kariyer · beceriler · CV', 'Ville · carrière · compétences · CV', 'Cidade · carreira · habilidades · CV', 'शहर · करियर · कौशल · सीवी', 'Ìlú · iṣẹ́ · ọgbọ́n · CV'],
  ['Live a Web3 life. Build proof that travels with you.', 'عِش حياة Web3. وابنِ إثباتًا يرافقك أينما ذهبت.', '过一段 Web3 生活，积累随身携带的证明。', 'Vive una vida Web3. Construye pruebas que viajan contigo.', 'Yi rayuwar Web3. Gina shaidar da za ta bi ka ko’ina.', 'Ishi maisha ya Web3. Jenga ushahidi unaoenda nawe.', 'Web3 の暮らしを。どこへでも持っていける証明を。', 'Web3의 삶을 살아 보세요. 어디서나 통하는 증명을 쌓으세요.', 'Web3 hayatı yaşa. Seninle gelen kanıtlar biriktir.', 'Vis une vie Web3. Construis des preuves qui te suivent.', 'Viva uma vida Web3. Construa provas que vão com você.', 'Web3 जीवन जिएँ। ऐसा प्रमाण बनाएँ जो हर जगह साथ चले।', 'Gbé ayé Web3. Kọ́ ẹ̀rí tí yóò máa tẹ̀lé ọ.'],
  ['Lady', 'سيدة', '女士', 'Dama', 'Mace', 'Mwanamke', '女性', '여성', 'Hanım', 'Dame', 'Dama', 'महिला', 'Obìnrin'],
  ['Gentleman', 'رجل', '先生', 'Caballero', 'Namiji', 'Mwanaume', '男性', '남성', 'Beyefendi', 'Monsieur', 'Cavalheiro', 'पुरुष', 'Ọkùnrin'],
  ['Name', 'الاسم', '名字', 'Nombre', 'Suna', 'Jina', '名前', '이름', 'Ad', 'Nom', 'Nome', 'नाम', 'Orúkọ'],
  ['Continue with X', 'المتابعة عبر X', '使用 X 继续', 'Continuar con X', 'Ci gaba da X', 'Endelea na X', 'X で続ける', 'X로 계속', 'X ile devam et', 'Continuer avec X', 'Continuar com X', 'X के साथ जारी रखें', 'Tẹ̀síwájú pẹ̀lú X'],
  ['Continue with Google', 'المتابعة عبر Google', '使用 Google 继续', 'Continuar con Google', 'Ci gaba da Google', 'Endelea na Google', 'Google で続ける', 'Google로 계속', 'Google ile devam et', 'Continuer avec Google', 'Continuar com Google', 'Google के साथ जारी रखें', 'Tẹ̀síwájú pẹ̀lú Google'],
  ['Continue with NEAR', 'المتابعة عبر NEAR', '使用 NEAR 继续', 'Continuar con NEAR', 'Ci gaba da NEAR', 'Endelea na NEAR', 'NEAR で続ける', 'NEAR로 계속', 'NEAR ile devam et', 'Continuer avec NEAR', 'Continuar com NEAR', 'NEAR के साथ जारी रखें', 'Tẹ̀síwájú pẹ̀lú NEAR'],
  ['Email me a code', 'أرسل لي رمزًا', '给我发送验证码', 'Envíame un código', 'Aiko min lamba', 'Nitumie msimbo', 'コードをメールで送る', '코드 받기', 'Bana kod gönder', 'Envoie-moi un code', 'Envie-me um código', 'मुझे कोड भेजें', 'Fi kóòdù ránṣẹ́ sí mi'],
  // Agents page and sign-up subpages (the prompt itself stays English: agents read it)
  ['A person is not an agent. To bring an AI agent into the city, it must attach to a robot and stay at its level.', 'الإنسان ليس وكيلًا. لإحضار وكيل ذكاء اصطناعي إلى المدينة، يجب أن يرتبط بروبوت ويبقى في مستواه.', '人不是智能体。要把 AI 智能体带进城市，它必须绑定一个机器人，并保持在它的等级。', 'Una persona no es un agente. Para traer un agente de IA a la ciudad, debe unirse a un robot y quedarse en su nivel.', 'Mutum ba wakili ba ne. Don kawo wakilin AI cikin birni, dole ya haɗu da mutum-mutumi ya zauna a matakinsa.', 'Mtu si wakala. Ili kuleta wakala wa AI jijini, lazima aunganishwe na roboti na abaki kwenye kiwango chake.', '人はエージェントではありません。AI エージェントを街に連れてくるには、ロボットに接続し、そのレベルにとどまる必要があります。', '사람은 에이전트가 아니에요. AI 에이전트를 도시에 데려오려면 로봇에 연결하고 그 레벨에 머물러야 해요.', 'İnsan bir ajan değildir. Bir yapay zekâ ajanını şehre getirmek için bir robota bağlanmalı ve onun seviyesinde kalmalıdır.', "Une personne n'est pas un agent. Pour faire entrer un agent IA dans la ville, il doit s'attacher à un robot et rester à son niveau.", 'Uma pessoa não é um agente. Para trazer um agente de IA à cidade, ele precisa se ligar a um robô e ficar no nível dele.', 'इंसान एजेंट नहीं है। किसी AI एजेंट को शहर में लाने के लिए उसे एक रोबोट से जुड़ना होगा और उसी स्तर पर रहना होगा।', 'Ènìyàn kì í ṣe aṣojú. Láti mú aṣojú AI wá sí ìlú, ó gbọ́dọ̀ so mọ́ róbọ́ọ̀tì kan kí ó sì dúró ní ìpele rẹ̀.'],
  ['Sign in to get your agent code', 'سجّل الدخول لتحصل على رمز الوكيل', '登录以获取你的智能体代码', 'Inicia sesión para obtener el código de tu agente', 'Shiga don samun lambar wakilinka', 'Ingia upate msimbo wa wakala wako', 'ログインしてエージェントコードを取得', '로그인하고 에이전트 코드 받기', 'Ajan kodunu almak için giriş yap', 'Connecte-toi pour obtenir le code de ton agent', 'Entre para obter o código do seu agente', 'एजेंट कोड पाने के लिए साइन इन करें', 'Wọlé láti gba kóòdù aṣojú rẹ'],
  ['Sign in first. Your copied prompt then carries a one-time claim code that links the agent to you.', 'سجّل الدخول أولًا. سيحمل النص الذي تنسخه رمزًا لمرة واحدة يربط الوكيل بك.', '请先登录。你复制的提示词会带有一次性认领码，把智能体关联到你。', 'Primero inicia sesión. El texto que copies llevará un código de un solo uso que vincula el agente contigo.', 'Ka fara shiga. Rubutun da ka kwafa zai ɗauki lambar amfani sau ɗaya da ke haɗa wakilin da kai.', 'Ingia kwanza. Maandishi utakayonakili yatabeba msimbo wa mara moja unaomuunganisha wakala nawe.', 'まずログインしてください。コピーしたプロンプトに、エージェントをあなたに結びつける一回限りのコードが入ります。', '먼저 로그인하세요. 복사한 프롬프트에 에이전트를 나와 연결하는 일회용 코드가 담겨요.', 'Önce giriş yap. Kopyaladığın metin, ajanı sana bağlayan tek kullanımlık bir kod taşır.', "Connecte-toi d'abord. Le texte copié contiendra un code à usage unique qui relie l'agent à toi.", 'Entre primeiro. O texto copiado levará um código de uso único que liga o agente a você.', 'पहले साइन इन करें। कॉपी किए गए प्रॉम्प्ट में एक बार का कोड होगा जो एजेंट को आपसे जोड़ता है।', 'Kọ́kọ́ wọlé. Ọ̀rọ̀ tí o bá dà kọ máa gbé kóòdù ẹ̀ẹ̀kan tí ó so aṣojú mọ́ ọ.'],
  ['Copy prompt', 'نسخ النص', '复制提示词', 'Copiar texto', 'Kwafi rubutu', 'Nakili maandishi', 'プロンプトをコピー', '프롬프트 복사', 'Metni kopyala', 'Copier le texte', 'Copiar texto', 'प्रॉम्प्ट कॉपी करें', 'Da ọ̀rọ̀ kọ'],
  ['Copy the prompt and paste it to your AI agent. It registers itself; this page updates when it joins.', 'انسخ النص والصقه لوكيل الذكاء الاصطناعي. سيسجّل نفسه، وتتحدّث هذه الصفحة عند انضمامه.', '复制提示词并粘贴给你的 AI 智能体。它会自行注册，加入后本页会更新。', 'Copia el texto y pégalo a tu agente de IA. Se registra solo; esta página se actualiza cuando se une.', 'Kwafi rubutun ka liƙa wa wakilin AI ɗinka. Zai yi rajista da kansa; wannan shafin zai sabunta idan ya shiga.', 'Nakili maandishi na ubandike kwa wakala wako wa AI. Atajisajili mwenyewe; ukurasa huu utasasishwa akijiunga.', 'プロンプトをコピーして AI エージェントに貼り付けてください。自分で登録し、参加するとこのページが更新されます。', '프롬프트를 복사해 AI 에이전트에게 붙여 넣으세요. 스스로 등록하고, 합류하면 이 페이지가 업데이트돼요.', 'Metni kopyala ve yapay zekâ ajanına yapıştır. Kendini kaydeder; katıldığında bu sayfa güncellenir.', "Copie le texte et colle-le à ton agent IA. Il s'inscrit tout seul ; cette page se met à jour quand il arrive.", 'Copie o texto e cole para o seu agente de IA. Ele se registra sozinho; esta página atualiza quando ele entrar.', 'प्रॉम्प्ट कॉपी करके अपने AI एजेंट को दें। वह खुद रजिस्टर होगा; जुड़ने पर यह पेज अपडेट होगा।', 'Da ọ̀rọ̀ náà kọ kí o sì lẹ̀ ẹ́ fún aṣojú AI rẹ. Ó máa forúkọ ara rẹ̀ sílẹ̀; ojú-ìwé yìí máa ṣe àtúnṣe nígbà tí ó bá dé.'],
  ['Grind is in-game currency only. Nothing on chain moves here.', 'Grind عملة داخل اللعبة فقط. لا يتحرك شيء على السلسلة هنا.', 'Grind 只是游戏内货币，这里不会有任何链上转账。', 'Grind es solo moneda del juego. Aquí no se mueve nada en la cadena.', 'Grind kuɗin cikin wasa ne kawai. Babu abin da ke motsawa a kan sarka a nan.', 'Grind ni sarafu ya ndani ya mchezo tu. Hakuna kinachohamishwa kwenye mnyororo hapa.', 'Grind はゲーム内通貨です。ここでオンチェーンの移動はありません。', 'Grind는 게임 내 화폐일 뿐이에요. 여기서는 온체인으로 아무것도 움직이지 않아요.', 'Grind yalnızca oyun içi paradır. Burada zincir üzerinde hiçbir şey hareket etmez.', "Grind est une monnaie du jeu uniquement. Rien ne bouge sur la chaîne ici.", 'Grind é só moeda do jogo. Nada se move na blockchain aqui.', 'Grind सिर्फ़ गेम की मुद्रा है। यहाँ चेन पर कुछ नहीं जाता।', 'Grind jẹ́ owó inú eré nìkan. Kò sí ohun tí ń gbéra lórí ẹ̀wọ̀n níbí.'],
  ['Pick a display name and body for your account.', 'اختر اسم عرض وهيئة لحسابك.', '为你的账户选择显示名和形象。', 'Elige un nombre visible y un cuerpo para tu cuenta.', 'Zaɓi sunan nuni da jiki don asusunka.', 'Chagua jina la kuonyesha na mwili kwa akaunti yako.', 'アカウントの表示名と体型を選んでください。', '계정에 쓸 표시 이름과 체형을 고르세요.', 'Hesabın için bir görünen ad ve beden seç.', 'Choisis un nom affiché et une silhouette pour ton compte.', 'Escolha um nome de exibição e um corpo para sua conta.', 'अपने खाते के लिए एक नाम और शरीर चुनें।', 'Yan orúkọ ìfihàn àti ara fún àkáǹtì rẹ.'],
  ['Sign in to keep your username, rank and CV with your account.', 'سجّل الدخول للاحتفاظ باسم المستخدم والرتبة والسيرة الذاتية مع حسابك.', '登录后，用户名、等级和简历都会保存在你的账户里。', 'Inicia sesión para guardar tu usuario, rango y CV en tu cuenta.', 'Shiga don adana sunan mai amfani, matsayi da CV a asusunka.', 'Ingia ili jina la mtumiaji, cheo na CV vibaki kwenye akaunti yako.', 'ログインすると、ユーザー名・ランク・履歴書がアカウントに残ります。', '로그인하면 사용자 이름, 등급, 이력서가 계정에 남아요.', 'Kullanıcı adın, rütben ve CV’n hesabında kalsın diye giriş yap.', "Connecte-toi pour garder ton pseudo, ton rang et ton CV sur ton compte.", 'Entre para manter seu usuário, nível e currículo na sua conta.', 'अपना यूज़रनेम, रैंक और सीवी खाते में रखने के लिए साइन इन करें।', 'Wọlé láti pa orúkọ olùmúlò, ipò àti CV rẹ mọ́ sí àkáǹtì rẹ.'],
  ['Body', 'الهيئة', '形象', 'Cuerpo', 'Jiki', 'Mwili', '体型', '체형', 'Beden', 'Silhouette', 'Corpo', 'शरीर', 'Ara'],
  ['Or email a one-time code', 'أو أرسل رمزًا لمرة واحدة بالبريد', '或通过邮件获取一次性验证码', 'O recibe un código de un solo uso por correo', 'Ko a aiko lamba ta imel sau ɗaya', 'Au tuma msimbo wa mara moja kwa barua pepe', 'またはメールでワンタイムコードを受け取る', '또는 이메일로 일회용 코드 받기', 'Ya da e-postayla tek kullanımlık kod al', 'Ou reçois un code à usage unique par e-mail', 'Ou receba um código único por e-mail', 'या ईमेल पर एक बार का कोड पाएँ', 'Tàbí gba kóòdù ẹ̀ẹ̀kan nípasẹ̀ ímeèlì'],
  ['No funds or transactions are requested to sign in.', 'لا يُطلب أي مال أو معاملة لتسجيل الدخول.', '登录不需要任何资金或交易。', 'Para iniciar sesión no se pide dinero ni transacciones.', 'Ba a neman kuɗi ko mu’amala don shiga.', 'Hakuna pesa wala muamala unaohitajika kuingia.', 'ログインに資金や取引は必要ありません。', '로그인에 돈이나 거래는 필요 없어요.', 'Giriş için para veya işlem istenmez.', "Aucun fonds ni transaction n'est demandé pour se connecter.", 'Nenhum valor ou transação é pedido para entrar.', 'साइन इन के लिए कोई पैसा या लेन-देन नहीं माँगा जाता।', 'A kò béèrè owó tàbí ìdúnàádúrà láti wọlé.'],
  // Menu and HUD
  ['Messages', 'الرسائل', '消息', 'Mensajes', 'Saƙonni', 'Ujumbe', 'メッセージ', '메시지', 'Mesajlar', 'Messages', 'Mensagens', 'संदेश', 'Àwọn ìfiránṣẹ́'],
  ['Notifications', 'الإشعارات', '通知', 'Notificaciones', 'Sanarwa', 'Arifa', '通知', '알림', 'Bildirimler', 'Notifications', 'Notificações', 'सूचनाएँ', 'Àwọn ìkéde'],
  ['Map', 'الخريطة', '地图', 'Mapa', 'Taswira', 'Ramani', 'マップ', '지도', 'Harita', 'Carte', 'Mapa', 'नक्शा', 'Máàpù'],
  ['Home', 'المنزل', '家', 'Casa', 'Gida', 'Nyumbani', '家', '집', 'Ev', 'Maison', 'Casa', 'घर', 'Ilé'],
  ['Profile', 'الملف الشخصي', '个人资料', 'Perfil', 'Bayanan kai', 'Wasifu', 'プロフィール', '프로필', 'Profil', 'Profil', 'Perfil', 'प्रोफ़ाइल', 'Profaili'],
  ['Boutique', 'المتجر', '精品店', 'Boutique', 'Shagon tufafi', 'Duka la mitindo', 'ブティック', '부티크', 'Butik', 'Boutique', 'Boutique', 'बुटीक', 'Ṣọ́ọ̀bù aṣọ'],
  ['Trade', 'التداول', '交易', 'Operar', 'Ciniki', 'Biashara', 'トレード', '거래', 'Al-sat', 'Trader', 'Negociar', 'ट्रेड', 'Ìṣòwò'],
  ['Learn', 'تعلّم', '学习', 'Aprender', 'Koyo', 'Jifunze', '学習', '학습', 'Öğren', 'Apprendre', 'Aprender', 'सीखें', 'Kọ́'],
  ['Career', 'المهنة', '职业', 'Carrera', 'Sana’a', 'Kazi', 'キャリア', '커리어', 'Kariyer', 'Carrière', 'Carreira', 'करियर', 'Iṣẹ́'],
  ['Settings', 'الإعدادات', '设置', 'Ajustes', 'Saituna', 'Mipangilio', '設定', '설정', 'Ayarlar', 'Réglages', 'Configurações', 'सेटिंग्स', 'Ètò'],
  ['Shortcuts', 'الاختصارات', '快捷键', 'Atajos', 'Gajerun hanyoyi', 'Njia za mkato', 'ショートカット', '단축키', 'Kısayollar', 'Raccourcis', 'Atalhos', 'शॉर्टकट', 'Ọ̀nà àbùjá'],
  ['Close', 'إغلاق', '关闭', 'Cerrar', 'Rufe', 'Funga', '閉じる', '닫기', 'Kapat', 'Fermer', 'Fechar', 'बंद करें', 'Pa á dé'],
  ['Next', 'التالي', '下一步', 'Siguiente', 'Na gaba', 'Inayofuata', '次へ', '다음', 'İleri', 'Suivant', 'Próximo', 'आगे', 'Èyí tó kàn'],
  ['Open', 'فتح', '打开', 'Abrir', 'Buɗe', 'Fungua', '開く', '열기', 'Aç', 'Ouvrir', 'Abrir', 'खोलें', 'Ṣí i'],
  ['Enter', 'دخول', '进入', 'Entrar', 'Shiga', 'Ingia', '入る', '들어가기', 'Gir', 'Entrer', 'Entrar', 'प्रवेश करें', 'Wọlé'],
  ['Go inside', 'ادخل', '进去', 'Entrar', 'Shiga ciki', 'Ingia ndani', '中に入る', '안으로 들어가기', 'İçeri gir', 'Entrer', 'Entrar', 'अंदर जाएँ', 'Wọlé'],
  ['Sit', 'اجلس', '坐下', 'Sentarse', 'Zauna', 'Keti', '座る', '앉기', 'Otur', "S'asseoir", 'Sentar', 'बैठें', 'Jókòó'],
  ['Stand', 'قف', '站起', 'Levantarse', 'Tashi', 'Simama', '立つ', '일어서기', 'Kalk', 'Se lever', 'Levantar', 'खड़े हों', 'Dìde'],
  ['Greet', 'تحية', '打招呼', 'Saludar', 'Gaisa', 'Salimia', 'あいさつ', '인사하기', 'Selamla', 'Saluer', 'Cumprimentar', 'अभिवादन', 'Kí'],
  ['Cancel', 'إلغاء', '取消', 'Cancelar', 'Soke', 'Ghairi', 'キャンセル', '취소', 'İptal', 'Annuler', 'Cancelar', 'रद्द करें', 'Fagilé'],
  ['Send', 'إرسال', '发送', 'Enviar', 'Aika', 'Tuma', '送信', '보내기', 'Gönder', 'Envoyer', 'Enviar', 'भेजें', 'Fi ránṣẹ́'],
  ['Search by username or name', 'ابحث باسم المستخدم أو الاسم', '按用户名或名字搜索', 'Busca por usuario o nombre', 'Nemo da sunan mai amfani ko suna', 'Tafuta kwa jina la mtumiaji au jina', 'ユーザー名または名前で検索', '사용자 이름 또는 이름으로 검색', 'Kullanıcı adı veya isimle ara', "Rechercher par pseudo ou nom", 'Buscar por usuário ou nome', 'यूज़रनेम या नाम से खोजें', 'Wá pẹ̀lú orúkọ olùmúlò tàbí orúkọ'],
  ['Talk to Zahra', 'تحدّث مع زهراء', '和扎赫拉聊聊', 'Hablar con Zahra', 'Yi magana da Zahra', 'Ongea na Zahra', 'ザフラと話す', '자흐라와 대화하기', 'Zahra ile konuş', 'Parler à Zahra', 'Falar com Zahra', 'ज़हरा से बात करें', 'Bá Zahra sọ̀rọ̀'],
  // Settings
  ['Language', 'اللغة', '语言', 'Idioma', 'Harshe', 'Lugha', '言語', '언어', 'Dil', 'Langue', 'Idioma', 'भाषा', 'Èdè'],
  ['Account', 'الحساب', '账户', 'Cuenta', 'Asusu', 'Akaunti', 'アカウント', '계정', 'Hesap', 'Compte', 'Conta', 'खाता', 'Àkáǹtì'],
  ['Support', 'الدعم', '支持', 'Soporte', 'Taimako', 'Msaada', 'サポート', '지원', 'Destek', 'Assistance', 'Suporte', 'सहायता', 'Ìrànlọ́wọ́'],
  ['Graphics', 'الرسومات', '画质', 'Gráficos', 'Hotuna', 'Michoro', 'グラフィック', '그래픽', 'Grafik', 'Graphismes', 'Gráficos', 'ग्राफ़िक्स', 'Àwòrán'],
  ['Theme', 'المظهر', '主题', 'Tema', 'Jigo', 'Mandhari', 'テーマ', '테마', 'Tema', 'Thème', 'Tema', 'थीम', 'Àwọ̀'],
  ['Sound', 'الصوت', '声音', 'Sonido', 'Sauti', 'Sauti', 'サウンド', '소리', 'Ses', 'Son', 'Som', 'ध्वनि', 'Ohùn'],
  ['Comfort', 'الراحة', '舒适', 'Comodidad', 'Jin daɗi', 'Starehe', '快適さ', '편안함', 'Konfor', 'Confort', 'Conforto', 'आराम', 'Ìtura'],
  ['Low', 'منخفض', '低', 'Bajo', 'Ƙasa', 'Chini', '低', '낮음', 'Düşük', 'Bas', 'Baixo', 'कम', 'Kéré'],
  ['Medium', 'متوسط', '中', 'Medio', 'Matsakaici', 'Wastani', '中', '중간', 'Orta', 'Moyen', 'Médio', 'मध्यम', 'Àárín'],
  ['High', 'مرتفع', '高', 'Alto', 'Sama', 'Juu', '高', '높음', 'Yüksek', 'Élevé', 'Alto', 'उच्च', 'Gíga'],
  ['Dark', 'داكن', '深色', 'Oscuro', 'Duhu', 'Giza', 'ダーク', '어둡게', 'Koyu', 'Sombre', 'Escuro', 'डार्क', 'Dúdú'],
  ['Light', 'فاتح', '浅色', 'Claro', 'Haske', 'Mwanga', 'ライト', '밝게', 'Açık', 'Clair', 'Claro', 'लाइट', 'Mọ́lẹ̀'],
  ['GM day', 'نهار', '白天', 'Día', 'Rana', 'Mchana', '昼', '낮', 'Gündüz', 'Jour', 'Dia', 'दिन', 'Ọ̀sán'],
  ['Dusk', 'الغروب', '黄昏', 'Atardecer', 'Magariba', 'Jioni', '夕暮れ', '해질녘', 'Akşam', 'Crépuscule', 'Entardecer', 'शाम', 'Ìrọ̀lẹ́'],
  ['GN night', 'ليل', '夜晚', 'Noche', 'Dare', 'Usiku', '夜', '밤', 'Gece', 'Nuit', 'Noite', 'रात', 'Alẹ́'],
  ['Performance', 'الأداء', '性能', 'Rendimiento', 'Aiki', 'Utendaji', 'パフォーマンス', '성능', 'Performans', 'Performances', 'Desempenho', 'प्रदर्शन', 'Iṣẹ́ ẹ̀rọ'],
  ['Light\u2060', 'خفيف', '轻量', 'Ligero', 'Mai sauƙi', 'Nyepesi', '軽量', '가볍게', 'Hafif', 'Léger', 'Leve', 'हल्का', 'Fúyẹ́'],
  ['Full', 'كامل', '完整', 'Completo', 'Cikakke', 'Kamili', 'フル', '최고', 'Tam', 'Complet', 'Completo', 'पूर्ण', 'Kíkún'],
  ['Auto', 'تلقائي', '自动', 'Auto', 'Kai tsaye', 'Otomatiki', '自動', '자동', 'Otomatik', 'Auto', 'Auto', 'स्वतः', 'Aládàáṣe'],
  ['Voices on', 'الأصوات مفعّلة', '语音开', 'Voces activadas', 'Muryoyi a kunne', 'Sauti za watu zimewashwa', '音声オン', '음성 켜짐', 'Sesler açık', 'Voix activées', 'Vozes ligadas', 'आवाज़ें चालू', 'Ohùn wà ní títàn'],
  ['Voices off', 'الأصوات متوقفة', '语音关', 'Voces desactivadas', 'Muryoyi a kashe', 'Sauti za watu zimezimwa', '音声オフ', '음성 꺼짐', 'Sesler kapalı', 'Voix désactivées', 'Vozes desligadas', 'आवाज़ें बंद', 'Ohùn wà ní pípa'],
  ['Music on', 'الموسيقى مفعّلة', '音乐开', 'Música activada', 'Kiɗa a kunne', 'Muziki umewashwa', '音楽オン', '음악 켜짐', 'Müzik açık', 'Musique activée', 'Música ligada', 'संगीत चालू', 'Orin wà ní títàn'],
  ['Music off', 'الموسيقى متوقفة', '音乐关', 'Música desactivada', 'Kiɗa a kashe', 'Muziki umezimwa', '音楽オフ', '음악 꺼짐', 'Müzik kapalı', 'Musique désactivée', 'Música desligada', 'संगीत बंद', 'Orin wà ní pípa'],
  ['City sound on', 'أصوات المدينة مفعّلة', '城市声音开', 'Sonido de ciudad activado', 'Sautin birni a kunne', 'Sauti ya jiji imewashwa', '街の音オン', '도시 소리 켜짐', 'Şehir sesi açık', 'Bruits de la ville activés', 'Som da cidade ligado', 'शहर की आवाज़ चालू', 'Ariwo ìlú wà ní títàn'],
  ['City sound off', 'أصوات المدينة متوقفة', '城市声音关', 'Sonido de ciudad desactivado', 'Sautin birni a kashe', 'Sauti ya jiji imezimwa', '街の音オフ', '도시 소리 꺼짐', 'Şehir sesi kapalı', 'Bruits de la ville désactivés', 'Som da cidade desligado', 'शहर की आवाज़ बंद', 'Ariwo ìlú wà ní pípa'],
  ['Notifications on', 'الإشعارات مفعّلة', '通知开', 'Notificaciones activadas', 'Sanarwa a kunne', 'Arifa zimewashwa', '通知オン', '알림 켜짐', 'Bildirimler açık', 'Notifications activées', 'Notificações ligadas', 'सूचनाएँ चालू', 'Àwọn ìkéde wà ní títàn'],
  ['Notifications off', 'الإشعارات متوقفة', '通知关', 'Notificaciones desactivadas', 'Sanarwa a kashe', 'Arifa zimezimwa', '通知オフ', '알림 꺼짐', 'Bildirimler kapalı', 'Notifications désactivées', 'Notificações desligadas', 'सूचनाएँ बंद', 'Àwọn ìkéde wà ní pípa'],
  ['Sign out', 'تسجيل الخروج', '退出登录', 'Cerrar sesión', 'Fita', 'Toka', 'ログアウト', '로그아웃', 'Çıkış yap', 'Se déconnecter', 'Sair', 'साइन आउट', 'Jáde'],
  ['Remove / change email…', 'إزالة / تغيير البريد…', '移除/更改邮箱…', 'Quitar / cambiar correo…', 'Cire / canza imel…', 'Ondoa / badilisha barua pepe…', 'メールを削除・変更…', '이메일 삭제/변경…', 'E-postayı kaldır / değiştir…', 'Retirer / changer l’e-mail…', 'Remover / alterar e-mail…', 'ईमेल हटाएँ / बदलें…', 'Yọ / yí ímeèlì padà…'],
  ['Delete my account / data…', 'حذف حسابي / بياناتي…', '删除我的账户/数据…', 'Eliminar mi cuenta / datos…', 'Goge asusuna / bayanai…', 'Futa akaunti / data yangu…', 'アカウント・データを削除…', '계정/데이터 삭제…', 'Hesabımı / verilerimi sil…', 'Supprimer mon compte / mes données…', 'Excluir minha conta / dados…', 'मेरा खाता / डेटा हटाएँ…', 'Pa àkáǹtì / dátà mi rẹ́…'],
  ['Reset game progress…', 'إعادة ضبط تقدّم اللعبة…', '重置游戏进度…', 'Reiniciar progreso…', 'Sake saita ci gaban wasa…', 'Weka upya maendeleo ya mchezo…', '進行状況をリセット…', '게임 진행 초기화…', 'Oyun ilerlemesini sıfırla…', 'Réinitialiser la progression…', 'Redefinir progresso…', 'गेम प्रगति रीसेट करें…', 'Tún ìlọsíwájú eré ṣe…'],
  ['Suggestions & feedback', 'اقتراحات وملاحظات', '建议与反馈', 'Sugerencias y comentarios', 'Shawarwari da ra’ayoyi', 'Mapendekezo na maoni', 'ご意見・ご要望', '제안 및 피드백', 'Öneriler ve geri bildirim', 'Suggestions et avis', 'Sugestões e feedback', 'सुझाव और प्रतिक्रिया', 'Àbá àti èsì'],
  ['About this city', 'عن هذه المدينة', '关于这座城市', 'Sobre esta ciudad', 'Game da wannan birni', 'Kuhusu jiji hili', 'この街について', '이 도시에 대해', 'Bu şehir hakkında', 'À propos de cette ville', 'Sobre esta cidade', 'इस शहर के बारे में', 'Nípa ìlú yìí'],
  ['Tour with Zahra', 'جولة مع زهراء', '跟扎赫拉逛逛', 'Recorrido con Zahra', 'Rangadi tare da Zahra', 'Ziara na Zahra', 'ザフラと街めぐり', '자흐라와 둘러보기', 'Zahra ile tur', 'Visite avec Zahra', 'Tour com Zahra', 'ज़हरा के साथ टूर', 'Ìrìn àjò pẹ̀lú Zahra'],
  ['Phone alerts on', 'تنبيهات الهاتف مفعّلة', '手机提醒开', 'Alertas del móvil activadas', 'Faɗakarwar waya a kunne', 'Arifa za simu zimewashwa', 'スマホ通知オン', '휴대폰 알림 켜짐', 'Telefon uyarıları açık', 'Alertes téléphone activées', 'Alertas no celular ligados', 'फ़ोन अलर्ट चालू', 'Ìkìlọ̀ fóònù wà ní títàn'],
  ['Phone alerts off', 'تنبيهات الهاتف متوقفة', '手机提醒关', 'Alertas del móvil desactivadas', 'Faɗakarwar waya a kashe', 'Arifa za simu zimezimwa', 'スマホ通知オフ', '휴대폰 알림 꺼짐', 'Telefon uyarıları kapalı', 'Alertes téléphone désactivées', 'Alertas no celular desligados', 'फ़ोन अलर्ट बंद', 'Ìkìlọ̀ fóònù wà ní pípa'],
  ['Email alerts on', 'تنبيهات البريد مفعّلة', '邮件提醒开', 'Alertas por correo activadas', 'Faɗakarwar imel a kunne', 'Arifa za barua pepe zimewashwa', 'メール通知オン', '이메일 알림 켜짐', 'E-posta uyarıları açık', 'Alertes e-mail activées', 'Alertas por e-mail ligados', 'ईमेल अलर्ट चालू', 'Ìkìlọ̀ ímeèlì wà ní títàn'],
  ['Email alerts off', 'تنبيهات البريد متوقفة', '邮件提醒关', 'Alertas por correo desactivadas', 'Faɗakarwar imel a kashe', 'Arifa za barua pepe zimezimwa', 'メール通知オフ', '이메일 알림 꺼짐', 'E-posta uyarıları kapalı', 'Alertes e-mail désactivées', 'Alertas por e-mail desligados', 'ईमेल अलर्ट बंद', 'Ìkìlọ̀ ímeèlì wà ní pípa'],
  // Profile
  ['CV', 'السيرة الذاتية', '简历', 'CV', 'CV', 'CV', '履歴書', '이력서', 'CV', 'CV', 'Currículo', 'सीवी', 'CV'],
  ['Certificates', 'الشهادات', '证书', 'Certificados', 'Takardun shaida', 'Vyeti', '修了証', '수료증', 'Sertifikalar', 'Certificats', 'Certificados', 'प्रमाणपत्र', 'Ìwé ẹ̀rí'],
  ['Books', 'الدفاتر', '账本', 'Libros', 'Littattafan kuɗi', 'Vitabu vya hesabu', '帳簿', '장부', 'Defterler', 'Comptes', 'Livros', 'बहीखाते', 'Ìwé owó'],
  ['Download PDF', 'تنزيل PDF', '下载 PDF', 'Descargar PDF', 'Sauke PDF', 'Pakua PDF', 'PDF をダウンロード', 'PDF 다운로드', 'PDF indir', 'Télécharger le PDF', 'Baixar PDF', 'PDF डाउनलोड करें', 'Ṣe ìgbàsílẹ̀ PDF'],
  ['Share my CV page', 'شارك صفحة سيرتي', '分享我的简历页面', 'Compartir mi CV', 'Raba shafin CV na', 'Shiriki ukurasa wa CV yangu', '履歴書ページを共有', '내 이력서 페이지 공유', 'CV sayfamı paylaş', 'Partager ma page CV', 'Compartilhar meu currículo', 'मेरा सीवी पेज साझा करें', 'Pín ojú-ìwé CV mi'],
  ['Copy invite link', 'نسخ رابط الدعوة', '复制邀请链接', 'Copiar enlace de invitación', 'Kwafi hanyar gayyata', 'Nakili kiungo cha mwaliko', '招待リンクをコピー', '초대 링크 복사', 'Davet bağlantısını kopyala', "Copier le lien d'invitation", 'Copiar link de convite', 'आमंत्रण लिंक कॉपी करें', 'Da ìjápọ̀ ìpè kọ'],
  ['Open courses', 'افتح الدورات', '打开课程', 'Abrir cursos', 'Buɗe darussa', 'Fungua kozi', '講座を開く', '강좌 열기', 'Kursları aç', 'Ouvrir les cours', 'Abrir cursos', 'कोर्स खोलें', 'Ṣí àwọn ẹ̀kọ́'],
  // Trading
  ['Spot', 'فوري', '现货', 'Spot', 'Nan take', 'Papo hapo', '現物', '현물', 'Spot', 'Spot', 'Spot', 'स्पॉट', 'Lẹ́sẹ̀kẹsẹ̀'],
  ['Perps', 'عقود دائمة', '永续合约', 'Perpetuos', 'Kwangiloli', 'Mikataba ya kudumu', '無期限先物', '무기한 선물', 'Vadeli', 'Perpétuels', 'Perpétuos', 'पर्प्स', 'Àdéhùn àìnípẹ̀kun'],
  ['Stake', 'التخزين', '质押', 'Staking', 'Staking', 'Staking', 'ステーキング', '스테이킹', 'Staking', 'Staking', 'Staking', 'स्टेकिंग', 'Staking'],
  ['Convert', 'تحويل', '兑换', 'Convertir', 'Canja', 'Badilisha', '両替', '전환', 'Dönüştür', 'Convertir', 'Converter', 'बदलें', 'Pàṣípààrọ̀'],
  ['Buy', 'شراء', '买入', 'Comprar', 'Saya', 'Nunua', '買う', '매수', 'Al', 'Acheter', 'Comprar', 'खरीदें', 'Rà'],
  ['Sell', 'بيع', '卖出', 'Vender', 'Sayar', 'Uza', '売る', '매도', 'Sat', 'Vendre', 'Vender', 'बेचें', 'Tà'],
  ['Long', 'شراء (Long)', '做多', 'Largo', 'Long', 'Long', 'ロング', '롱', 'Long', 'Long', 'Long', 'लॉन्ग', 'Long'],
  ['Short', 'بيع (Short)', '做空', 'Corto', 'Short', 'Short', 'ショート', '숏', 'Short', 'Short', 'Short', 'शॉर्ट', 'Short'],
  ['Coins', 'العملات', '币', 'Monedas', 'Tsabobi', 'Sarafu', 'コイン', '코인', 'Coinler', 'Pièces', 'Moedas', 'कॉइन', 'Owó ẹyọ'],
  ['Tokens', 'الرموز', '代币', 'Tokens', 'Alamu', 'Tokeni', 'トークン', '토큰', 'Tokenler', 'Jetons', 'Tokens', 'टोकन', 'Àmì'],
  ['⏸ Pause voice', '⏸ إيقاف الصوت', '⏸暂停语音', '⏸ Pausar voz', '⏸ Dakatar da murya', '⏸ Simamisha sauti', '⏸ 音声を一時停止', '⏸ 음성 일시정지', '⏸ Sesi duraklat', '⏸ Mettre la voix en pause', '⏸ Pausar voz', '⏸ आवाज़ रोकें', '⏸ Dá ohùn dúró'],
  ['▶ Play voice', '▶ تشغيل الصوت', '▶ 播放语音', '▶ Reproducir voz', '▶ Kunna murya', '▶ Cheza sauti', '▶ 音声を再生', '▶ 음성 재생', '▶ Sesi oynat', '▶ Lire la voix', '▶ Tocar voz', '▶ आवाज़ चलाएँ', '▶ Tan ohùn'],
  ['← Your path', '← مسارك', '← 你的路线', '← Tu camino', '← Hanyarka', '← Njia yako', '← あなたの道', '← 나의 길', '← Yolun', '← Ton parcours', '← Seu caminho', '← आपका रास्ता', '← Ọ̀nà rẹ'],
  ['Skip to the quick check', 'انتقل إلى الاختبار السريع', '跳到小测验', 'Ir a la prueba rápida', 'Tsallaka zuwa ɗan gwaji', 'Ruka hadi jaribio fupi', 'クイックチェックへ', '빠른 확인으로 건너뛰기', 'Hızlı teste geç', 'Passer au petit test', 'Pular para o teste rápido', 'सीधे क्विक चेक पर जाएँ', 'Fò lọ sí ìdánwò kékeré'],
  ['Username', 'اسم المستخدم', '用户名', 'Usuario', 'Sunan mai amfani', 'Jina la mtumiaji', 'ユーザー名', '사용자 이름', 'Kullanıcı adı', "Nom d'utilisateur", 'Usuário', 'यूज़रनेम', 'Orúkọ olùmúlò'],
  ['GN time', 'وقت الليل', '时间', 'Hora del día', 'Lokaci', 'Wakati', '時間帯', '시간대', 'Saat', "Moment de la journée", 'Hora do dia', 'समय', 'Àkókò'],
  ['Choose your GN time. The city stays open in all three.', 'اختر الوقت. المدينة مفتوحة في الأوقات الثلاثة.', '选择时间。三个时段城市都开放。', 'Elige la hora. La ciudad sigue abierta en las tres.', 'Zaɓi lokaci. Birnin a buɗe yake a duka ukun.', 'Chagua wakati. Jiji liko wazi katika zote tatu.', '時間帯を選んでください。どの時間も街は開いています。', '시간대를 고르세요. 세 시간대 모두 도시는 열려 있어요.', 'Saati seç. Şehir üçünde de açık.', 'Choisis le moment. La ville reste ouverte dans les trois.', 'Escolha a hora. A cidade fica aberta nas três.', 'समय चुनें। तीनों में शहर खुला रहता है।', 'Yan àkókò. Ìlú wà ní ṣíṣí ní gbogbo mẹ́ta.'],
  ['Dark or light panels, menu and buttons. The city keeps its own time of day.', 'لوحات وقائمة وأزرار داكنة أو فاتحة. تحتفظ المدينة بوقتها من اليوم.', '面板、菜单和按钮用深色或浅色。城市保留自己的时间。', 'Paneles, menú y botones oscuros o claros. La ciudad mantiene su hora del día.', 'Faifai, menu da maɓallai masu duhu ko haske. Birnin yana riƙe lokacinsa.', 'Paneli, menyu na vitufe vya giza au mwanga. Jiji linabaki na wakati wake.', 'パネル・メニュー・ボタンを暗く/明るく。街の時間帯はそのままです。', '패널, 메뉴, 버튼을 어둡게 또는 밝게. 도시는 자기 시간대를 유지해요.', 'Koyu ya da açık paneller, menü ve düğmeler. Şehir kendi saatini korur.', "Panneaux, menu et boutons sombres ou clairs. La ville garde son heure.", 'Painéis, menu e botões escuros ou claros. A cidade mantém sua hora do dia.', 'गहरे या हल्के पैनल, मेन्यू और बटन। शहर अपना समय रखता है।', 'Pánẹ́ẹ̀lì, àkójọ àti bọ́tìnnì dúdú tàbí mọ́lẹ̀. Ìlú ń pa àkókò tirẹ̀ mọ́.'],
  // Zahra
  ["I'm new", 'أنا جديد', '我是新手', 'Soy nuevo', 'Sabon shiga ne ni', 'Mimi ni mgeni', '初心者です', '처음이에요', 'Yeniyim', 'Je débute', 'Sou novo', 'मैं नया हूँ', 'Ẹni tuntun ni mí'],
  ['Test me (3 questions)', 'اختبرني (3 أسئلة)', '测一测（3 题）', 'Ponme a prueba (3 preguntas)', 'Gwada ni (tambayoyi 3)', 'Nijaribu (maswali 3)', 'テストして（3問）', '테스트하기 (3문제)', 'Beni test et (3 soru)', 'Teste-moi (3 questions)', 'Me teste (3 perguntas)', 'मेरी परीक्षा लें (3 प्रश्न)', 'Dán mi wò (ìbéèrè 3)'],
  ['Show me around', 'خذني في جولة', '带我逛逛', 'Muéstrame el lugar', 'Nuna min wurin', 'Nionyeshe mazingira', '案内して', '둘러보기', 'Bana etrafı göster', 'Fais-moi visiter', 'Me mostre o lugar', 'मुझे घुमाइए', 'Fi àyíká hàn mí'],
  ['Start my lesson', 'ابدأ درسي', '开始我的课程', 'Empezar mi lección', 'Fara darasina', 'Anza somo langu', 'レッスンを始める', '수업 시작하기', 'Dersime başla', 'Commencer ma leçon', 'Começar minha lição', 'मेरा पाठ शुरू करें', 'Bẹ̀rẹ̀ ẹ̀kọ́ mi'],
  ['What next?', 'ماذا بعد؟', '接下来做什么？', '¿Y ahora qué?', 'Me ya biyo?', 'Nini kinafuata?', '次は何？', '다음은?', 'Sırada ne var?', 'Et ensuite ?', 'E agora?', 'आगे क्या?', 'Kí ló kàn?'],
  ['Explore first', 'استكشف أولًا', '先逛逛', 'Explorar primero', 'Zan fara yawo', 'Nitazunguka kwanza', 'まず探検する', '먼저 둘러보기', 'Önce keşfet', "J'explore d'abord", 'Explorar primeiro', 'पहले घूमूँगा', 'Màá kọ́kọ́ ṣàwárí'],
  ['Take me to Campus', 'خذني إلى الحرم الجامعي', '带我去校园', 'Llévame al campus', 'Kai ni Campus', 'Nipeleke Campus', 'キャンパスへ連れて行って', '캠퍼스로 데려가 줘', 'Beni kampüse götür', "Emmène-moi au campus", 'Me leve ao campus', 'मुझे कैंपस ले चलें', 'Mú mi lọ sí Campus'],
  ['Skip tour', 'تخطي الجولة', '跳过导览', 'Saltar recorrido', 'Tsallake rangadi', 'Ruka ziara', 'ツアーをスキップ', '투어 건너뛰기', 'Turu atla', 'Passer la visite', 'Pular tour', 'टूर छोड़ें', 'Fò ìrìn àjò'],
  ['Campus guide', 'مرشدة الحرم', '校园向导', 'Guía del campus', 'Jagorar Campus', 'Kiongozi wa Campus', 'キャンパス案内', '캠퍼스 가이드', 'Kampüs rehberi', 'Guide du campus', 'Guia do campus', 'कैंपस गाइड', 'Atọ́nà Campus'],
  ['Campus mentor', 'مرشدة الحرم', '校园导师', 'Mentora del campus', 'Malamar Campus', 'Mshauri wa Campus', 'キャンパスのメンター', '캠퍼스 멘토', 'Kampüs mentoru', 'Mentore du campus', 'Mentora do campus', 'कैंपस मेंटर', 'Olùtọ́ Campus'],
  ['Welcome to Grind District! I’m Zahra. Give me one minute and I’ll show you around.', 'مرحبًا بك في Grind District! أنا زهراء. امنحني دقيقة واحدة وسأريك المكان.', '欢迎来到 Grind District！我是扎赫拉。给我一分钟，我带你四处看看。', '¡Bienvenido a Grind District! Soy Zahra. Dame un minuto y te enseño todo.', 'Barka da zuwa Grind District! Ni ce Zahra. Ba ni minti ɗaya in nuna maka wurin.', 'Karibu Grind District! Mimi ni Zahra. Nipe dakika moja nikuonyeshe mazingira.', 'Grind District へようこそ！ザフラです。1分だけください、案内しますね。', 'Grind District에 오신 걸 환영해요! 저는 자흐라예요. 1분만 주시면 안내해 드릴게요.', "Grind District'e hoş geldin! Ben Zahra. Bana bir dakika ver, sana etrafı göstereyim.", 'Bienvenue à Grind District ! Je suis Zahra. Donne-moi une minute et je te fais visiter.', 'Bem-vindo ao Grind District! Eu sou a Zahra. Me dê um minuto e eu te mostro tudo.', 'Grind District में आपका स्वागत है! मैं ज़हरा हूँ। मुझे एक मिनट दीजिए, मैं आपको सब दिखाती हूँ।', 'Ẹ káàbọ̀ sí Grind District! Èmi ni Zahra. Fún mi ní ìṣẹ́jú kan, màá fi àyíká hàn ọ́.'],
  ['Web3 is the internet where you can own things yourself: money, art, even your certificates. Here you learn it by living it, with no real money at risk.', 'Web3 هو الإنترنت الذي يمكنك فيه امتلاك الأشياء بنفسك: المال والفن وحتى شهاداتك. هنا تتعلمه بأن تعيشه، وبأموال تدريبية فقط.', 'Web3 是你能自己拥有东西的互联网：钱、艺术，甚至你的证书。在这里你通过生活来学习它，只用练习资金。', 'Web3 es el internet donde puedes ser dueño de las cosas: dinero, arte, incluso tus certificados. Aquí lo aprendes viviéndolo, solo con dinero de práctica.', 'Web3 shi ne intanet inda kai da kanka za ka mallaki abubuwa: kuɗi, zane, har da takardun shaidarka. A nan za ka koye shi ta hanyar rayuwa da shi, da kuɗin gwaji kawai.', 'Web3 ni intaneti ambapo unaweza kumiliki vitu wewe mwenyewe: pesa, sanaa, hata vyeti vyako. Hapa unajifunza kwa kuishi, kwa pesa za mazoezi tu.', 'Web3 は、お金やアート、修了証まで自分で持てるインターネットです。ここでは練習用のお金だけで、暮らしながら学べます。', 'Web3는 돈, 예술, 수료증까지 직접 소유할 수 있는 인터넷이에요. 여기서는 연습용 돈으로 살아 보면서 배워요.', 'Web3, para, sanat, hatta sertifikalarına kendin sahip olabildiğin internettir. Burada onu yaşayarak, sadece alıştırma parasıyla öğrenirsin.', "Le Web3, c'est l'internet où tu possèdes les choses toi-même : argent, art, même tes certificats. Ici, tu l'apprends en le vivant, avec de l'argent d'entraînement uniquement.", 'Web3 é a internet onde você mesmo pode ser dono das coisas: dinheiro, arte, até seus certificados. Aqui você aprende vivendo, só com dinheiro de treino.', 'Web3 वह इंटरनेट है जहाँ आप खुद चीज़ों के मालिक हो सकते हैं: पैसा, कला, यहाँ तक कि आपके प्रमाणपत्र भी। यहाँ आप इसे जीकर सीखते हैं, सिर्फ़ अभ्यास वाले पैसों से।', 'Web3 ni íntánẹ́ẹ̀tì níbi tí o ti lè ní nǹkan fúnra rẹ: owó, iṣẹ́ ọnà, àti àwọn ìwé ẹ̀rí rẹ pàápàá. Níbí, o máa kọ́ ọ nípa gbígbé e, pẹ̀lú owó ìdánrawò nìkan.'],
  ['Move with the joystick at the bottom left, or W A S D on a computer. Drag the screen to look around.', 'تحرّك بعصا التحكم أسفل اليسار، أو بالمفاتيح W A S D على الحاسوب. اسحب الشاشة لتنظر حولك.', '用左下角的摇杆移动，电脑上用 W A S D。拖动屏幕环顾四周。', 'Muévete con el joystick abajo a la izquierda, o con W A S D en el ordenador. Arrastra la pantalla para mirar alrededor.', 'Matsa da sandar sarrafawa a ƙasan hagu, ko W A S D a kwamfuta. Ja allon don duba kewaye.', 'Tembea kwa kijiti cha kudhibiti chini kushoto, au W A S D kwenye kompyuta. Buruta skrini kuangalia pande zote.', '左下のジョイスティックで移動、パソコンなら W A S D。画面をドラッグして見回せます。', '왼쪽 아래 조이스틱으로 움직이고, 컴퓨터에서는 W A S D를 써요. 화면을 끌어서 둘러보세요.', 'Sol alttaki joystick ile, bilgisayarda W A S D ile hareket et. Etrafa bakmak için ekranı sürükle.', "Déplace-toi avec le joystick en bas à gauche, ou W A S D sur ordinateur. Fais glisser l'écran pour regarder autour.", 'Ande com o joystick no canto inferior esquerdo, ou W A S D no computador. Arraste a tela para olhar em volta.', 'नीचे बाईं ओर जॉयस्टिक से चलें, या कंप्यूटर पर W A S D से। चारों ओर देखने के लिए स्क्रीन खींचें।', 'Rìn pẹ̀lú joystick ní ìsàlẹ̀ apá òsì, tàbí W A S D lórí kọ̀ǹpútà. Fa ojú-ìbojú láti wo àyíká.'],
  ['Everything lives in the menu: your profile and CV, Trade, Learn, the Boutique, the map and Messages.', 'كل شيء في القائمة: ملفك وسيرتك الذاتية، التداول، تعلّم، المتجر، الخريطة والرسائل.', '所有东西都在菜单里：个人资料和简历、交易、学习、精品店、地图和消息。', 'Todo está en el menú: tu perfil y CV, Operar, Aprender, la Boutique, el mapa y los Mensajes.', 'Komai yana cikin menu: bayananka da CV, Ciniki, Koyo, Shagon tufafi, taswira da Saƙonni.', 'Kila kitu kiko kwenye menyu: wasifu na CV yako, Biashara, Jifunze, Duka la mitindo, ramani na Ujumbe.', 'メニューに全部あります：プロフィールと履歴書、トレード、学習、ブティック、マップ、メッセージ。', '모든 건 메뉴에 있어요: 프로필과 이력서, 거래, 학습, 부티크, 지도, 메시지.', 'Her şey menüde: profilin ve CV’n, Al-sat, Öğren, Butik, harita ve Mesajlar.', 'Tout est dans le menu : ton profil et ton CV, Trader, Apprendre, la Boutique, la carte et les Messages.', 'Tudo fica no menu: seu perfil e currículo, Negociar, Aprender, a Boutique, o mapa e as Mensagens.', 'सब कुछ मेन्यू में है: आपकी प्रोफ़ाइल और सीवी, ट्रेड, सीखें, बुटीक, नक्शा और संदेश।', 'Ohun gbogbo wà nínú àkójọ: profaili àti CV rẹ, Ìṣòwò, Kọ́, Ṣọ́ọ̀bù aṣọ, máàpù àti Àwọn ìfiránṣẹ́.'],
  ['At Campus, short courses teach you Web3. Every course you pass goes on your CV with a certificate, and you can mint it as an NFT on NEAR.', 'في الحرم الجامعي، تعلّمك دورات قصيرة عالم Web3. كل دورة تجتازها تُضاف إلى سيرتك مع شهادة، ويمكنك سكّها كرمز NFT على NEAR.', '在校园里，短课程教你 Web3。你通过的每门课都会带着证书写进简历，还能在 NEAR 上铸造成 NFT。', 'En el Campus, cursos cortos te enseñan Web3. Cada curso que apruebas va a tu CV con un certificado, y puedes acuñarlo como NFT en NEAR.', 'A Campus, gajerun darussa za su koya maka Web3. Kowane darasi da ka ci yana shiga CV ɗinka da takardar shaida, kuma za ka iya buga shi a matsayin NFT a NEAR.', 'Kwenye Campus, kozi fupi zinakufundisha Web3. Kila kozi unayofaulu inaingia kwenye CV yako na cheti, na unaweza kuitengeneza kama NFT kwenye NEAR.', 'キャンパスでは短い講座で Web3 を学べます。合格した講座は修了証つきで履歴書に載り、NEAR で NFT として発行もできます。', '캠퍼스에서는 짧은 강좌로 Web3를 배워요. 통과한 강좌는 수료증과 함께 이력서에 올라가고, NEAR에서 NFT로 발행할 수도 있어요.', 'Kampüste kısa kurslar sana Web3’ü öğretir. Geçtiğin her kurs sertifikasıyla CV’ne eklenir ve onu NEAR’da NFT olarak basabilirsin.', "Au Campus, de courts cours t'apprennent le Web3. Chaque cours réussi va sur ton CV avec un certificat, et tu peux le frapper en NFT sur NEAR.", 'No Campus, cursos curtos ensinam Web3. Cada curso que você passa vai para o seu currículo com um certificado, e você pode cunhá-lo como NFT na NEAR.', 'कैंपस में छोटे कोर्स आपको Web3 सिखाते हैं। हर पास किया कोर्स प्रमाणपत्र के साथ आपके सीवी में जाता है, और आप उसे NEAR पर NFT के रूप में मिंट कर सकते हैं।', 'Ní Campus, àwọn ẹ̀kọ́ kúkúrú máa kọ́ ọ ní Web3. Gbogbo ẹ̀kọ́ tí o bá yege máa wọ inú CV rẹ pẹ̀lú ìwé ẹ̀rí, o sì lè ṣe é ní NFT lórí NEAR.'],
  ['Take a job in Learn and do its task once a day to earn in-game money. Spend it on clothes, a car or a bigger home.', 'اختر وظيفة في تعلّم وأنجز مهمتها مرة يوميًا لتكسب مالًا داخل اللعبة. أنفقه على الملابس أو سيارة أو منزل أكبر.', '在学习里找份工作，每天完成一次任务来赚游戏币。用它买衣服、车或更大的房子。', 'Consigue un trabajo en Aprender y haz su tarea una vez al día para ganar dinero del juego. Gástalo en ropa, un coche o una casa más grande.', 'Ɗauki aiki a Koyo ka yi aikinsa sau ɗaya a rana don samun kuɗin wasa. Kashe su a tufafi, mota ko gida mafi girma.', 'Chukua kazi kwenye Jifunze na ufanye kazi yake mara moja kwa siku kupata pesa za mchezo. Zitumie kwa nguo, gari au nyumba kubwa zaidi.', '学習で仕事に就き、1日1回タスクをこなしてゲーム内のお金を稼ぎましょう。服や車、もっと大きな家に使えます。', '학습에서 일자리를 얻고 하루에 한 번 업무를 하면 게임 머니를 벌어요. 옷, 자동차, 더 큰 집에 쓸 수 있어요.', 'Öğren’de bir iş al ve oyun içi para kazanmak için görevini günde bir kez yap. Onu kıyafete, arabaya ya da daha büyük bir eve harca.', "Prends un emploi dans Apprendre et fais sa tâche une fois par jour pour gagner de l'argent du jeu. Dépense-le en vêtements, en voiture ou en plus grande maison.", 'Arrume um emprego em Aprender e faça a tarefa uma vez por dia para ganhar dinheiro do jogo. Gaste com roupas, um carro ou uma casa maior.', 'सीखें में नौकरी लें और गेम का पैसा कमाने के लिए रोज़ एक बार उसका काम करें। उसे कपड़ों, कार या बड़े घर पर ख़र्च करें।', 'Gba iṣẹ́ nínú Kọ́, kí o sì ṣe iṣẹ́ rẹ̀ lẹ́ẹ̀kan lójúmọ́ láti rí owó eré. Ná a sórí aṣọ, mọ́tò tàbí ilé tó tóbi.'],
  ['Practise Spot, Perps, Convert and P2P on the trading floor. Prices move like the real market, but nothing real is at stake.', 'تدرّب على التداول الفوري والعقود الدائمة والتحويل وP2P في قاعة التداول. الأسعار تتحرك مثل السوق الحقيقي، لكنها أموال تدريبية.', '在交易大厅练习现货、永续、兑换和 P2P。价格像真实市场一样波动，但用的是练习资金。', 'Practica Spot, Perpetuos, Convertir y P2P en el parqué. Los precios se mueven como en el mercado real, pero es dinero de práctica.', 'Yi gwajin Nan take, Kwangiloli, Canja da P2P a zauren ciniki. Farashi na motsi kamar kasuwa ta gaske, amma kuɗin gwaji ne.', 'Fanya mazoezi ya Papo hapo, Mikataba ya kudumu, Badilisha na P2P kwenye ukumbi wa biashara. Bei zinasonga kama soko halisi, lakini ni pesa za mazoezi.', 'トレーディングフロアで現物、無期限先物、両替、P2P を練習しましょう。値動きは本物の市場のようですが、お金は練習用です。', '트레이딩 플로어에서 현물, 무기한 선물, 전환, P2P를 연습해요. 가격은 실제 시장처럼 움직이지만 연습용 돈이에요.', 'İşlem salonunda Spot, Vadeli, Dönüştür ve P2P alıştırması yap. Fiyatlar gerçek piyasa gibi hareket eder ama para alıştırma parasıdır.', "Entraîne-toi au Spot, aux Perpétuels, à Convertir et au P2P sur le parquet. Les prix bougent comme le vrai marché, mais c'est de l'argent d'entraînement.", 'Pratique Spot, Perpétuos, Converter e P2P no pregão. Os preços se movem como no mercado real, mas é dinheiro de treino.', 'ट्रेडिंग फ़्लोर पर स्पॉट, पर्प्स, कन्वर्ट और P2P का अभ्यास करें। कीमतें असली बाज़ार की तरह चलती हैं, पर पैसा अभ्यास का है।', 'Ṣe ìdánrawò Lẹ́sẹ̀kẹsẹ̀, Àdéhùn àìnípẹ̀kun, Pàṣípààrọ̀ àti P2P ní gbọ̀ngàn ìṣòwò. Iye owó ń yí bí ọjà gidi, ṣùgbọ́n owó ìdánrawò ni.'],
  ['One rule above all: never share your seed phrase. Not with me, not with anyone.', 'قاعدة واحدة قبل كل شيء: لا تشارك عبارة الاسترداد أبدًا. لا معي ولا مع أي أحد.', '最重要的一条：永远不要分享你的助记词。不给我，也不给任何人。', 'Una regla por encima de todo: nunca compartas tu frase semilla. Ni conmigo, ni con nadie.', 'Doka ɗaya fiye da komai: kada ka taɓa raba kalmomin sirrin walat ɗinka. Ba da ni ba, ba da kowa ba.', 'Sheria moja juu ya zote: usishiriki kamwe maneno yako ya siri ya pochi. Si kwangu, si kwa mtu yeyote.', '何よりも大事なルール：シードフレーズは絶対に誰にも教えないで。私にも、誰にも。', '가장 중요한 규칙: 시드 문구는 절대 공유하지 마세요. 저에게도, 누구에게도요.', 'Her şeyden önemli bir kural: kurtarma ifadeni asla paylaşma. Ne benimle, ne de başkasıyla.', 'Une règle avant tout : ne partage jamais ta phrase secrète. Ni avec moi, ni avec personne.', 'Uma regra acima de tudo: nunca compartilhe sua frase-semente. Nem comigo, nem com ninguém.', 'सबसे बड़ा नियम: अपना सीड फ़्रेज़ कभी साझा न करें। न मुझसे, न किसी और से।', 'Òfin kan ju gbogbo rẹ̀ lọ: má ṣe pín gbólóhùn àṣírí àpamọ́wọ́ rẹ láé. Kì í ṣe pẹ̀lú mi, kì í ṣe pẹ̀lú ẹnikẹ́ni.'],
  ['That’s the tour. Come and find me at Campus, north of the plaza, and I’ll place you as a Normie or a Homie.', 'هذه هي الجولة. تعال وابحث عني في الحرم الجامعي شمال الساحة، وسأحدد إن كنت مبتدئًا (Normie) أو خبيرًا (Homie).', '导览结束。到广场北边的校园来找我，我会判断你是新手（Normie）还是老手（Homie）。', 'Ese es el recorrido. Ven a buscarme al Campus, al norte de la plaza, y te ubicaré como Normie o Homie.', 'Wannan shi ne rangadin. Zo ka same ni a Campus, arewacin dandali, zan sanya ka a matsayin Normie ko Homie.', 'Hiyo ndiyo ziara. Njoo unitafute Campus, kaskazini mwa uwanja, nami nitakuweka kama Normie au Homie.', 'ツアーはここまで。広場の北にあるキャンパスで会いましょう。ノーミーかホーミーか判定しますね。', '투어는 여기까지예요. 광장 북쪽 캠퍼스로 저를 찾아오세요. 노미인지 호미인지 정해 드릴게요.', 'Tur bu kadar. Meydanın kuzeyindeki kampüste beni bul, seni Normie ya da Homie olarak yerleştireyim.', "C'est tout pour la visite. Viens me retrouver au Campus, au nord de la place, et je te classerai Normie ou Homie.", 'Esse foi o tour. Venha me encontrar no Campus, ao norte da praça, e eu te classifico como Normie ou Homie.', 'टूर बस इतना ही। प्लाज़ा के उत्तर में कैंपस में मुझसे मिलिए, मैं बताऊँगी कि आप Normie हैं या Homie।', 'Ìrìn àjò náà nìyẹn. Wá rí mi ní Campus, ní àríwá gbàgede, màá sì pín ọ sí Normie tàbí Homie.'],
  ['Hi, I’m Zahra, your guide here at Campus. I help everyone find their feet in Web3. Want a quick tour, or shall we start your next lesson?', 'مرحبًا، أنا زهراء، مرشدتك هنا في الحرم الجامعي. أساعد الجميع على بدء طريقهم في Web3. هل تريد جولة سريعة، أم نبدأ درسك التالي؟', '你好，我是扎赫拉，校园里的向导。我帮大家在 Web3 里站稳脚跟。要快速逛逛，还是开始下一课？', 'Hola, soy Zahra, tu guía aquí en el Campus. Ayudo a todos a dar sus primeros pasos en Web3. ¿Quieres un recorrido rápido o empezamos tu próxima lección?', 'Sannu, ni ce Zahra, jagorarka a Campus. Ina taimaka wa kowa ya fara a Web3. Kana son ɗan rangadi, ko mu fara darasinka na gaba?', 'Habari, mimi ni Zahra, kiongozi wako hapa Campus. Ninamsaidia kila mtu kuanza vizuri katika Web3. Unataka ziara fupi, au tuanze somo lako lijalo?', 'こんにちは、キャンパス案内のザフラです。みんなが Web3 の第一歩を踏み出せるようお手伝いしています。軽く案内しましょうか、それとも次のレッスンを始めますか？', '안녕하세요, 캠퍼스 가이드 자흐라예요. 모두가 Web3에 첫발을 내딛도록 돕고 있어요. 짧게 둘러볼까요, 아니면 다음 수업을 시작할까요?', 'Merhaba, ben Zahra, kampüsteki rehberin. Herkesin Web3’te ilk adımlarını atmasına yardım ediyorum. Hızlı bir tur mu istersin, yoksa sıradaki dersine mi başlayalım?', "Salut, je suis Zahra, ta guide ici au Campus. J'aide chacun à faire ses premiers pas dans le Web3. Tu veux une petite visite, ou on commence ta prochaine leçon ?", 'Oi, eu sou a Zahra, sua guia aqui no Campus. Ajudo todo mundo a dar os primeiros passos na Web3. Quer um tour rápido ou começamos sua próxima lição?', 'नमस्ते, मैं ज़हरा हूँ, कैंपस में आपकी गाइड। मैं सबको Web3 में क़दम जमाने में मदद करती हूँ। छोटा सा टूर चाहिए, या आपका अगला पाठ शुरू करें?', 'Báwo, èmi ni Zahra, atọ́nà rẹ níbí ní Campus. Mo ń ran gbogbo ènìyàn lọ́wọ́ láti bẹ̀rẹ̀ nínú Web3. Ṣé o fẹ́ ìrìn àjò kúkúrú, àbí ká bẹ̀rẹ̀ ẹ̀kọ́ rẹ tó kàn?'],
  // Skill Passport (Career > Passport)
  ["Passport", "الجواز", "护照", "Pasaporte", "Fasfo", "Pasipoti", "パスポート", "여권", "Pasaport", "Passeport", "Passaporte", "पासपोर्ट", "Ìwé ìrìnnà"],
  ["Skill Passport", "جواز المهارات", "技能护照", "Pasaporte de habilidades", "Fasfon ƙwarewa", "Pasipoti ya ujuzi", "スキルパスポート", "스킬 여권", "Beceri Pasaportu", "Passeport de compétences", "Passaporte de habilidades", "कौशल पासपोर्ट", "Ìwé ìrìnnà ọgbọ́n"],
  ["Every course you pass is stamped here, read from your save on this device. No wallet, no chain, nothing to sign.", "كل دورة تجتازها تُختم هنا، وتُقرأ من حفظك على هذا الجهاز. لا محفظة، لا سلسلة، لا شيء للتوقيع.", "你通过的每门课程都会在这里盖章，数据来自本设备上的存档。无需钱包，无需区块链，无需签名。", "Cada curso que apruebas se sella aquí, leído de tu partida en este dispositivo. Sin billetera, sin cadena, nada que firmar.", "Duk kwas da ka ci ana buga masa hatimi a nan, daga ajiyarka a wannan na’ura. Babu walat, babu sarka, babu abin sa hannu.", "Kila kozi unayofaulu inagongwa muhuri hapa, kutoka kwenye hifadhi yako kwenye kifaa hiki. Hakuna pochi, hakuna mnyororo, hakuna cha kusaini.", "合格したコースはすべてここにスタンプされます。この端末のセーブから読み取ります。ウォレット不要、チェーン不要、署名も不要です。", "통과한 모든 강좌가 여기에 도장으로 찍힙니다. 이 기기의 저장 데이터에서 읽어 옵니다. 지갑도, 체인도, 서명도 필요 없습니다.", "Geçtiğin her kurs burada damgalanır, bu cihazdaki kaydından okunur. Cüzdan yok, zincir yok, imzalanacak bir şey yok.", "Chaque cours réussi est tamponné ici, lu depuis ta sauvegarde sur cet appareil. Pas de portefeuille, pas de chaîne, rien à signer.", "Cada curso que você passa é carimbado aqui, lido do seu save neste aparelho. Sem carteira, sem blockchain, nada para assinar.", "आप जो भी कोर्स पास करते हैं, उसकी मुहर यहाँ लगती है, इस डिवाइस पर आपकी सेव से पढ़ी जाती है। न वॉलेट, न चेन, कुछ भी साइन नहीं करना।", "Gbogbo ẹ̀kọ́ tí o bá yege ni a ó tẹ̀ èdìdì rẹ̀ síbí, láti inú ìpamọ́ rẹ lórí ẹ̀rọ yìí. Kò sí àpamọ́wọ́, kò sí ẹ̀wọ̀n, kò sí ohun tí a ó fọwọ́ sí."],
  ["No stamps yet. Pass a course on Campus to earn your first.", "لا أختام بعد. اجتز دورة في الحرم الجامعي لتحصل على أول ختم.", "还没有印章。在校园通过一门课程，获得你的第一个印章。", "Aún no hay sellos. Aprueba un curso en el Campus para ganar el primero.", "Babu hatimi tukuna. Ka ci kwas a Campus don samun na farko.", "Bado hakuna mihuri. Faulu kozi Campus upate muhuri wako wa kwanza.", "まだスタンプはありません。キャンパスでコースに合格して最初のスタンプを手に入れましょう。", "아직 도장이 없습니다. 캠퍼스에서 강좌를 통과해 첫 도장을 받으세요.", "Henüz damga yok. İlk damganı almak için Kampüs’te bir kursu geç.", "Pas encore de tampon. Réussis un cours au Campus pour obtenir le premier.", "Ainda não há carimbos. Passe em um curso no Campus para ganhar o primeiro.", "अभी कोई मुहर नहीं। पहली मुहर पाने के लिए कैंपस में एक कोर्स पास करें।", "Kò sí èdìdì kankan síbẹ̀. Yege ẹ̀kọ́ kan ní Campus láti gba àkọ́kọ́."],
  ["Certificate", "الشهادة", "证书", "Certificado", "Takardar shaida", "Cheti", "修了証", "수료증", "Sertifika", "Certificat", "Certificado", "प्रमाणपत्र", "Ìwé-ẹ̀rí"],
  ["Other courses", "دورات أخرى", "其他课程", "Otros cursos", "Sauran kwasa-kwasai", "Kozi nyingine", "その他のコース", "기타 강좌", "Diğer kurslar", "Autres cours", "Outros cursos", "अन्य कोर्स", "Àwọn ẹ̀kọ́ mìíràn"],
  ["Live SOL price", "سعر SOL المباشر", "SOL 实时价格", "Precio de SOL en vivo", "Farashin SOL kai tsaye", "Bei ya SOL moja kwa moja", "SOL のライブ価格", "SOL 실시간 가격", "Canlı SOL fiyatı", "Prix du SOL en direct", "Preço do SOL ao vivo", "SOL का लाइव भाव", "Iye SOL lọ́wọ́lọ́wọ́"],
  ["Price is busy, try again in a moment.", "السعر غير متاح الآن، حاول بعد قليل.", "价格暂时繁忙，请稍后再试。", "El precio está ocupado, inténtalo en un momento.", "Farashi yana aiki, sake gwadawa nan ba da jimawa ba.", "Bei ina shughuli, jaribu tena baada ya muda.", "価格を取得できません。少ししてからもう一度お試しください。", "가격을 불러오는 중입니다. 잠시 후 다시 시도하세요.", "Fiyat şu an meşgul, birazdan tekrar dene.", "Le prix est indisponible, réessaie dans un instant.", "O preço está ocupado, tente de novo em instantes.", "भाव अभी व्यस्त है, थोड़ी देर में फिर कोशिश करें।", "Iye náà kò wà báyìí, gbìyànjú lẹ́ẹ̀kan sí i láìpẹ́."],
  ["Stamped", "مختوم", "已盖章", "Sellado", "An buga hatimi", "Imegongwa muhuri", "スタンプ済み", "도장 완료", "Damgalandı", "Tamponné", "Carimbado", "मुहर लगी", "Ti tẹ̀ èdìdì"],
  ["Not stamped yet", "لم يُختم بعد", "尚未盖章", "Aún sin sellar", "Ba a buga hatimi ba tukuna", "Bado haijagongwa muhuri", "まだスタンプなし", "아직 도장 없음", "Henüz damgalanmadı", "Pas encore tamponné", "Ainda sem carimbo", "अभी मुहर नहीं लगी", "Kò tíì tẹ̀ èdìdì"],
  ["Learn it", "تعلّمه", "去学习", "Apréndelo", "Koye shi", "Jifunze", "学ぶ", "배우기", "Öğren", "Apprendre", "Aprender", "सीखें", "Kọ́ ọ"],
  ["Practice tokens on the Solana desk", "رموز تدريبية في مكتب Solana", "Solana 交易台上的练习代币", "Tokens de práctica en el mostrador de Solana", "Tokens na gwaji a teburin Solana", "Tokeni za mazoezi kwenye dawati la Solana", "Solana デスクの練習トークン", "Solana 데스크의 연습 토큰", "Solana masasındaki alıştırma tokenları", "Jetons d’entraînement au comptoir Solana", "Tokens de treino na mesa Solana", "Solana डेस्क पर अभ्यास टोकन", "Àwọn token ìdánrawò lórí tábìlì Solana"],
  ["Open the Rug Radar", "افتح رادار الاحتيال", "打开 Rug Radar", "Abrir el Rug Radar", "Buɗe Rug Radar", "Fungua Rug Radar", "Rug Radar を開く", "Rug Radar 열기", "Rug Radar’ı aç", "Ouvrir le Rug Radar", "Abrir o Rug Radar", "Rug Radar खोलें", "Ṣí Rug Radar"],
  ["Walk to Campus to study in person", "امشِ إلى الحرم الجامعي للدراسة حضوريًا", "步行去校园当面学习", "Camina al Campus para estudiar en persona", "Tafi Campus don karatu da kanka", "Tembea hadi Campus usome ana kwa ana", "キャンパスへ歩いて直接学ぶ", "캠퍼스로 걸어가 직접 배우기", "Yüz yüze çalışmak için Kampüs’e yürü", "Marcher jusqu’au Campus pour étudier sur place", "Caminhe até o Campus para estudar pessoalmente", "व्यक्तिगत रूप से पढ़ने के लिए कैंपस चलें", "Rìn lọ sí Campus láti kẹ́kọ̀ọ́ ní ojúkojú"],
  // NEAR hidden (NEAR_ENABLED off): login and mint copy without a NEAR option
  ["Google, X and email need the Privy app set up on this build.", "تحتاج Google وX والبريد إلى إعداد تطبيق Privy في هذه النسخة.", "此版本需要先配置 Privy 应用才能使用 Google、X 和邮箱。", "Google, X y el correo necesitan la app de Privy configurada en esta versión.", "Google, X da imel suna buƙatar saitin manhajar Privy a wannan gini.", "Google, X na barua pepe zinahitaji programu ya Privy iwekwe kwenye toleo hili.", "このビルドでは、Google、X、メールに Privy アプリの設定が必要です。", "이 빌드에서는 Google, X, 이메일을 쓰려면 Privy 앱이 설정되어 있어야 합니다.", "Bu derlemede Google, X ve e-posta için Privy uygulamasının kurulu olması gerekir.", "Google, X et l’e-mail ont besoin de l’app Privy configurée sur cette version.", "Google, X e o e-mail precisam do app Privy configurado nesta versão.", "इस बिल्ड में Google, X और ईमेल के लिए Privy ऐप सेट होना चाहिए।", "Google, X àti ímeèlì nílò kí a ṣètò ètò Privy lórí ẹ̀dà yìí."],
  ["Could not load Google / X / email options. Try again in a moment.", "تعذر تحميل خيارات Google أو X أو البريد. حاول بعد قليل.", "无法加载 Google / X / 邮箱选项。请稍后再试。", "No se pudieron cargar las opciones de Google / X / correo. Inténtalo en un momento.", "An kasa loda zaɓuɓɓukan Google / X / imel. Sake gwadawa nan ba da jimawa ba.", "Imeshindwa kupakia chaguo za Google / X / barua pepe. Jaribu tena baada ya muda.", "Google / X / メールの選択肢を読み込めませんでした。少ししてからもう一度お試しください。", "Google / X / 이메일 옵션을 불러오지 못했습니다. 잠시 후 다시 시도하세요.", "Google / X / e-posta seçenekleri yüklenemedi. Birazdan tekrar dene.", "Impossible de charger les options Google / X / e-mail. Réessaie dans un instant.", "Não foi possível carregar as opções de Google / X / e-mail. Tente de novo em instantes.", "Google / X / ईमेल विकल्प लोड नहीं हो सके। थोड़ी देर में फिर कोशिश करें।", "Kò ṣe é kó àwọn àṣàyàn Google / X / ímeèlì. Gbìyànjú lẹ́ẹ̀kan sí i láìpẹ́."],
  ["Google, X and email are off in the Privy dashboard.", "Google وX والبريد مغلقة في لوحة Privy.", "Privy 控制台中已关闭 Google、X 和邮箱。", "Google, X y el correo están desactivados en el panel de Privy.", "An kashe Google, X da imel a allon Privy.", "Google, X na barua pepe zimezimwa kwenye dashibodi ya Privy.", "Privy のダッシュボードで Google、X、メールがオフになっています。", "Privy 대시보드에서 Google, X, 이메일이 꺼져 있습니다.", "Privy panosunda Google, X ve e-posta kapalı.", "Google, X et l’e-mail sont désactivés dans le tableau de bord Privy.", "Google, X e o e-mail estão desligados no painel da Privy.", "Privy डैशबोर्ड में Google, X और ईमेल बंद हैं।", "Google, X àti ímeèlì wà ní pípa nínú dashboard Privy."],
  ["Sign-in options are not available on this build. Try again later.", "خيارات تسجيل الدخول غير متاحة في هذه النسخة. حاول لاحقاً.", "此版本暂无登录选项。请稍后再试。", "Las opciones de inicio de sesión no están disponibles en esta versión. Inténtalo más tarde.", "Babu zaɓuɓɓukan shiga a wannan gini. Sake gwadawa daga baya.", "Chaguo za kuingia hazipatikani kwenye toleo hili. Jaribu tena baadaye.", "このビルドではサインインの選択肢がありません。あとでもう一度お試しください。", "이 빌드에서는 로그인 옵션을 쓸 수 없습니다. 나중에 다시 시도하세요.", "Bu derlemede giriş seçenekleri yok. Daha sonra tekrar dene.", "Les options de connexion ne sont pas disponibles sur cette version. Réessaie plus tard.", "As opções de entrada não estão disponíveis nesta versão. Tente de novo mais tarde.", "इस बिल्ड में साइन-इन विकल्प उपलब्ध नहीं हैं। बाद में फिर कोशिश करें।", "Àwọn àṣàyàn wíwọlé kò sí lórí ẹ̀dà yìí. Gbìyànjú lẹ́ẹ̀kan sí i lẹ́yìn náà."],
  ["If Google, X or email fails here, try again.", "إذا تعذر Google أو X أو البريد هنا، حاول مرة أخرى.", "如果此处的 Google、X 或邮箱无法使用，请再试一次。", "Si Google, X o el correo fallan aquí, inténtalo de nuevo.", "Idan Google, X ko imel sun kasa a nan, sake gwadawa.", "Ikiwa Google, X au barua pepe zimeshindwa hapa, jaribu tena.", "ここで Google、X、メールが使えない場合は、もう一度お試しください。", "여기에서 Google, X 또는 이메일이 실패하면 다시 시도하세요.", "Google, X veya e-posta burada çalışmazsa tekrar dene.", "Si Google, X ou l’e-mail échoue ici, réessaie.", "Se Google, X ou o e-mail falhar aqui, tente de novo.", "अगर यहाँ Google, X या ईमेल काम न करे, तो फिर कोशिश करें।", "Tí Google, X tàbí ímeèlì bá kùnà níbí, gbìyànjú lẹ́ẹ̀kan sí i."],
  ["You pay the network fee yourself, usually a few cents in ETH on Base. Your name, @username, course and issue time become public on-chain. One certificate per course on each chain.", "تدفع رسوم الشبكة بنفسك، عادة بضعة سنتات من ETH على Base. اسمك واسم المستخدم والدورة ووقت الإصدار تصبح علنية على السلسلة. شهادة واحدة لكل دورة على كل سلسلة.", "网络费用需自行支付，在 Base 上通常只需几分钱的 ETH。你的姓名、用户名、课程和颁发时间会公开上链。每条链上每门课程仅一张证书。", "Tú pagas la tarifa de red, normalmente unos céntimos de ETH en Base. Tu nombre, @usuario, curso y fecha de emisión quedan públicos en la cadena. Un certificado por curso en cada cadena.", "Kai kake biyan kuɗin hanyar sadarwa, yawanci sen knti kaɗan na ETH a Base. Sunanka, @sunan mai amfani, kwas da lokacin bayarwa za su zama na jama’a a kan sarka. Takardar shaida ɗaya kowace kwas a kowace sarka.", "Unalipa ada ya mtandao mwenyewe, kwa kawaida senti chache za ETH kwenye Base. Jina lako, @username, kozi na muda wa kutolewa vinaonekana hadharani kwenye mnyororo. Cheti kimoja kwa kila kozi kwenye kila mnyororo.", "ネットワーク手数料はご自身でお支払いします。Base 上の ETH で通常は数セントです。氏名、@ユーザー名、コース、発行時刻はチェーン上で公開されます。各チェーンでコースごとに証明書は1つです。", "네트워크 수수료는 직접 내며, 보통 Base에서 ETH 몇 센트입니다. 이름, @사용자명, 강좌, 발급 시각은 체인에 공개됩니다. 체인마다 강좌당 수료증은 하나입니다.", "Ağ ücretini sen ödersin, Base’de genellikle birkaç sent ETH. Adın, @kullanıcı adın, kurs ve veriliş zamanı zincirde herkese açık olur. Her zincirde kurs başına bir sertifika.", "Tu paies toi-même les frais de réseau, en général quelques centimes d’ETH sur Base. Ton nom, @identifiant, cours et date d’émission deviennent publics on-chain. Un certificat par cours sur chaque chaîne.", "Você mesmo paga a taxa da rede, em geral alguns centavos de ETH na Base. Seu nome, @usuário, curso e horário de emissão ficam públicos na cadeia. Um certificado por curso em cada cadeia.", "नेटवर्क शुल्क आप स्वयं देते हैं, Base पर आमतौर पर कुछ सेंट ETH। आपका नाम, @यूज़रनेम, कोर्स और जारी समय चेन पर सार्वजनिक हो जाते हैं। हर चेन पर प्रत्येक कोर्स के लिए एक प्रमाणपत्र।", "Ìwọ fúnra rẹ ni o san owó nẹ́tíwọ́ọ̀kì, nígbà gbogbo ìwọ́n díẹ̀ ti ETH lórí Base. Orúkọ rẹ, @orúkọ-aṣamúlo, ẹ̀kọ́ àti àkókò ìtìlẹ́yìn di ti gbogbo ènìyàn lórí ẹ̀wọ̀n. Ìwé-ẹ̀rí kan fún ẹ̀kọ́ kọ̀ọ̀kan lórí ẹ̀wọ̀n kọ̀ọ̀kan."],
]
const TABLE = new Map<string, Record<string, string>>()
for (const [en, ...tr] of ROWS) { const m: Record<string, string> = {}; ORDER.forEach((l, i) => { if (tr[i]) m[l] = tr[i]! }); if (HE[en!]) m.he = HE[en!]!; TABLE.set(en!, m) }
// Hebrew lines with no row in the table above (Zahra's current tour) still show in Hebrew.
for (const [en, he] of Object.entries(HE)) if (!TABLE.has(en)) TABLE.set(en, { he })
for (const [en, ig, fuv, sw] of regional) TABLE.set(en, { ig, fuv, sw, ...TABLE.get(en) })
for (const [en, translated] of Object.entries(STARTER_STRINGS)) TABLE.set(en, { ...TABLE.get(en), ...translated })
// Extend the same lookup used for UI, speech fallback and reversible language changes.
// Preserve existing core translations when an older source is also in the regional pack.
for (const [en, ig, fuv, sw] of interfaceRows) {
  const row = TABLE.get(en) ?? {}
  row.ig ??= ig
  row.fuv ??= fuv
  if (sw) row.sw ??= sw
  TABLE.set(en, row)
}
// Extra strings other modules add (birthdays, holidays…) register here.
for (const [en, translated] of Object.entries(entryTranslations)) TABLE.set(en, { ...TABLE.get(en), ...translated })
for (const [en, ha] of Object.entries(HAUSA_UI)) TABLE.set(en, { ...TABLE.get(en), ha })

export function addStrings(rows: string[][]): void {
  if (current !== 'en-GB') restoreSource()
  values = null
  for (const [en, ...tr] of rows) {
    const m = TABLE.get(en!) ?? {}
    ORDER.forEach((l, i) => { if (tr[i]) m[l] = tr[i]! })
    if (HE[en!]) m.he = HE[en!]!
    TABLE.set(en!, m)
  }
  if (current !== 'en-GB') walk(document.body)
}

// English (US): the game is written with UK spelling.
const US: Array<[RegExp, string]> = [
  [/\bPractise\b/g, 'Practice'], [/\bpractise\b/g, 'practice'], [/\bcentre\b/g, 'center'], [/\bCentre\b/g, 'Center'], [/\bcolour/g, 'color'], [/\bColour/g, 'Color'],
  [/\bfavourite/g, 'favorite'], [/\bjewellery\b/g, 'jewelry'], [/\bJewellery\b/g, 'Jewelry'], [/\bprogramme\b/g, 'program'], [/\bProgramme\b/g, 'Program'],
  [/\blicence\b/g, 'license'], [/\borganis/g, 'organiz'], [/\brecognis/g, 'recogniz'], [/\bbehaviour/g, 'behavior'], [/\btravell/g, 'travel'],
]

const KEY = 'gd.lang'
const read = (): LangId | null => { try { const v = localStorage.getItem(KEY); return LANGS.some((l) => l.id === v) ? (v as LangId) : null } catch { return null } }
function guess(): LangId {
  const nav = (typeof navigator !== 'undefined' ? navigator.language : 'en-GB') || 'en-GB'
  if (/^en-US/i.test(nav)) return 'en-US'
  if (/^(he|iw)\b/i.test(nav)) return 'he'
  const hit = LANGS.find((l) => !l.partial && !l.id.startsWith('en') && nav.toLowerCase().split('-')[0] === l.id)
  return hit?.id ?? 'en-GB'
}
let current: LangId = read() ?? guess()
export const lang = (): LangId => current
export const speechLang = (): string => LANGS.find((l) => l.id === current)?.speech ?? 'en-GB'
export const isEnglish = (): boolean => current.startsWith('en')

/** Every translation in one language, keyed by the English string (for recording voice clips). */
export function tableFor(l: string): Record<string, string> { const out: Record<string, string> = {}; for (const [en, m] of TABLE) if (m[l]) out[en] = m[l]!; return out }
/** The English source of a line shown in the current language (undefined when it is not a known translation). */
export function sourceOf(text: string): string | undefined { const t0 = text.trim(); for (const [en, m] of TABLE) if (m[current] === t0) return en; return undefined }
/** True when `text` is an English UI string that has a translation in the current language (not shown yet). */
export const untranslated = (text: string): boolean => !current.startsWith('en') && (TABLE.get(text.trim())?.[current] ?? text.trim()) !== text.trim()
let values: { lang: string; set: Set<string> } | null = null
/** True when `text` is one of the current language's translations. */
export function isTranslation(text: string): boolean {
  if (!values || values.lang !== current) { values = { lang: current, set: new Set([...TABLE.values()].map((m) => m[current]).filter((v): v is string => !!v)) } }
  return values.set.has(text.trim())
}
/** The chosen language's text for an English UI string (unchanged when there is none). */
export function t(en: string): string {
  if (current === 'en-GB') return en
  if (current === 'en-US') { let s = en; for (const [re, to] of US) s = s.replace(re, to); return s }
  return TABLE.get(en)?.[current] ?? dynamicLabel(en)
}
// Only interpolate the known UI formats below. Never translate a course name, player
// name or arbitrary numeric text. The printable CV remains outside the walker.
function dynamicLabel(en: string): string {
  if (current !== 'sw' && current !== 'ig' && current !== 'fuv') return en
  if (en.startsWith('Your CV ')) {
    const earned = /^Your CV (?:on this device )?now includes “([^“”\n]{1,160})”\.(?: No wallet needed\.)?$/.exec(en)
    if (earned) {
      const template = en.replace(/“[^“”]+”/, '“{course}”')
      return TABLE.get(template)?.[current]?.replace('{course}', () => earned[1]!) ?? en
    }
  }
  if (en.startsWith('Welcome tour · ')) {
    const step = /^Welcome tour · (\d{1,3}) of (\d{1,3})$/.exec(en)
    if (step) return t('Welcome tour · {step} of {total}').replace('{step}', step[1]!).replace('{total}', step[2]!)
  }
  if (en.startsWith('ZAHRA  ·  CITY TOUR   ')) {
    const step = /^ZAHRA  ·  CITY TOUR   (\d{1,3}) \/ (\d{1,3})$/.exec(en)
    if (step) return t('ZAHRA  ·  CITY TOUR   {step} / {total}').replace('{step}', step[1]!).replace('{total}', step[2]!)
  }
  if (en.startsWith('✓ Nice · ') || /^\d/.test(en)) {
    const solved = /^(?:✓ Nice · )?(\d{1,3}) \/ (\d{1,3}) (?:decisions )?solved$/.exec(en)
    if (solved) {
      const template = en.replace(/\d+ \/ \d+/, '{solved} / {count}')
      return TABLE.get(template)?.[current]?.replace('{solved}', solved[1]!).replace('{count}', solved[2]!) ?? en
    }
  }
  return en
}

function translate(text: string): string {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(text)
  if (!m || !m[2]) return text
  const out = t(m[2])
  return out === m[2] ? text : `${m[1]}${out}${m[3]}`
}

// Player content and the printable CV stay as written.
const SKIP = 'script, style, select, canvas, svg, [data-no-i18n], .cv-paper, .chat-log, .dm-lines, .dm-thread, .nameplate strong, .npc-card b'
const seen = new WeakMap<Node, { en: string; shown: string }>()
function textNode(n: Text): void {
  const p = n.parentElement
  if (!p || p.tagName === 'TEXTAREA' || p.closest(SKIP)) return
  const rec = seen.get(n)
  if (rec && n.data === rec.shown) return
  const en = n.data
  const shown = translate(en)
  seen.set(n, { en, shown })
  if (shown !== en) n.data = shown
}
const ATTRS = ['placeholder', 'aria-label', 'title'] as const
function element(el: Element): void {
  if (el.closest(SKIP)) return
  for (const a of ATTRS) {
    // Only translate public UI metadata, never field values. Theme, music and
    // other controls change labels after mount: don't resurrect an old action.
    const v = el.getAttribute(a)
    const key = `data-i18n-${a}`
    const old = el.getAttribute(key)
    if (old !== null && translate(old) === v) continue
    if (old !== null) el.removeAttribute(key)
    if (!v) continue
    const shown = translate(v)
    if (shown === v) continue
    el.setAttribute(key, v)
    el.setAttribute(a, shown)
  }
}
function walk(root: Node): void {
  if (root.nodeType === Node.TEXT_NODE) { textNode(root as Text); return }
  if (root.nodeType !== Node.ELEMENT_NODE) return
  const el = root as Element
  if (el.closest(SKIP)) return
  element(el)
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    if (n.nodeType === Node.TEXT_NODE) textNode(n as Text)
    else element(n as Element)
  }
}
/** Restore only if the app has not replaced the source in the meantime. */
function restoreSource(): void {
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let n = tw.nextNode(); n; n = tw.nextNode()) { const rec = seen.get(n); if (rec && n.nodeValue === rec.shown) { (n as Text).data = rec.en; seen.delete(n) } }
  document.querySelectorAll('[data-i18n-placeholder], [data-i18n-aria-label], [data-i18n-title]').forEach((el) => {
    for (const a of ATTRS) {
      const key = `data-i18n-${a}`
      const en = el.getAttribute(key)
      if (en === null) continue
      el.removeAttribute(key)
      if (el.getAttribute(a) === translate(en)) el.setAttribute(a, en)
    }
  })
}
let observer: MutationObserver | null = null
function applyDoc(): void {
  document.documentElement.lang = current === 'zh' ? 'zh-CN' : current
  document.documentElement.dataset.lang = current
}
/** Start translating the page (call once at boot). English (UK) costs nothing: no observer runs. */
export function startI18n(): void {
  applyDoc()
  if (current === 'en-GB' || observer) return
  walk(document.body)
  observer = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'attributes') element(m.target as Element)
      else if (m.type === 'characterData') textNode(m.target as Text)
      else m.addedNodes.forEach((n) => walk(n))
    }
  })
  observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributeFilter: [...ATTRS] })
}
export function setLang(id: LangId): void {
  if (!LANGS.some((l) => l.id === id) || id === current) return
  observer?.disconnect()
  observer = null
  restoreSource()
  current = id
  try { localStorage.setItem(KEY, id) } catch { /* this session only */ }
  startI18n()
  window.dispatchEvent(new CustomEvent('gd:lang', { detail: id }))
}
/** A language picker (native select, styled as a 3D pill). */
export function languagePicker(cls = 'lang-pick'): HTMLLabelElement {
  const label = document.createElement('label')
  label.className = cls
  label.dataset.noI18n = ''
  const globe = document.createElement('span'); globe.textContent = '🌐'; globe.setAttribute('aria-hidden', 'true')
  const sel = document.createElement('select')
  for (const l of LANGS) { const o = document.createElement('option'); o.value = l.id; o.textContent = l.partial ? `${l.name} · Beta (some text in English)` : l.name; sel.append(o) }
  sel.value = current
  // A two-letter code beside the globe: the title card shows only the globe and this code (the full list opens
  // on tap), so the pill stays small and clear of the logo.
  const code = document.createElement('span'); code.className = 'lang-code'; code.setAttribute('aria-hidden', 'true')
  const short = () => {
    sel.setAttribute('aria-label', t('Language'))
    code.textContent = current === 'en-US' ? 'EN' : current === 'en-GB' ? 'UK' : current === 'fuv' ? 'FF' : current.split('-')[0]!.toUpperCase()
  }
  short()
  sel.onchange = () => { setLang(sel.value as LangId); short() }
  window.addEventListener('gd:lang', () => { sel.value = current; short() })
  label.append(globe, code, sel)
  return label
}
