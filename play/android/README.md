# بناء تطبيق أندرويد (TWA) للدار
- `gen.js` يولّد مشروع أندرويد من manifest الواجهة السريعة (Bubblewrap core) بلا أسئلة: `node gen.js <host> <path> <outdir>`.
- ثم: `./gradlew bundleRelease assembleRelease` (JDK 17 وAndroid SDK 34+)، ثم التوقيع بمفتاح الرفع `dar-upload.keystore` (alias: dar).
- المفتاح وكلمة مروره **ليسا هنا**: محفوظان في Google Drive المالك، مجلد «دار خادم القرآن — مفتاح تطبيق أندرويد (خاص، لا يُشارك)».
- النطاق الحالي: dar-khadim.pages.dev (Cloudflare Pages مربوط بهذا المستودع، ينشر وحده مع كل دفع إلى main).
- اسم الحزمة ثابت: `com.darkhadim.quran`. كل تحديث يرفع `appVersionCode` بواحد.
- عند تغيير النطاق (Cloudflare مثلًا) يُعاد البناء بالمضيف الجديد ويُحدَّث `.well-known/assetlinks.json` ببصمتي مفتاح الرفع ومفتاح Google (من Play Console ← سلامة التطبيق).
