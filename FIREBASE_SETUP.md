# ربط سوقنا بـ Firebase

## الوضع الحالي

مشروع Firebase `souqna-a3cdd` متصل، وقاعدة `(default)` قائمة، ومزود البريد وكلمة المرور مفعّل، كما نُشرت قواعد `firestore.rules`. استوردت 154 منتجًا و16 قسمًا من الكتالوج التجريبي إلى Firestore بحالة منشورة/مفعّلة؛ لم تُنشأ بيانات عملاء أو طلبات. يبني المتجر العام ولوحة الإدارة من مدخلين مستقلين. المتجر يقرأ الكتالوج المنشور من Firestore دون صلاحية كتابة، ويستخدم الكتالوج المضمّن إذا تعذر الاتصال أو لم توجد بيانات متوافقة. لوحة `/admin/` مستقلة؛ يلزم إنشاء/اختيار حساب مدير ثم منحه مطالبة موثوقة `admin: true` قبل اختبار الدخول والإدارة الفعلية.

## إعداد المشروع

1. عند استخدام مشروع جديد، أنشئ Firebase Web App وفعّل Email/Password وأنشئ Firestore في وضع الإنتاج. في `souqna-a3cdd` هذه الخدمات مهيأة بالفعل، وإعداد Web متوفر محليًا للبناء.
2. أضف القيم `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` و(اختياريًا) `VITE_FIREBASE_STORAGE_BUCKET` إلى بيئة بناء Vite. `.env.example` يشرح الأسماء فقط، ولا تضع مفاتيح Admin SDK أو مفاتيح خدمات خاصة داخل `VITE_*` أو ملفات العميل. إعداد Web API key هو معرّف عميل عام وليس بديلاً عن قواعد الأمان.
3. راجع مجموعات البيانات ومخططها في القسم أدناه ثم انشر `firestore.rules` على مشروعك. في `souqna-a3cdd` القواعد منشورة بالفعل؛ لنشرها يدويًا على مشروع آخر يمكن استخدام Firebase CLI بعد تسجيل الدخول: `firebase use <PROJECT_ID>` ثم `firebase deploy --only firestore:rules` (استبدل القيمة بمعرّف مشروعك).
4. أنشئ حساب المدير في Firebase Authentication من Console، ثم امنحه مطالبة custom claim باسم `admin: true` حصراً من بيئة موثوقة تستخدم Firebase Admin SDK، مع آلية مراجعة/سحب صلاحية. لا توجد شاشة ترقية ذاتية داخل الموقع. بعد تعيين المطالبة، سجّل خروجاً ثم ادخل مجدداً لتجديد ID token.
5. ابنِ وانشر مخرجات Vite بعد إدخال إعدادات Firebase. اختبر رابط الإدارة بحساب مدير تجريبي ثم حساب عادي، واختبر القواعد بمحاكي Firebase قبل تخزين بيانات الإنتاج.

## Firebase Hosting

نُشر الموقع إلى Firebase Hosting على موقع `souqna-market` في المشروع `souqna-a3cdd`. رابط المتجر هو [souqna-market.web.app](https://souqna-market.web.app/) ورابط بوابة الإدارة هو [souqna-market.web.app/admin/](https://souqna-market.web.app/admin/). يستخدم Firebase مخرجات مستقلة في `firebase-public/` وقاعدة مسارات `/`؛ أما `npm run build` فيبقى مخصصًا لمخرجات GitHub Pages داخل `docs/`. أمر البناء الخاص بFirebase هو `npm run build:firebase`، ويشغّل نشر Hosting البناء تلقائيًا من `predeploy`. للنشر يدويًا من بيئة موثوقة تستخدم Firebase CLI: `firebase deploy --only hosting --project souqna-a3cdd`. لا تضع ملف اعتماد حساب الخدمة في المستودع أو ضمن ملفات الموقع.

تحقق النشر الأخير من استجابة HTTP 200 للصفحتين، وظهور واجهة المتجر وبوابة تسجيل دخول الإدارة في المتصفح. لم يُختبر تسجيل دخول مدير أو CRUD لعدم تحديد حساب مدير.

## الأمان

تتحقق الواجهة من `admin` في Firebase ID token ولا تحفظ دوراً محلياً. هذا فحص تجربة استخدام فقط؛ `firestore.rules` هو حاجز التفويض الأساسي. المفتاح الخاص/Admin SDK يبقى خادماً فقط. قواعد المستندات الشخصية والطلبات والمخزون والإعدادات لا تسمح إلا للمدير حالياً؛ لا تضف صلاحيات العميل إلى هذه المجموعات بلا نموذج هوية وملكية وتحقق من بيانات الطلب. استخدم Firebase App Check ومصادقة متعددة العوامل، ومراجعة سجلات، وحدوداً لمعدل الطلبات قبل الإنتاج.

## مجموعات مبدئية

`products/{productId}` للكتالوج. للعرض في المتجر اجعل `status: "published"` ووفّر `title`, `brand`, `dept`, `sub`, `price`, `oldPrice` (أو `compareAtPrice`), `stock`, وحقول العرض الاختيارية `rating`, `reviews`, `emoji`, `tone`, `express`, `sold`, `colors`, `size`, `seller`, `sku`. `dept` و`sub` هما معرفا القسم والفرع المستخدمان في مسارات المتجر؛ ثبّت المعرفات ولا تغيّرها عند تعديل الاسم حتى لا تنكسر الروابط. `categories/{departmentId}` مستند لكل قسم رئيسي بحقول `slug`, `name`, `emoji`, `tone`, `enabled: true`, `order`, و`subs` كمصفوفة من `{slug,name,emoji,tone,children}`. `brands/{brandId}` للعلامات. `promotions/{promotionId}` للعروض وتواريخ صلاحيتها. `orders/{orderId}` للطلب، لقطة الأسعار والعنوان والدفع والحالة. `customers/{uid}` للبيانات الشخصية والعناوين. `inventory/{sku}` لحركات المخزون. `sellers/{sellerId}` للبائعين. `settings/{documentId}` لإعدادات المتجر. `adminUsers/{uid}` لتوثيق عمليات الإدارة فقط؛ هذا المستند لا يمنح دور المدير، فالمطالبة تأتي من خادم موثوق.

## ترحيل الكتالوج ومزامنة المتجر

الكتالوج الحالي في `src/data/catalog.js` (16 قسمًا و90 فرعًا و381 تصنيفًا و154 منتجًا تجريبيًا) واستُوردت منه الأقسام والمنتجات إلى Firestore؛ كل المنتجات المستوردة منشورة والأقسام مفعّلة. لا توجد بيانات عملاء أو طلبات مزروعة. عند تغيير سجل منشور/مفعّل في الإدارة، يعيد المتجر قراءته بعد إعادة تحميل الصفحة. إذا فشل الاتصال أو لم توجد بيانات متوافقة، يعود تلقائياً إلى الكتالوج التجريبي. قبل استخدام المنتجات في تجارة حقيقية، حسم علاقة كل منتج بالتصنيف الثالث (بعض روابط العرض الحالية لا تميّز منتجه عن الفرع)، وثبّت IDs والأسعار والصور والمخزون. لا تُعامل البيانات التجريبية كأسعار أو مخزون تجاري موثّق. رفع الصور عبر Firebase Storage لم يُنفذ. لا تستخدم أرقام/مخزون/أسعار محلية مصدراً للطلبات الحقيقية.

## حدود الاستضافة

GitHub Pages وFirebase Hosting يستضيفان ملفات ثابتة فقط ولا يشغّلان Cloud Functions أو تحققاً خادمياً للطلبات أو الأسعار أو المدفوعات. يلزم عند إطلاق التجارة الفعلية Functions أو خادم موثوق لإنشاء الطلبات والتحقق من المخزون/الخصومات ومعالجة Webhooks الدفع، إضافة إلى سياسة احتفاظ بالبيانات ونسخ احتياطية ومراقبة. مرجع واجهات نشر القواعد: [Firebase Rules REST API: create ruleset](https://firebase.google.com/docs/reference/rules/rest/v1/projects.rulesets/create)، [update release](https://firebase.google.com/docs/reference/rules/rest/v1/projects.releases/patch)، و[دليل النشر الرسمي](https://firebase.google.com/docs/rules/manage-deploy).
