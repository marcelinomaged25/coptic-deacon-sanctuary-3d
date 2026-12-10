import type { LiturgyStep, QuizQuestion, ServiceType } from '../types/liturgy';

/**
 * World Coordinate Convention (Coptic Sanctuary):
 * - Altar Center: (0, 0, 0)
 * - East (الشرق / حضن الأب): -Z  (Apse around z = -4.2)
 * - West (الغرب / الباب الملوكي): +Z  (Iconostasis at z = +3.6, Chorus z = +4.2 to +7.5)
 * - South (قبلي / يمين الناظر للشرق): +X  (South Door at x = +3.2, z = +3.6, Arabic Lectern at x = +2.45, z = 5.55)
 * - North (بحري / يسار الناظر للشرق): -X  (North Door at x = -3.2, z = +3.6, Coptic Lectern at x = -2.45, z = 5.55)
 * - Counter-Clockwise (عكس عقارب الساعة) around Altar from above (+Y):
 *     West (0, +R) -> South (+R, 0) -> East (0, -R) -> North (-R, 0) -> West (0, +R)
 */

export const LITURGY_STEPS: LiturgyStep[] = [
  {
    id: 'thanksgiving',
    order: 1,
    titleAr: 'صلاة الشكر (بره الهيكل وراء أبونا)',
    titleEn: 'Prayer of Thanksgiving (Behind the Priest)',
    phaseBadge: 'صلاة الشكر',
    partLabelAr: 'الجزء ١ • صلاة الشكر',
    deaconLocationAr: 'بره الهيكل خلف أبونا مباشرةً ناظراً للشرق',
    priestLocationAr: 'أمام الباب الملوكي (في المنتصف المفتوح) ناظراً للشرق',
    deaconProp: 'cross',
    priestProp: 'cross',
    curtainOpen: true,
    priestIncensing: false,
    movementPattern: 'static',
    deaconPos: { x: 0.35, y: 0, z: 5.25 },
    deaconLookAt: { x: 0, y: 1.3, z: -3 },
    priestPos: { x: 0, y: 0, z: 4.15 },
    priestLookAt: { x: 0, y: 1.3, z: -3 },
    cameraPreset: 'overview',
    deaconResponseAr:
      '١) عند «إشليل»: للصلاة قفوا.\n٢) عند «إنجي بي باندوكراطور»: صلّوا.\n٣) عند «وأتيت بنا إلى هذه الساعة»: اطلبوا لكي يرحمنا الله ويتراءف علينا، ويسمعنا ويعيننا، ويقبل سؤالات وطلبات قديسيه منهم بالصلاح عنا في كل حين، ويغفر لنا خطايانا.',
    deaconResponseCoptic:
      '١) إيبي إبروس إفشي إسطاثي تيه • ٢) إبروس إفكساسثيه • ٣) اطلبوا لكي يرحمنا الله...',
    kidsExplanationAr:
      'أبونا بيفتح ستر الهيكل من الشمال لليمين (إشارة لفتح باب السماء) ونقول أبانا الذي، وبعدين يبدأ صلاة الشكر وهو رافع الصليب علامة المصالحة، والشماس واقف وراه بره الهيكل يرد الـ ٣ مردات!',
    movementGuideAr:
      'يقف الشماس خارج الباب الملوكي خلف الكاهن (مش جنبه) ممسكاً بالصليب وناظراً للشرق، ويقول المردات الثلاثة لصلاة الشكر.',
    smartDeaconTipAr:
      'الشماس الشاطر يجهز الشورية واللفافة ودرج البخور قبل الصلاة، وأول ما يخلص مرد «اطلبوا» يدخل فوراً الهيكل يجيب الشورية ودرج البخور لأبونا!',
    teacherNoteAr:
      'القاعدة الأساسية: طالما أبونا بيصلي بره الهيكل، الشماس يقف خلفه بره الهيكل.',
    durationSec: 7,
  },
  {
    id: 'enter-five-spoons',
    order: 2,
    titleAr: 'دخول الهيكل وتقديم الشورية ودرج البخور (٥ أيادي)',
    titleEn: 'Presenting Censer & Incense Box (5 Spoons)',
    phaseBadge: '٥ أيادي بخور',
    partLabelAr: 'الجزء ١ • صلاة الشكر',
    deaconLocationAr: 'يدخل من الباب الجانبي ويقف أمام/عن يمين أبونا عند المذبح',
    priestLocationAr: 'غرب المذبح ناظراً للشرق يضع ٥ أيادي بخور',
    deaconProp: 'censer-and-box',
    priestProp: 'none',
    curtainOpen: true,
    priestIncensing: true,
    movementPattern: 'enter-sanctuary',
    deaconPos: { x: 1.05, y: 0.15, z: 1.85 },
    deaconLookAt: { x: 0, y: 1.2, z: 1.9 },
    priestPos: { x: 0, y: 0.15, z: 1.9 },
    priestLookAt: { x: 0, y: 1.2, z: -2 },
    cameraPreset: 'altar',
    deaconResponseAr:
      '• شماس الهيكل: آمين (٥ مرات مع كل يد بخور يضعها أبونا).\n• خورس الشمامسة (بره الهيكل): يبدأون ترتيل أرباع الناقوس بالدف والتريانتو وتستمر أثناء الدورة!',
    deaconResponseCoptic: 'آمين • أمويني مارين أوأوشت (أرباع الناقوس)',
    kidsExplanationAr:
      'بعد صلاة الشكر، الكاهن يسجد أمام الهيكل وأمام المذبح، والشماس بيدخل ماسك الشورية ودرج البخور، وأبونا يحط ٥ معالق بخور (رمز ذبائح: هابيل، نوح، ملشيصادق، هارون، وزكريا) ودخان البخور يطلع للسما زي صلواتنا!',
    movementGuideAr:
      'يدخل الشماس من الباب الجانبي (القبلي) ممسكاً بالشورية في يده اليمنى (من تحت الخطاف) ودرج البخور في يده اليسرى، وينتظر حتى يضع أبونا ٥ أيادي بخور ثم يسلمه الشورية.',
    smartDeaconTipAr:
      '٣ تريكات ذهبية للشورية: ١) افتح بطن الشورية واسع لأبونا. ٢) امسك الحلقة اللي تحت الخطاف عشان أبونا يمسك الخطاف فوراً. ٣) استنى ٥ أيادي بخور كاملين قبل ما تسلمها!',
    teacherNoteAr:
      'بحسب كتاب الأنبا بنيامين (موقع الأنبا تكلا): الـ ٥ أيادي بخور تمثل ذبائح هابيل، نوح، ملشيصادق، هارون، وزكريا؛ ويصلي الكاهن سر بخور عشية/باكر والشورية فوق المذبح.',
    durationSec: 9,
  },
  {
    id: 'three-altar-circuits',
    order: 3,
    titleAr: 'الدورة حول المذبح (٦ أنصاف) + أرباع الناقوس بصوت خورس الشمامسة',
    titleEn: '6 Half-Circuits Around Altar + Choir Chanting Verses of the Cymbals',
    phaseBadge: '٦ أنصاف + أرباع الناقوس',
    partLabelAr: 'الجزء ١ • دورة البخور وأرباع الناقوس',
    deaconLocationAr: 'شماس الهيكل: يبدأ من الشرق مقابل أبونا (٥ أنصاف) وفي النص ٦ يسجد ويخرج | خورس الشمامسة بره: يرتلون أرباع الناقوس بالدف والتريانتو!',
    priestLocationAr: 'يبدأ من الغرب ويدور ٦ أنصاف عكس عقارب الساعة بالشورية (يصلي الأواشي الصغار سراً)',
    deaconProp: 'cross',
    priestProp: 'censer',
    curtainOpen: true,
    priestIncensing: true,
    movementPattern: 'altar-circuit-opposite',
    deaconPos: { x: 0, y: 0.15, z: -2.05 },
    deaconLookAt: { x: 0, y: 1.3, z: 2.05 },
    priestPos: { x: 0, y: 0.15, z: 2.05 },
    priestLookAt: { x: 0, y: 1.3, z: -2.05 },
    cameraPreset: 'top',
    deaconResponseAr:
      '• خورس الشمامسة (بره الهيكل بالدف والتريانتو — أرباع الناقوس):\n«تعالوا فلنسجد للثالوث القدوس... (أدام) / نسجد للآب والابن والروح القدس... (واطس)»\n• شماس الهيكل (جوه الهيكل سراً مقابل أبونا):\n١) صلّوا من أجل سلام الكنيسة... ٢) رئيس كهنتنا البابا... ٣) هذه الكنيسة واجتماعاتنا.',
    deaconResponseCoptic:
      'أمويني مارين أوأوشت (أدام) • تين أوأوشت إم إفيوت (واطس)',
    kidsExplanationAr:
      'أثناء ما أبونا بيبخّر جوه الهيكل ويلف الـ ٦ أنصاف مع شماس الهيكل، خورس الشمامسة بره (على الجانبين بالدف والتريانتو) بيرتّلوا «أرباع الناقوس» بفرح! وفي النص السادس شماس الهيكل يسجد عند الباب ويخرج بضهره!',
    movementGuideAr:
      'الـ ٦ أنصاف بالتفصيل: يبدأ الشماس شرقاً والكاهن غرباً؛ يتحركان معاً عكس عقارب الساعة ٥ أنصاف متتالية، ومع بداية النص السادس (عند وصول الشماس للغرب) يسجد الشماس عند باب الهيكل ويخرج بينما يُنهي الكاهن النص السادس راجعاً للغرب.',
    smartDeaconTipAr:
      'عدّ مع الأولاد على الشاشة: نص ١ ← ٢ ← ٣ ← ٤ ← ٥ ← وفي النص السادس يسجد الشماس ويخرج من الهيكل بضهره (بالرجل الشمال أولاً) عشان تفضل عيونه ناحية المذبح، أما دخول الهيكل فبالرجل اليمين أولاً!',
    teacherNoteAr:
      'في آخر الـ ٦ أنصاف يخرج الكاهن أمام الهيكل ويبخّر على شكل صليب: شرقاً (الثالوث) ← بحري (أيقونة العذراء عن يمين الملك) ← غرباً (الملائكة والقديسين والشعب) ← قبلي (أيقونة يوحنا المعمدان) ← شرقاً، بينما خورس الشمامسة يرتّل أرباع الناقوس (أدام: أحد–ثلاثاء / واطس: أربعاء–سبت).',
    durationSec: 26,
  },
  {
    id: 'great-litany',
    order: 4,
    titleAr: 'الأواشي بره الهيكل (بالصليب وراء أبونا)',
    titleEn: 'The Litanies Outside Sanctuary (With Cross Behind Priest)',
    phaseBadge: 'الأواشي',
    partLabelAr: 'الجزء ٢ • الأواشي',
    deaconLocationAr: 'بره الهيكل خلف أبونا مباشرةً ماسك الصليب ويرد المردات',
    priestLocationAr: 'أمام الباب الملوكي يصلي الأواشي بالشورية ناظراً للشرق',
    deaconProp: 'cross',
    priestProp: 'censer',
    curtainOpen: true,
    priestIncensing: true,
    movementPattern: 'static',
    deaconPos: { x: 0.35, y: 0, z: 5.25 },
    deaconLookAt: { x: 0, y: 1.4, z: -2 },
    priestPos: { x: 0, y: 0, z: 4.15 },
    priestLookAt: { x: 0, y: 1.4, z: -2 },
    cameraPreset: 'overview',
    deaconResponseAr:
      'اطلبوا عن آبائنا وإخوتنا الذين رقدوا وتنيحوا في إيمان المسيح...',
    deaconResponseCoptic: 'توبه إيجين نين يوتي نيم نين إسينيو...',
    kidsExplanationAr:
      'في الأواشي الشماس بيقف تاني بره الهيكل وراء أبونا وماسك الصليب ويرد المردات! في عشية نصلي للراقدين، وفي باكر نصلي للمرضى والمسافرين (والقرابين يوم الأحد).',
    movementGuideAr:
      'يقف الشماس خلف الكاهن خارج الباب الملوكي ممسكاً بالصليب وناظراً للشرق، ويرد مردات الأواشي بوضوح وخشوع.',
    smartDeaconTipAr:
      'في عشية والسبت (أوشية الراقدين): يقدّم الشماس درج البخور لأبونا قبل ما يبخّر في الـ ٤ اتجاهات وهو يقول: «من مشارق الشمس إلى مغاربها ومن الشمال إلى اليمين»!',
    teacherNoteAr:
      'جرّب التبديل بين زر (عشية 🌙) وزر (باكر ☀️) في الأعلى لملاحظة الفرق بين أوشية الراقدين وأوشية المرضى والمسافرين.',
    vespersOverride: {
      titleAr: 'أوشية الراقدين بره الهيكل (عشية)',
      deaconResponseAr:
        'اطلبوا عن آبائنا وإخوتنا الذين رقدوا وتنيحوا في إيمان المسيح منذ البدء... لكي المسيح إلهنا ينيح نفوسهم في فردوس النعيم.',
    },
    matinsOverride: {
      titleAr: 'أوشية المرضى والمسافرين / القرابين بره الهيكل (باكر)',
      deaconResponseAr:
        'اطلبوا عن آبائنا وإخوتنا المرضى بكل مرض... اطلبوا عن المسافرين... (ويوم الأحد: اطلبوا عن القرابين).',
    },
    durationSec: 8,
  },
  {
    id: 'priest-cross-incense',
    order: 5,
    titleAr: 'دورة البخور الكاملة: لفة المذبح ← صليب البخور ← دورة الكنيسة ← لفة الرجعة ← تسليم الشورية',
    titleEn: 'Full Incense Procession: Altar Loop → Cross → Church Circuit → Return Loop → Handoff',
    phaseBadge: 'صليب البخور',
    partLabelAr: 'الجزء ٢ • دورة البخور',
    deaconLocationAr: 'ينتظر حتى يُنهي أبونا اللفة الثانية ثم يستلم منه الشورية',
    priestLocationAr: 'يلف حول المذبح ← يخرج يرشم صليب بخور قدام الهيكل ← يلف تانية ← يسلّم الشورية',
    deaconProp: 'none',
    priestProp: 'censer',
    curtainOpen: true,
    priestIncensing: true,
    movementPattern: 'priest-cross-incense',
    deaconPos: { x: 1.4, y: 0, z: 4.9 },
    deaconLookAt: { x: 0, y: 1.3, z: 2 },
    priestPos: { x: 0, y: 0.15, z: 2.05 },
    priestLookAt: { x: 0, y: 1.3, z: 0 },
    cameraPreset: 'overview',
    deaconResponseAr: 'نسجد لك أيها المسيح مع أبيك الصالح والروح القدس...',
    deaconResponseCoptic: 'تين أو أوشت إمموك أو بي إخرستوس...',
    kidsExplanationAr:
      'شوف أبونا بيعمل إيه في الـ 3D: بيلف لفة جوه الهيكل، وبعدين يخرج قدام الهيكل يرشم صليب بخور، وبعدين يلف في الكنيسة على شكل (∞) عشان ياخد صلوات الشعب، ويرجع يلف لفة تانية حول المذبح ويسلّم الشورية للشماس! (في عشية نقول: تفضل يا رب أن تحفظنا، وفي باكر: فلنسبح مع الملائكة).',
    movementGuideAr:
      'لا يستعجل الشماس أخذ الشورية عند خروج الكاهن؛ بل ينتظر حتى يرشم الكاهن صليب البخور أمام الهيكل ويدخل يلف اللفة الثانية حول المذبح ثم يستلم الشماس منه الشورية.',
    smartDeaconTipAr:
      'غلط مشهور: إن الشماس ياخد الشورية أول ما أبونا يرجع! الصح تستنى اللفة التانية وصليب البخور وبعدين تستلم الشورية من أبونا.',
    teacherNoteAr:
      'بحسب الأنبا بنيامين (موقع الأنبا تكلا): في بخور أمام الهيكل يتجه الكاهن: شرقاً (٣ أيادي) ← بحري (السلام للعذراء) ← غرباً (السلام للملائكة والقديسين والشعب) ← قبلي (السلام ليوحنا المعمدان) ← شرقاً، ثم دورة الكنيسة ثم يعود لسر الرجعة ولفة حول المذبح ويسلّم الشورية.',
    durationSec: 19,
  },
  {
    id: 'efnoti-nai-nan',
    order: 6,
    titleAr: '«إفنوتي ناي نان» (الشماس جوه الهيكل) ثم تقديم الشورية والدرج',
    titleEn: 'Efnoti Nai Nan (Deacon Inside Sanctuary) → Handing Censer & Box',
    phaseBadge: 'إفنوتي ناي نان',
    partLabelAr: 'الجزء ٣ • الإنجيل',
    deaconLocationAr: 'جوه الهيكل (مجهّز الشورية ودرج البخور) ويسلّمهما لأبونا بعد ما يخلص الصليب',
    priestLocationAr: 'أمام الباب الملوكي بالصليب أبو ٣ شمعات يبارك الأربع جهات',
    deaconProp: 'censer-and-box',
    priestProp: 'triple-candle-cross',
    curtainOpen: true,
    priestIncensing: false,
    movementPattern: 'efnoti-four-directions',
    deaconPos: { x: 1.05, y: 0.15, z: 2.55 },
    deaconLookAt: { x: 0, y: 1.3, z: 3.85 },
    priestPos: { x: 0, y: 0.08, z: 3.85 },
    priestLookAt: { x: 0, y: 1.3, z: -2 },
    cameraPreset: 'overview',
    deaconResponseAr: 'آمين. كيرياليسون (يا رب ارحم) — ٣ مرات.',
    deaconResponseCoptic: 'آمين. كيريي إليسون',
    kidsExplanationAr:
      'أبونا واقف بره بالصليب أبو ٣ شمعات يبارك يمين وشمال والأربع جهات، والشماس بيبقى جوه الهيكل مجهّز الشورية ودرج البخور عشان أول ما أبونا يخلص يديهم له ويحط يد بخور واحدة!',
    movementGuideAr:
      'ينتظر الشماس داخل الهيكل ممسكاً بالشورية ودرج البخور أثناء صلاة إفنوتي ناي نان، وفور انتهاء الكاهن يتقدم الشماس من داخل الهيكل لتسليمه الشورية ليضع يد بخور واحدة، ثم يخرج الشماس بالصليب والبشارة خلف الكاهن.',
    smartDeaconTipAr:
      'خلي بالك: في إفنوتي ناي نان الشماس بيبقى جوه الهيكل (مش بره)، وأول ما أبونا يخلص رشم الصليب أبو ٣ شمعات تديله الشورية والدرج!',
    teacherNoteAr:
      'بحسب الأنبا بنيامين: أثناء «ننتظر قيامة الأموات» يرسم الكاهن بالصليب والـ ٣ شمعات مع عقارب الساعة (للبركة للشعب تحت الزمن)، ثم يصلي «إفنوتي ناي نان» عكس عقارب الساعة (شرق ← بحري ← غرب ← قبلي ← شرق) لأن الرحمة على الصليب فوق الزمن!',
    durationSec: 12,
  },
  {
    id: 'gospel-litany',
    order: 7,
    titleAr: 'أوشية الإنجيل بره الهيكل (بالصليب والبشارة وراء أبونا)',
    titleEn: 'Litany of the Gospel Outside Sanctuary (Behind Priest)',
    phaseBadge: 'أوشية الإنجيل',
    partLabelAr: 'الجزء ٣ • الإنجيل',
    deaconLocationAr: 'بره الهيكل خلف أبونا حاملاً البشارة والصليب ناظراً للشرق',
    priestLocationAr: 'أمام الباب الملوكي يصلي أوشية الإنجيل بالشورية',
    deaconProp: 'gospel-cross',
    priestProp: 'censer',
    curtainOpen: true,
    priestIncensing: true,
    movementPattern: 'static',
    deaconPos: { x: 0.35, y: 0, z: 5.25 },
    deaconLookAt: { x: 0, y: 1.3, z: -2 },
    priestPos: { x: 0, y: 0, z: 4.15 },
    priestLookAt: { x: 0, y: 1.3, z: -2 },
    cameraPreset: 'overview',
    deaconResponseAr: 'اشليل... صلّوا من أجل الإنجيل المقدس.',
    deaconResponseCoptic: 'إبروس إفكساسثيه إبير تو أجييو إفانجيليو',
    kidsExplanationAr:
      'بعد ما أبونا يحط يد بخور واحدة، الشماس بيرجّع درج البخور ويمسك البشارة (الإنجيل) والصليب يتقدمها (لأن الصليب سبق الإنجيل المكتوب!) ويقف وراء أبونا بره الهيكل ويقول «صلّوا من أجل الإنجيل المقدس»!',
    movementGuideAr:
      'يقف الشماس خلف الكاهن خارج الباب الملوكي حاملاً البشارة والصليب على صدره ويقول مرد أوشية الإنجيل، استعداداً للدخول لعمل دورة الإنجيل.',
    smartDeaconTipAr:
      'بعد ما تقول «صلّوا من أجل الإنجيل المقدس» ادخل اقف يمين المذبح (قبلي) منتظر أبونا — يد الصليب ناحيتك والبشارة ناحية أبونا!',
    teacherNoteAr:
      'لاحظ الفرق: الشماس هنا يحمل البشارة والصليب معاً وراء أبونا بره الهيكل.',
    durationSec: 8,
  },
  {
    id: 'gospel-circuit',
    order: 8,
    titleAr: 'دورة الإنجيل (لفة واحدة) ← الشماس يمين الهيكل بالصليب وأبونا بالبشارة',
    titleEn: 'Gospel Circuit (1 Lap) → Deacon Right of Door (Cross) & Priest (Gospel)',
    phaseBadge: 'دورة الإنجيل',
    partLabelAr: 'الجزء ٣ • الإنجيل',
    deaconLocationAr: 'يلف بظهره أمام أبونا ماسك الصليب فقط (لفة واحدة) ثم يقف على يمين الهيكل بالصليب يقول المرد',
    priestLocationAr: 'يلف خلف الشماس ماسك الشورية والبشارة معاً، ثم يقف عند الباب بالبشارة يسلمها لقارئ الإنجيل',
    deaconProp: 'cross',
    priestProp: 'censer-and-gospel',
    curtainOpen: true,
    priestIncensing: true,
    movementPattern: 'altar-circuit-gospel',
    deaconPos: { x: 1.15, y: 0.15, z: 1.65 },
    deaconLookAt: { x: 0, y: 1.3, z: 2.0 },
    priestPos: { x: 0, y: 0.15, z: 2.0 },
    priestLookAt: { x: 1.15, y: 1.3, z: 1.65 },
    cameraPreset: 'overview',
    deaconResponseAr: 'قفوا بخوف الله لسماع الإنجيل المقدس.',
    deaconResponseCoptic: 'إسطاثي تيه ميتا فوفو ثيئو، أكوسومين تو أجييو إفانجيليو',
    kidsExplanationAr:
      'في اللفة الواحدة حول المذبح من يمين الهيكل لشماله، أبونا بيكون ماسك الشورية والبشارة معاً، والشماس ماشي بضهره قدامه ماسك الصليب بس! وبعدها يقف الشماس على يمين الهيكل بالصليب يقول المرد، وأبونا يسلم البشارة لقارئ الإنجيل!',
    movementGuideAr:
      'لفة واحدة عكس عقارب الساعة (قبلي ← شرق ← بحري ← غرب): الكاهن يحمل الشورية والبشارة معاً، والشماس يسير بظهره أمامه حاملاً الصليب فقط، ثم يقف على يمين الهيكل بالصليب ليقول «قفوا بخوف الله لسماع الإنجيل المقدس».',
    smartDeaconTipAr:
      'شوف في الـ 3D: أبونا ماسك الشورية والبشارة والشماس ماسك الصليب بس، وأول ما الشماس يقف على يمين الهيكل يبدأ المرد تلقائياً!',
    teacherNoteAr:
      'يتحول الشماس تلقائياً بعد اللفة إلى يمين الهيكل بالصليب بينما يمسك الكاهن البشارة.',
    durationSec: 13,
  },
  {
    id: 'gospel-reading',
    order: 9,
    titleAr: 'قراءة الإنجيل المقدس على المنجلية (ناحية الغرب نحو الشعب)',
    titleEn: 'Reading the Holy Gospel Facing West (Congregation)',
    phaseBadge: 'قراءة الإنجيل',
    partLabelAr: 'الجزء ٣ • الإنجيل',
    deaconLocationAr: 'عند المنجلية العربية (قبلي) ناظراً للغرب (نحو الشعب) وبجانبه شماسان بالشموع',
    priestLocationAr: 'في المنتصف المفتوح أمام الباب الملوكي يبخّر نحو الإنجيل',
    deaconProp: 'none',
    priestProp: 'censer',
    showCandleDeacons: true,
    curtainOpen: true,
    priestIncensing: true,
    movementPattern: 'static',
    deaconPos: { x: 2.45, y: 0, z: 4.92 },
    deaconLookAt: { x: 2.45, y: 1.2, z: 10.5 },
    priestPos: { x: 0, y: 0.08, z: 4.05 },
    priestLookAt: { x: 2.45, y: 1.2, z: 5.55 },
    cameraPreset: 'congregation',
    deaconResponseAr: 'قفوا بمخافة الله وأنصتوا لسماع الإنجيل المقدس... (والمجد لله دائماً).',
    deaconResponseCoptic: 'كيرياليسون • ذوكصاسي كيريي',
    kidsExplanationAr:
      'الشماس بيقف عند المنجلية ويبص ناحية الناس (الغرب) عشان كل الشعب يسمع كلام الإنجيل كويس! وشماسين حلوين واقفين جنبه بالشموع، والمنتصف قدام باب الهيكل فاضي لأبونا.',
    movementGuideAr:
      'يقف الشماس القارئ خلف المنجلية العربية (جهة قبلي) ناظراً للغرب نحو الشعب، ويداه على القطمارس، بينما يقف شماسان بشمعتين عن يمينه ويساره.',
    smartDeaconTipAr:
      'بعد قراءة الإنجيل يصلي أبونا الأواشي (السلام، الآباء، الموضع، المياه/الزروع/الأهوية، الاجتماعات) ثم «أبانا الذي» — وفي آخر أوشية الاجتماعات جهّز له درج البخور، وفي آخر أبانا الذي ننتقل للسجود والختام!',
    teacherNoteAr:
      'المنجليتان موضوعتان على الجانبين (بحري للقبطي وقبلي للعربي) والمنتصف أمام الباب الملوكي مفتوح تماماً.',
    durationSec: 9,
  },
  {
    id: 'prostration-dismissal',
    order: 10,
    titleAr: 'إدخال البشارة الهيكل ثم خروج الشمامسة كلهم للسجود والختام',
    titleEn: 'Returning Gospel Inside Sanctuary → All Deacons Prostrate & Dismissal',
    phaseBadge: 'السجود والختام',
    partLabelAr: 'الجزء ٤ • الختام',
    deaconLocationAr: 'يدخل البشارة جوه الهيكل ← شماس آخر يأخذها ← يخرجون كلهم بره يسجدون قدام الهيكل',
    priestLocationAr: 'أمام باب الهيكل يختم بالتحليل والبركة للشعب',
    deaconProp: 'gospel-cross',
    priestProp: 'cross',
    curtainOpen: false,
    deaconBowing: true,
    priestIncensing: false,
    movementPattern: 'post-gospel-dismissal',
    deaconPos: { x: 0.35, y: 0, z: 5.25 },
    deaconLookAt: { x: 0, y: 1.0, z: -2 },
    priestPos: { x: 0, y: 0, z: 4.15 },
    priestLookAt: { x: 0, y: 1.3, z: 7 },
    cameraPreset: 'overview',
    deaconResponseAr:
      '١) احنوا رؤوسكم للرب.\n٢) ننصت بخوف الله.\n٣) آمين.',
    deaconResponseCoptic:
      'تاس كيفالاس إيمون تو كيريو إكليناتيه • إبروسخومين ثيئو ميتا فوفو • آمين',
    kidsExplanationAr:
      'بعد ما الشماس يخلص قراءة الإنجيل، بيدخّل البشارة جوه الهيكل، وشماس تاني ياخدها، وبعدين يطلعوا كلهم بره قدام الهيكل يسجدوا بأدب لأبونا عشان يصلي التحليل ويختم بالبركة!',
    movementGuideAr:
      'بعد الإنجيل يُدخل الشماس البشارة داخل الهيكل، ويستلمها شماس آخر، ثم يخرج الشمامسة جميعاً أمام الهيكل ويسجدون معاً للختام والتحليل والبركة.',
    smartDeaconTipAr:
      'في عشية يُغلق ستر الهيكل بعد البركة الختامية، أما في باكر فيبقى الستر مفتوحاً استعداداً للقداس الإلهي!',
    teacherNoteAr:
      'بحسب الأنبا بنيامين: التحليلان الأولان يصليهما الكاهن سراً نحو الشرق، ثم التحليل الثالث جهراً ووجهه للغرب نحو الشعب، والشمامسة والشعب يحنون رؤوسهم كموقف العشار! (وشاهد في الـ 3D دخول البشارة ثم سجود الشمامسة كلهم معاً).',
    vespersOverride: {
      titleAr: 'إدخال البشارة وخروج الشمامسة للسجود والختام (عشية)',
      curtainOpen: false,
    },
    matinsOverride: {
      titleAr: 'إدخال البشارة وخروج الشمامسة للسجود والتحاليل (باكر)',
      curtainOpen: true,
    },
    durationSec: 11,
  },
];

export function getResolvedStep(step: LiturgyStep, service: ServiceType): LiturgyStep {
  const override = service === 'vespers' ? step.vespersOverride : step.matinsOverride;
  if (!override) return step;
  return { ...step, ...override };
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    questionAr: 'أين يقف الشماس عندما يصلي أبونا صلاة الشكر أو الأواشي خارج الهيكل؟',
    options: [
      'بجانب أبونا تماماً على نفس الخط',
      'خلف أبونا مباشرةً خارج الباب الملوكي وناظراً للشرق',
      'داخل الهيكل شرق المذبح',
    ],
    correctIndex: 1,
    explanationAr:
      'ممتاز يا بطل! طالما أبونا واقف بيصلي بره الهيكل، الشماس يقف خلفه مباشرةً بره الهيكل بأدب ووقار.',
    relatedStepId: 'thanksgiving',
  },
  {
    id: 'q2',
    questionAr: 'في أي اتجاه يدور الكاهن والشماس حول المذبح في الهيكل؟',
    options: [
      'مع عقارب الساعة (شرق ← قبلي ← غرب)',
      'عكس عقارب الساعة (غرب ← قبلي ← شرق ← بحري)',
      'يميناً ويساراً أمام المذبح فقط',
    ],
    correctIndex: 1,
    explanationAr:
      'برافو! الدوران حول المذبح دائماً عكس عقارب الساعة (من يمين الهيكل/قبلي ← الشرق ← لحد الشمال/بحري) لأن الهيكل هو السماء حيث لا يوجد زمن أرضي!',
    relatedStepId: 'three-altar-circuits',
  },
  {
    id: 'q3',
    questionAr: 'ماذا يفعل الشماس في نهاية اللفة الثالثة من دورة الأواشي الصغار؟',
    options: [
      'يقف ثابتاً شرق المذبح',
      'يسجد عند باب الهيكل ثم يخرج',
      'يرنّم أرباع الناقوس داخل المذبح',
    ],
    correctIndex: 1,
    explanationAr:
      'شاطر جداً! في آخر اللفة الثالثة بيسجد الشماس بأدب عند باب الهيكل وبعدين يخرج.',
    relatedStepId: 'three-altar-circuits',
  },
  {
    id: 'q4',
    questionAr: 'ماذا يمسك الشماس وهو يجهز لأبونا بعد صلاة إفنوتي ناي نان؟',
    options: [
      'الشورية ودرج البخور ليضع أبونا يد بخور واحدة',
      'شمعتين فقط',
      'القطمارس والسنكسار',
    ],
    correctIndex: 0,
    explanationAr:
      'رائع! الشماس يقدّم لأبونا الشورية ودرج البخور ليضع يد بخور واحدة، وبعدين يمسك الصليب والبشارة ويقف وراء أبونا في أوشية الإنجيل.',
    relatedStepId: 'efnoti-nai-nan',
  },
  {
    id: 'q5',
    questionAr: 'لأي اتجاه ينظر الشماس وهو يقرأ الإنجيل على المنجلية العربية؟',
    options: [
      'ناحية الشرق (نحو المذبح)',
      'ناحية الغرب (نحو الشعب ليسمعوا الإنجيل)',
      'ناحية الباب البحري',
    ],
    correctIndex: 1,
    explanationAr:
      'إجابة ممتازة! المنجلية العربية موضوعة على الجانب القبلي والشماس ينظر للغرب ناحية الشعب عشان الكل يسمع الإنجيل بوضوح.',
    relatedStepId: 'gospel-reading',
  },
];
