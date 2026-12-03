# Customer Loyalty System

[English](#english) | [العربية](#العربية)

## English

A simple web app (PWA) for any shop: record customer purchases, track progress toward a reward target, and hand out the gift when it is reached. Works offline and installs on your phone.

### Features
- Add customers with an auto-generated code and an optional phone number; edit and delete them (with undo)
- Record purchases, progress bar toward the target, and gift redemption
- Per-customer history, with the option to cancel a purchase
- Search by name, code or phone, and sort the list
- WhatsApp message to a customer, and bulk messages
- Daily sales report
- Export customers to Excel (CSV)
- Arabic / English, dark / light mode
- Install notification on Android

### Backup
Data is stored in the device's browser only, so back it up regularly:
- **Backup:** on mobile it opens the share sheet (Drive / WhatsApp / email); on desktop it downloads a `.json` file
- **Restore:** from a file or from pasted text
- **Automatic copies:** one per day inside the browser; on desktop Chrome/Edge you can link a file that updates weekly
- A reminder appears if more than a week has passed without a backup

### Install on your phone
- **Android (Chrome):** tap "Install" in the notification shown on open
- **iPhone (Safari):** Share button, then "Add to Home Screen"

> Installing requires an HTTPS link.

### Deploy to GitHub Pages
1. Push the project to a GitHub repository (files at the root)
2. **Settings, Pages, Source: GitHub Actions**
3. Every `git push` to `main` deploys the site and updates the version number and cache name automatically (`.github/workflows/deploy.yml`)

If you add a new file (image or font), add it to the `cp` line in the workflow, or it will not be published.

### Files
| File | Purpose |
|---|---|
| `index.html` | The page |
| `app.js` | App logic and translations |
| `styles.css` | Styling |
| `sw.js` | Offline mode and updates |
| `manifest.json` | Install info and icons |
| `*.woff2` | Cairo font |

### Run locally
```
python3 -m http.server 8000
```
Then open `http://localhost:8000`.

---

## العربية

تطبيق ويب بسيط (PWA) لأي متجر: تسجّل مشتريات العملاء، وتتابع تقدّمهم نحو الهدف، وتسلّم الهدية عند الوصول له. يشتغل بدون إنترنت ويتثبّت على الموبايل.

### المميزات
- إضافة عملاء بكود تلقائي ورقم تليفون (اختياري)، وتعديلهم وحذفهم مع زر تراجع
- تسجيل المشتريات، وشريط تقدّم نحو الهدف، واستلام الهدية
- سجل لكل عميل مع إمكانية إلغاء عملية شراء
- بحث بالاسم أو الكود أو الرقم، وترتيب القائمة
- مراسلة العميل على واتساب، ورسالة جماعية
- تقرير مبيعات يومي
- تصدير العملاء إلى ملف إكسيل (CSV)
- عربي / إنجليزي، ووضع داكن / فاتح
- إشعار لتثبيت التطبيق على أندرويد

### النسخ الاحتياطي
البيانات محفوظة داخل متصفح الجهاز فقط، فاحفظ نسخة بشكل دوري:
- **نسخة أمان:** على الموبايل تفتح قائمة المشاركة (Drive / واتساب / الإيميل)، وعلى الكمبيوتر تنزّل ملف `.json`
- **استرجاع:** من الملف أو من نص ملصوق
- **نسخ تلقائي:** نسخة يوميًا داخل المتصفح، وعلى كروم/إيدج للكمبيوتر يمكن ربط ملف يتحدّث أسبوعيًا
- تذكير تلقائي لو مرّ أكثر من أسبوع بدون نسخة

### التثبيت على الموبايل
- **أندرويد (كروم):** اضغط «تثبيت» في الإشعار الذي يظهر عند الفتح
- **آيفون (سفاري):** زر المشاركة ← «إضافة إلى الشاشة الرئيسية»

> التثبيت يحتاج رابط HTTPS.

### النشر على GitHub Pages
1. ارفع المشروع على مستودع GitHub (الملفات في الجذر)
2. **Settings ← Pages ← Source: GitHub Actions**
3. أي `git push` على `main` ينشر الموقع تلقائيًا، ويحدّث رقم الإصدار ورقم الكاش وحده (`.github/workflows/deploy.yml`)

لو أضفت ملفًا جديدًا (صورة أو خط) أضفه إلى سطر `cp` في ملف النشر، وإلا لن يُنشر.

### الملفات
| الملف | وظيفته |
|---|---|
| `index.html` | الصفحة |
| `app.js` | منطق التطبيق والترجمة |
| `styles.css` | التصميم |
| `sw.js` | العمل بدون إنترنت والتحديثات |
| `manifest.json` | بيانات التثبيت والأيقونات |
| `*.woff2` | خط Cairo |

### التشغيل محليًا
```
python3 -m http.server 8000
```
ثم افتح `http://localhost:8000`.
