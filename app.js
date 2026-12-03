'use strict';

/* رقم الإصدار — غيّره مع كل تحديث للصفحة */
const APP_VERSION = '1.33';
const STORAGE_KEY = 'loyaltyData';
const LEGACY_STORAGE_KEY = 'dodoLoyaltyData'; // مفتاح الاسم القديم — تُنقل منه البيانات مرة واحدة

let storeData = {
    settings: { target: 1000, nextCode: 100 },
    customers: []
};
let currentCustomerCode = null;

const $ = (id) => document.getElementById(id);

/* ---------- اللغة (عربي / إنجليزي) ---------- */
let lang = 'ar';
try { lang = localStorage.getItem('loyaltyLang') || 'ar'; } catch (err) { lang = 'ar'; }
if (lang !== 'en') lang = 'ar';

const STRINGS = {
    ar: {
        appName: 'نظام الولاء للعملاء', subtitle: 'برنامج الولاء والمكافآت',
        statCustomers: 'عميل', statSales: 'إجمالي المبيعات (ج.م)', statGifts: 'هدية تم استلامها',
        btnTarget: 'الهدف', btnExcel: 'إكسيل', btnBackup: 'نسخة أمان', btnRestore: 'استرجاع',
        searchPh: 'ابحث بالكود أو الاسم', sortNewest: 'الأحدث', sortHighest: 'الأكثر شراءً', sortLowest: 'الأقل شراءً',
        btnNewCustomer: 'إضافة عميل جديد', version: 'الإصدار',
        modalNewCustomer: 'عميل جديد 🎁', modalAddPurchase: 'إضافة مشتريات 🛒', modalEditCustomer: 'تعديل العميل ✏️',
        modalSettings: 'إعدادات المتجر ⚙️', historyTitle: 'سجل مشتريات:', confirmTitle: 'تأكيد',
        codeLabel: 'الكود:', customerLabel: 'العميل:', targetLabel: 'قيمة الهدف للهدية (ج.م):',
        namePh: 'اسم العميل...', amountPh: 'مبلغ المشتريات (ج.م)...', targetPh: 'مثلاً: 1000',
        save: 'حفظ', add: 'إضافة', cancel: 'إلغاء', close: 'إغلاق', confirm: 'تأكيد',
        totalLabel: 'إجمالي المشتريات:', targetWord: 'الهدف:', currency: 'ج.م',
        remaining: 'متبقي {x} ج.م للهدية', eligible: '🎉 يستحق الهدية',
        addPurchase: '+ مشتريات', history: 'السجل', edit: 'تعديل', redeem: 'استلام الهدية',
        tooltipEligible: 'يستحق الهدية', tooltipNotYet: 'لم يصل للهدف بعد',
        toastAdded: 'تمت إضافة العميل بنجاح', toastNeedName: 'يرجى إدخال اسم العميل!',
        toastAddedAmount: 'تمت إضافة {x} ج.م', toastEarned: '🎉 العميل {name} استحق الهدية!',
        toastRedeemed: 'تم استلام الهدية وبدأ دورة جديدة', toastEdited: 'تم التعديل بنجاح',
        toastDeleted: 'تم مسح العميل', toastSettings: 'تم تحديث الإعدادات',
        toastBackup: 'تم تنزيل النسخة الاحتياطية', toastExcel: 'تم تصدير ملف الإكسيل',
        toastRestored: 'تم استرجاع البيانات بنجاح!', toastInvalid: 'الملف غير صالح!', toastReadErr: 'خطأ في قراءة الملف!',
        toastRestoreEmpty: 'الصق نص النسخة أولاً.',
        restoreTitle: 'استعادة نسخة احتياطية', restoreHint: 'اختر ملف النسخة الاحتياطية، أو الصق نص الملف هنا.',
        restorePickFile: 'اختيار ملف النسخة', restorePastePh: 'الصق نص ملف النسخة هنا...', restoreFromText: 'استعادة من النص',
        toastNeedAmount: 'يرجى إدخال مبلغ صحيح!', toastNeedTarget: 'يرجى إدخال مبلغ صحيح للهدف!',
        toastLoadErr: 'تعذّرت قراءة البيانات المحفوظة — تم البدء ببيانات فارغة',
        toastSaveErr: 'تعذّر حفظ البيانات — قد تكون مساحة التخزين ممتلئة',
        toastBackupReminder: 'لم تحفظ نسخة أمان منذ أكثر من أسبوع — احفظ نسخة الآن.',
        undo: 'تراجع', toastCustomerRestored: 'تمت استعادة العميل', cancelPurchase: 'إلغاء',
        confirmCancelTitle: 'إلغاء عملية شراء', confirmCancelMsg: 'ستُحذف هذه العملية ({x} ج.م) وتُخصم من إجمالي العميل. هل تريد المتابعة؟',
        toastPurchaseCancelled: 'تم إلغاء عملية الشراء', toastPhoneTaken: 'رقم التليفون مسجل لعميل آخر',
        confirmRedeemTitle: 'استلام هدية',
        confirmRedeemMsg: 'هل تم تسليم الهدية للعميل؟ سيتم خصم قيمة الهدف من رصيده للبدء من جديد.',
        confirmDeleteTitle: 'مسح العميل',
        confirmDeleteMsg: 'هل أنت متأكد من مسح العميل صاحب الكود ({code})؟ سيتم فقدان كل بياناته.',
        confirmRestoreTitle: 'استرجاع نسخة',
        confirmRestoreMsg: 'هل أنت متأكد؟ سيتم مسح البيانات الحالية واستبدالها بالنسخة المسترجعة.',
        noHistory: 'لا توجد مشتريات مسجلة.', purchaseWord: 'مشتريات', giftNote: 'استلام هدية',
        emptyTitle: 'لا يوجد عملاء بعد 🎁', emptyHint: 'اضغط «إضافة عميل جديد» لبدء تسجيل العملاء.',
        emptySearchTitle: 'لا يوجد عملاء مطابقين للبحث.', emptySearchHint: 'جرّب كود أو اسم آخر.',
        updateMsg: '✨ وصل تحديث جديد للتطبيق', updateNow: 'تحديث الآن',
        phoneLabel: 'رقم التليفون (اختياري):', phonePh: '01xxxxxxxxx',
        btnBulk: 'رسالة جماعية', bulkTitle: 'رسالة جماعية 📣',
        bulkHint: 'اكتب الرسالة مرة واحدة، ثم أرسلها لكل عميل من زر الإرسال — أو انسخ كل الأرقام لقائمة بث في واتساب.',
        bulkMessageLabel: 'نص الرسالة:', bulkMessagePh: 'اكتب رسالة التحديث هنا...',
        bulkNameHint: 'اكتب {name} للاسم و{code} للكود، وسيُستبدلان لكل عميل.',
        copyNumbers: 'نسخ الأرقام',
        bulkBroadcastTip: 'للإرسال مرة واحدة للكل: في واتساب أنشئ قائمة بث وأضف الأرقام المنسوخة — تصل الرسالة فقط لمن حفظ رقم المتجر.',
        bulkCount: 'عدد العملاء الذين لديهم رقم تليفون: {x}',
        bulkNoPhones: 'لا يوجد عملاء لديهم رقم تليفون بعد. أضف الرقم عند إنشاء العميل أو من زر التعديل.',
        bulkSend: 'إرسال', bulkSent: 'تم ✓',
        toastNumbersCopied: 'تم نسخ الأرقام ({x})', toastNoMessage: 'اكتب الرسالة أولاً!',
        toastNoPhones: 'لا يوجد أرقام لنسخها', whatsappBtn: 'واتساب',
        toastPhoneInvalid: 'رقم التليفون غير صحيح',
        whatsappCodeMsg: 'أهلاً {name}! 👋 كود الولاء الخاص بك هو: {code} 🎁 يُرجى الاحتفاظ به لإظهاره عند الشراء.',
        themeToDark: 'التبديل إلى الوضع الداكن', themeToLight: 'التبديل إلى الوضع الفاتح',
        helpTitle: 'تعليمات الاستخدام', gotIt: 'فهمت',
        helpStep1: 'أضف عميلاً جديدًا من زر «إضافة عميل جديد» — يحصل كل عميل على كود تلقائي.',
        helpStep2: 'سجّل كل عملية شراء من زر «إضافة مشتريات» في كارت العميل.',
        helpStep3: 'عندما يصل إجمالي مشتريات العميل إلى الهدف (1000 ج.م افتراضيًا) يستحق هدية — ويمكن تغيير الهدف من زر ⚙️.',
        helpStep4: 'عند استلام الهدية اضغط «استلام الهدية» ليُخصم الهدف من الرصيد وتبدأ دورة جديدة.',
        helpStep5: 'احفظ نسخة أمان من البيانات من زر «نسخة أمان» أو صدّرها ملف إكسيل. تُحفظ باسم Loyalty_Backup.json — اختر «استبدال» عند الحفظ ليحلّ محل النسخة القديمة.',
        helpStep6: 'أرسل العروض لكل العملاء من «رسالة جماعية» (أو قائمة بث واتساب).',
        helpStep7: 'افتح «السجل» لرؤية مشتريات العميل وإلغاء أي عملية شراء خاطئة، ومن ✏️ عدّل بيانات العميل، ومن 🗑️ احذفه (ولو حذفته بالخطأ اضغط «تراجع»).',
        helpStep8: 'من «المبيعات» اعرض مبيعات أي يوم، ومن خانة البحث ابحث بالاسم أو الكود أو رقم التليفون ورتّب القائمة.',
        helpStep9: 'البيانات محفوظة على هذا الجهاز فقط — لو مُسحت بيانات المتصفح أو حُذف التطبيق تضيع. احفظ نسخة أمان كل أسبوع، وعند الحاجة استخدم «استرجاع».',
        helpStep10: 'ثبّت التطبيق على موبايلك: على أندرويد اضغط «تثبيت» في الإشعار، وعلى الآيفون اضغط المشاركة ثم «إضافة إلى الشاشة الرئيسية». ويمكن تغيير اللغة والوضع الداكن من أعلى الصفحة.',
        btnSales: 'المبيعات', salesTitle: 'مبيعات اليوم 📊',
        salesDateLabel: 'التاريخ:', salesTodayBtn: 'اليوم',
        salesDayTotal: 'مبيعات هذا اليوم', salesOps: '{x} عمليات شراء',
        salesEmptyDay: 'لا توجد مبيعات في هذا اليوم.',
        openingNote: 'رصيد سابق', toastCancelBlocked: 'لا يمكن إلغاء هذه العملية لأن العميل استلم هدية بعدها.',
        toastSynced: 'تم تحديث البيانات من نافذة أخرى', toastRestoreUndone: 'تم التراجع عن الاستعادة',
        autoTitle: 'النسخ التلقائي', autoLocalLabel: 'آخر نسخة تلقائية (داخل المتصفح)', autoPrevLabel: 'النسخة التي قبلها', autoRestoreBtn: 'استعادة',
        autoNone: 'لا توجد نسخة تلقائية بعد — تُحفظ تلقائيًا مرة يوميًا.', fileLinkBtn: 'ربط ملف للنسخة الأسبوعية', fileLinkedMsg: 'مربوط بملف يُستبدل كل أسبوع — آخر حفظ: {x}',
        fileNever: 'لم يُحفظ بعد', fileNoApi: 'الربط بملف متاح على كمبيوتر Chrome أو Edge فقط.', toastFileLinked: 'تم ربط الملف وحفظ أول نسخة',
        toastBackupAllow: 'موعد النسخة الأسبوعية — اسمح بالحفظ في الملف المربوط.', allow: 'سماح', toastAutoBackupDone: 'تم تحديث ملف النسخة الاحتياطية',
        shareNow: 'مشاركة الآن', installMsg: 'ثبّت التطبيق على موبايلك', giftBarTitle: '🎁 استحقوا الهدية ({x}) — اضغط على الاسم', installIos: 'لتثبيت التطبيق: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»', installBtn: 'تثبيت', toastShared: 'تمت مشاركة النسخة'
    },
    en: {
        appName: 'Customer Loyalty System', subtitle: 'Loyalty & Rewards Program',
        statCustomers: 'Customers', statSales: 'Total Sales (EGP)', statGifts: 'Gifts Redeemed',
        btnTarget: 'Target', btnExcel: 'Excel', btnBackup: 'Backup', btnRestore: 'Restore',
        searchPh: 'Search by code or name', sortNewest: 'Newest', sortHighest: 'Top Spenders', sortLowest: 'Lowest Spenders',
        btnNewCustomer: 'Add New Customer', version: 'Version',
        modalNewCustomer: 'New Customer 🎁', modalAddPurchase: 'Add Purchase 🛒', modalEditCustomer: 'Edit Customer ✏️',
        modalSettings: 'Store Settings ⚙️', historyTitle: 'Purchase History:', confirmTitle: 'Confirm',
        codeLabel: 'Code:', customerLabel: 'Customer:', targetLabel: 'Gift target value (EGP):',
        namePh: 'Customer name...', amountPh: 'Purchase amount (EGP)...', targetPh: 'Example: 1000',
        save: 'Save', add: 'Add', cancel: 'Cancel', close: 'Close', confirm: 'Confirm',
        totalLabel: 'Total Purchases:', targetWord: 'Target:', currency: 'EGP',
        remaining: '{x} EGP left for the gift', eligible: '🎉 Eligible for a gift',
        addPurchase: '+ Purchase', history: 'History', edit: 'Edit', redeem: 'Redeem Gift',
        tooltipEligible: 'Eligible for a gift', tooltipNotYet: 'Not eligible yet',
        toastAdded: 'Customer added successfully', toastNeedName: 'Please enter the customer name!',
        toastAddedAmount: 'Added {x} EGP', toastEarned: '🎉 Customer {name} earned a gift!',
        toastRedeemed: 'Gift redeemed — new cycle started', toastEdited: 'Updated successfully',
        toastDeleted: 'Customer deleted', toastSettings: 'Settings updated',
        toastBackup: 'Backup downloaded', toastExcel: 'Excel file exported',
        toastRestored: 'Data restored successfully!', toastInvalid: 'Invalid file!', toastReadErr: 'Error reading the file!',
        toastRestoreEmpty: 'Paste the backup text first.',
        restoreTitle: 'Restore Backup', restoreHint: 'Choose the backup file, or paste the file text here.',
        restorePickFile: 'Choose Backup File', restorePastePh: 'Paste the backup file text here...', restoreFromText: 'Restore from Text',
        toastNeedAmount: 'Please enter a valid amount!', toastNeedTarget: 'Please enter a valid target amount!',
        toastLoadErr: "Couldn't read saved data — started fresh",
        toastSaveErr: "Couldn't save data — storage may be full",
        toastBackupReminder: 'No backup in over a week — back up your data now.',
        undo: 'Undo', toastCustomerRestored: 'Customer restored', cancelPurchase: 'Cancel',
        confirmCancelTitle: 'Cancel Purchase', confirmCancelMsg: "This purchase ({x} EGP) will be removed and deducted from the customer's total. Continue?",
        toastPurchaseCancelled: 'Purchase cancelled', toastPhoneTaken: 'This phone number belongs to another customer',
        confirmRedeemTitle: 'Redeem Gift',
        confirmRedeemMsg: 'Has the gift been given? The target value will be deducted from the balance to start a new cycle.',
        confirmDeleteTitle: 'Delete Customer',
        confirmDeleteMsg: 'Are you sure you want to delete customer ({code})? All their data will be lost.',
        confirmRestoreTitle: 'Restore Backup',
        confirmRestoreMsg: 'Are you sure? Current data will be replaced by the backup.',
        noHistory: 'No purchases recorded.', purchaseWord: 'Purchase', giftNote: 'Gift redeemed',
        emptyTitle: 'No customers yet 🎁', emptyHint: 'Tap "Add New Customer" to start adding customers.',
        emptySearchTitle: 'No matching customers.', emptySearchHint: 'Try another code or name.',
        updateMsg: '✨ A new update is available', updateNow: 'Update Now',
        phoneLabel: 'Phone number (optional):', phonePh: '01xxxxxxxxx',
        btnBulk: 'Bulk Message', bulkTitle: 'Bulk Message 📣',
        bulkHint: 'Write the message once, then send it to each customer from their Send button — or copy all numbers for a WhatsApp broadcast list.',
        bulkMessageLabel: 'Message text:', bulkMessagePh: 'Write your update here...',
        bulkNameHint: 'Write {name} for the name and {code} for the code — both will be replaced for each customer.',
        copyNumbers: 'Copy Numbers',
        bulkBroadcastTip: 'To send to everyone at once: create a WhatsApp broadcast list and add the copied numbers — the message only reaches those who saved the store number.',
        bulkCount: 'Customers with a phone number: {x}',
        bulkNoPhones: 'No customers have a phone number yet. Add it when creating a customer or from the Edit button.',
        bulkSend: 'Send', bulkSent: 'Sent ✓',
        toastNumbersCopied: 'Numbers copied: {x}', toastNoMessage: 'Write the message first!',
        toastNoPhones: 'No numbers to copy', whatsappBtn: 'WhatsApp',
        toastPhoneInvalid: 'Invalid phone number',
        whatsappCodeMsg: 'Hello {name}! 👋 Your loyalty code is: {code} 🎁 Keep it to show it when you shop.',
        themeToDark: 'Switch to dark mode', themeToLight: 'Switch to light mode',
        helpTitle: 'How to use', gotIt: 'Got it',
        helpStep1: 'Add a new customer with "Add New Customer" — every customer gets an automatic code.',
        helpStep2: 'Record each purchase with "Add Purchase" on the customer\'s card.',
        helpStep3: 'When a customer\'s total reaches the target (1000 EGP by default) they earn a gift — change the target from ⚙️.',
        helpStep4: 'When the gift is given, tap "Redeem Gift" — the target is deducted and a new cycle starts.',
        helpStep5: 'Back up your data with "Backup" or export it to an Excel file. It is saved as Loyalty_Backup.json — choose \"Replace\" when saving so it replaces the old copy.',
        helpStep6: 'Send your offers to all customers from "Bulk Message" (or a WhatsApp Broadcast list).',
        helpStep7: 'Open "History" to see a customer\'s purchases and cancel a wrong one; use ✏️ to edit a customer and 🗑️ to delete (tap "Undo" if you delete by mistake).',
        helpStep8: 'Use "Sales" to see any day\'s sales, and the search box to find a customer by name, code or phone and sort the list.',
        helpStep9: 'Your data is stored on this device only — clearing browser data or removing the app erases it. Save a backup every week and use "Restore" when needed.',
        helpStep10: 'Install the app on your phone: on Android tap "Install" in the notification; on iPhone tap Share, then "Add to Home Screen". You can switch language and dark mode from the top of the page.',
        btnSales: 'Sales', salesTitle: 'Today\'s Sales 📊',
        salesDateLabel: 'Date:', salesTodayBtn: 'Today',
        salesDayTotal: 'Sales this day', salesOps: '{x} purchases',
        salesEmptyDay: 'No sales on this day.',
        openingNote: 'Opening balance', toastCancelBlocked: 'This purchase can\'t be cancelled because a gift was redeemed after it.',
        toastSynced: 'Data refreshed from another window', toastRestoreUndone: 'Restore undone',
        autoTitle: 'Automatic backups', autoLocalLabel: 'Latest automatic copy (in browser)', autoPrevLabel: 'Previous copy', autoRestoreBtn: 'Restore',
        autoNone: 'No automatic copy yet — saved automatically once a day.', fileLinkBtn: 'Link a file for weekly backup', fileLinkedMsg: 'Linked to a file replaced weekly — last saved: {x}',
        fileNever: 'not saved yet', fileNoApi: 'Linking a file works on desktop Chrome or Edge only.', toastFileLinked: 'File linked and first backup saved',
        toastBackupAllow: 'Weekly backup is due — allow saving to the linked file.', allow: 'Allow', toastAutoBackupDone: 'Backup file updated',
        shareNow: 'Share now', installMsg: 'Install the app on your phone', giftBarTitle: '🎁 Earned a gift ({x}) — tap a name', installIos: 'To install: tap the Share button, then "Add to Home Screen"', installBtn: 'Install', toastShared: 'Backup shared'
    }
};

function t(key, vars) {
    let str = (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.ar[key] || key;
    if (vars) {
        Object.keys(vars).forEach((k) => { str = str.split('{' + k + '}').join(String(vars[k])); });
    }
    return str;
}

function applyLanguage() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
    document.title = lang === 'en' ? 'Customer Loyalty System' : 'نظام الولاء للعملاء';
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder);
        if (!el.id || !document.querySelector('label[for="' + el.id + '"]')) el.setAttribute('aria-label', el.placeholder);
    });
    const langLabel = $('langLabel');
    if (langLabel) langLabel.textContent = lang === 'ar' ? 'EN' : 'عربي';
    const helpIco = $('helpIco');
    if (helpIco) helpIco.textContent = lang === 'ar' ? '؟' : '?';
    const langBtn = $('langBtn');
    if (langBtn) langBtn.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
    const sortLabelEl = $('sortLabel');
    if (sortLabelEl) sortLabelEl.textContent = sortKeyLabel(sortBy);
    closeSortMenu();
}

/* ---------- الوضع الداكن / الفاتح ---------- */
let theme = 'light';
try {
    const savedTheme = localStorage.getItem('loyaltyTheme');
    theme = savedTheme || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
} catch (err) { theme = 'light'; }
if (theme !== 'dark') theme = 'light';

function applyTheme() {
    document.documentElement.dataset.theme = theme;
    const icon = $('themeIcon');
    if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    const btn = $('themeBtn');
    if (btn) btn.setAttribute('aria-label', theme === 'dark' ? t('themeToLight') : t('themeToDark'));
}

/* ---------- أدوات مساعدة ---------- */
// حماية من حقن HTML: أي اسم عميل يُعرض كنص فقط، لا ككود
function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatNumber(n) {
    return Number(n).toLocaleString('en-US');
}

// تاريخ آمن لأسماء الملفات (YYYY-MM-DD) — التواريخ العربية فيها شرطات مائلة تكسر اسم الملف
function fileDate() {
    return todayKey(); // تاريخ محلي (وليس UTC)
}

function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- التنبيهات ---------- */
function showToast(message, type = 'success', action, sticky) {
    const container = $('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    const icon = document.createElement('span');
    icon.textContent = type === 'success' ? '✅' : '⚠️';
    const text = document.createElement('span');
    text.textContent = message;
    toast.append(icon, text);
    if (action) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'toast-action';
        btn.textContent = action.label;
        btn.addEventListener('click', () => { action.fn(); toast.remove(); });
        toast.append(btn);
    }
    if (sticky) {
        const x = document.createElement('button');
        x.type = 'button'; x.className = 'toast-action'; x.textContent = '✕';
        x.addEventListener('click', () => toast.remove());
        toast.append(x);
    }
    container.appendChild(toast);
    if (!sticky) setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, action ? 7000 : 3000);
}

/* ---------- تأكيد مخصص (بدل confirm) ---------- */
function showConfirm(title, message, onConfirm) {
    $('confirmTitle').textContent = title;
    $('confirmMessage').textContent = message;
    const btn = $('confirmBtnYes');
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', () => { onConfirm(); closeModal('modalConfirm'); });
    openModal('modalConfirm');
}

/* ---------- النوافذ المنبثقة ---------- */
let lastFocusedElement = null;
function openModal(id) {
    lastFocusedElement = document.activeElement;
    const modal = $(id);
    modal.classList.add('active');
    const input = modal.querySelector('input');
    if (input) setTimeout(() => input.focus(), 100);
}
function closeModal(id) {
    $(id).classList.remove('active');
    if (lastFocusedElement && lastFocusedElement.focus) lastFocusedElement.focus();
}
// الكيبورد: نقيس المساحة المرئية فعليًا حتى لا تختفي النافذة خلفه
if (window.visualViewport) {
    const vv = window.visualViewport, root = document.documentElement.style;
    const fit = () => { root.setProperty('--vvh', vv.height + 'px'); root.setProperty('--vvt', vv.offsetTop + 'px'); document.documentElement.classList.toggle('kb-open', window.innerHeight - vv.height > 120); };
    vv.addEventListener('resize', fit);
    vv.addEventListener('scroll', fit);
    fit();
}
document.addEventListener('focusin', (e) => {
    if (e.target.closest('.modal-content') && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) setTimeout(() => e.target.scrollIntoView({ block: 'center' }), 300);
});
// إغلاق بالضغط على الخلفية + زر Escape
document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal(overlay.id);
    });
});
document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach((m) => closeModal(m.id));
    }
    if (e.key === 'Enter') {
        const open = document.querySelector('.modal-overlay.active');
        if (open) {
            const confirmBtn = open.querySelector('.modal-confirm');
            if (confirmBtn && document.activeElement && document.activeElement.tagName === 'INPUT' && document.activeElement.type !== 'date' && document.activeElement.type !== 'file') {
                confirmBtn.click();
            }
        }
    }
});

/* ---------- تنظيف وتحقق من المدخلات ---------- */
const MAX_AMOUNT = 1e7;
const MAX_CUSTOMERS = 20000;
const MAX_HISTORY = 5000;
const MAX_RESTORE_SIZE = 5 * 1024 * 1024;
const REDEEM_NOTE = 'استلام هدية';

// الأرقام العربية/الفارسية ← لاتينية (٠١٢٣ ← 0123)
function normDigits(s) {
    return String(s == null ? '' : s)
        .replace(/[\u0660-\u0669]/g, (d) => d.charCodeAt(0) - 0x0660)
        .replace(/[\u06F0-\u06F9]/g, (d) => d.charCodeAt(0) - 0x06F0);
}
// تطبيع نص للبحث: أرقام لاتينية، بدون تشكيل/تطويل، توحيد الهمزات والتاء المربوطة والياء
function normText(s) {
    return normDigits(s).toLowerCase()
        .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
        .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
        .replace(/\u0649/g, '\u064A')
        .replace(/\u0629/g, '\u0647');
}
function cleanName(s) {
    return String(s == null ? '' : s).replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '').trim().slice(0, 40);
}
function cleanPhone(s) { return normDigits(s).replace(/[^0-9+]/g, '').slice(0, 15); }
function round2(n) { return Math.round(n * 100) / 100; }
// مبلغ صحيح موجب (يقبل الأرقام العربية و٫ و1,000) — وإلا NaN
function parseAmount(v) {
    let str = normDigits(v).replace(/\u066B/g, '.').replace(/\s/g, '');
    if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(str)) str = str.replace(/,/g, '');
    if (!/^\d+(\.\d+)?$/.test(str)) return NaN;
    const n = round2(parseFloat(str));
    return n > 0 && n <= MAX_AMOUNT ? n : NaN;
}
function cleanTarget(v) {
    const n = parseAmount(v);
    return isNaN(n) ? 1000 : n;
}
function isRedeem(h) { return !!h && (h.type === 'redeem' || h.note === REDEEM_NOTE); }
// الإجمالي يُحسب دائمًا من السجل (مصدر الحقيقة الوحيد)
function computeTotal(c) {
    return Math.max(0, round2((Array.isArray(c.history) ? c.history : []).reduce((s, h) => s + (Number(h && h.amount) || 0), 0)));
}

/* ---------- البيانات ---------- */
function sanitizeHistory(list) {
    if (!Array.isArray(list)) return [];
    const out = [];
    list.slice(-MAX_HISTORY).forEach((h) => {
        if (!h || typeof h !== 'object' || typeof h.date !== 'string') return;
        const d = new Date(h.date);
        let amount = round2(Number(h.amount));
        if (isNaN(d) || !isFinite(amount) || amount === 0 || Math.abs(amount) > MAX_AMOUNT) return;
        let type;
        if (isRedeem(h)) { type = 'redeem'; amount = -Math.abs(amount); }
        else if (h.type === 'opening' || amount < 0) type = 'opening';
        else type = 'purchase';
        const entry = { date: d.toISOString(), amount: amount, type: type };
        if (type === 'redeem') entry.note = REDEEM_NOTE;
        out.push(entry);
    });
    return out;
}

function sanitizeCustomers(list) {
    if (!Array.isArray(list)) return [];
    const rows = list.slice(0, MAX_CUSTOMERS).filter((c) => c && typeof c === 'object' && typeof c.name === 'string' && cleanName(c.name));
    const seen = new Set();
    const firstValid = rows.map((c) => {
        const ok = Number.isSafeInteger(c.code) && c.code > 0 && !seen.has(c.code);
        if (ok) seen.add(c.code);
        return ok;
    });
    let next = 1;
    seen.forEach((v) => { if (v >= next) next = v + 1; });
    return rows.map((c, i) => {
        const history = sanitizeHistory(c.history);
        const sum = round2(history.reduce((s, h) => s + h.amount, 0));
        let stored = Number(c.total);
        if (!isFinite(stored)) stored = sum;
        stored = round2(Math.min(Math.max(stored, 0), MAX_AMOUNT * 100));
        const diff = round2(stored - sum);
        // لو الرصيد المخزّن لا يطابق السجل (بيانات قديمة) نضيف «رصيد سابق» ليبقى الإجمالي كما هو
        if (Math.abs(diff) >= 0.01) history.unshift({ date: history.length ? history[0].date : new Date().toISOString(), amount: diff, type: 'opening' });
        return {
            code: firstValid[i] ? c.code : next++,
            name: cleanName(c.name),
            phone: cleanPhone(typeof c.phone === 'string' ? c.phone : ''),
            total: computeTotal({ history: history }),
            history: history
        };
    });
}

/* ---------- أرقام التليفون وواتساب ---------- */
// تطبيع الرقم لصيغة wa.me: إزالة كل شيء عدا الأرقام، و00 الدولية، و0 المصرية ← 20
function normalizePhone(phone) {
    let digits = normDigits(phone).replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.startsWith('0')) digits = '20' + digits.slice(1);
    return digits;
}

function waLink(phone, text) {
    const n = normalizePhone(phone);
    if (!n) return '';
    return 'https://wa.me/' + n + (text ? '?text=' + encodeURIComponent(text) : '');
}

// رقم صالح؟ (اختياري — لكن إن كُتب يجب أن يكون 9 أرقام على الأقل)
function isValidPhone(phone) {
    if (!phone) return true;
    const n = normDigits(phone).replace(/\D/g, '').length;
    return n >= 9 && n <= 15;
}

// يضمن أن الكود التالي أكبر من أي كود موجود (يمنع تكرار الأكواد بعد الاستعادة)
function fixNextCode() {
    const maxCode = storeData.customers.reduce((m, c) => Math.max(m, c.code), 0);
    if (storeData.settings.nextCode <= maxCode) storeData.settings.nextCode = maxCode + 1;
}

// نسخة خام احتياطية (للبيانات التالفة أو التي حُذف منها شيء) — نحتفظ بآخر 3 فقط
function keepRawCopy(raw, tag) {
    try {
        const prefix = STORAGE_KEY + '_' + tag + '_';
        localStorage.setItem(prefix + Date.now(), raw);
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.indexOf(prefix) === 0) keys.push(k);
        }
        keys.sort().slice(0, -3).forEach((k) => localStorage.removeItem(k));
    } catch (err) { /* تجاهل */ }
}
function saveSnapshot(tag) {
    try { localStorage.setItem('loyaltyData_snapshot', JSON.stringify({ ts: Date.now(), tag: tag, data: storeData })); } catch (err) { /* تجاهل */ }
}

function loadData() {
    let saved = null;
    try {
        saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) {
            // نقل بيانات الاسم القديم (Dodo) مرة واحدة دون فقدان أي عميل
            const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
            if (legacy) {
                saved = legacy;
                try { localStorage.setItem(STORAGE_KEY, legacy); } catch (err) { /* تجاهل */ }
            }
        }
        if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed && typeof parsed === 'object') {
                if (parsed.settings && typeof parsed.settings === 'object') {
                    const nc = Math.floor(Number(parsed.settings.nextCode));
                    storeData.settings = {
                        target: cleanTarget(parsed.settings.target),
                        nextCode: Number.isSafeInteger(nc) && nc > 0 ? nc : 100
                    };
                }
                storeData.customers = sanitizeCustomers(parsed.customers);
                if (Array.isArray(parsed.customers) && storeData.customers.length < parsed.customers.length) keepRawCopy(saved, 'dropped');
                fixNextCode();
            } else {
                keepRawCopy(saved, 'corrupt');
            }
        }
    } catch (err) {
        console.error('تعذّرت قراءة البيانات المحفوظة، سيتم البدء ببيانات فارغة:', err);
        // لا نترك الحفظ التالي يكتب فوق النسخة التالفة: نحتفظ بنسخة خام قابلة للإنقاذ
        if (saved) keepRawCopy(saved, 'corrupt');
        showToast(t('toastLoadErr'), 'error');
        storeData = { settings: { target: 1000, nextCode: 100 }, customers: [] };
    }
    renderCustomers();
}

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(storeData));
    } catch (err) {
        console.error('تعذّر حفظ البيانات:', err);
        showToast(t('toastSaveErr'), 'error');
    }
    renderCustomers();
}

/* ---------- الإحصائيات ---------- */
function renderStats() {
    // المبيعات = الرصيد الحالي + قيمة الهدايا المستلمة (الاستلام يخصم من الرصيد وليس تراجعًا في المبيعات)
    const redeemed = (c) => (Array.isArray(c.history) ? c.history : []).reduce((s, h) => s + (isRedeem(h) ? -Number(h.amount) : 0), 0);
    const totalSales = storeData.customers.reduce((sum, c) => sum + (Number(c.total) || 0) + redeemed(c), 0);
    const giftsRedeemed = storeData.customers.reduce((count, c) =>
        count + (Array.isArray(c.history) ? c.history.filter(isRedeem).length : 0), 0);
    $('statCustomers').textContent = formatNumber(storeData.customers.length);
    $('statSales').textContent = formatNumber(totalSales);
    $('statGifts').textContent = formatNumber(giftsRedeemed);
}

/* ---------- عرض العملاء ---------- */
function renderGiftBar() {
    const bar = $('giftBar');
    const target = storeData.settings.target;
    const winners = storeData.customers.filter((c) => (Number(c.total) || 0) >= target);
    bar.hidden = !winners.length;
    if (!winners.length) return;
    bar.innerHTML = '<div class="gift-bar-title">' + escapeHtml(t('giftBarTitle', { x: winners.length })) + '</div><div class="gift-chips">' +
        winners.map((c) => '<button type="button" class="gift-chip" data-code="' + c.code + '">' + escapeHtml(c.name) + '</button>').join('') + '</div>';
}
$('giftBar').addEventListener('click', (e) => {
    const chip = e.target.closest('.gift-chip');
    if (!chip) return;
    if ($('searchInput').value) { $('searchInput').value = ''; renderCustomers(); } // الكارت قد يكون مخفيًا بالبحث
    const card = $('cust-' + chip.dataset.code);
    if (!card) return;
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
});

function renderCustomers() {
    renderStats();
    renderGiftBar();
    const list = $('customersList');
    const searchQuery = normText($('searchInput').value).trim();
    const searchDigits = searchQuery.replace(/\D/g, '');
    const sortType = sortBy;
    $('searchClear').style.display = searchQuery ? 'block' : 'none';
    list.innerHTML = '';

    const filteredCustomers = storeData.customers.filter((c) =>
        c.code.toString().includes(searchQuery) || normText(c.name).includes(searchQuery) ||
        (searchDigits.length >= 3 && String(c.phone || '').replace(/\D/g, '').includes(searchDigits))
    );

    if (sortType === 'newest') filteredCustomers.sort((a, b) => b.code - a.code);
    if (sortType === 'highest') filteredCustomers.sort((a, b) => b.total - a.total);
    if (sortType === 'lowest') filteredCustomers.sort((a, b) => a.total - b.total);

    if (storeData.customers.length === 0) {
        list.innerHTML = '<div class="empty-state">' +
            '<p>' + escapeHtml(t('emptyTitle')) + '</p><small>' + escapeHtml(t('emptyHint')) + '</small></div>';
        return;
    }
    if (filteredCustomers.length === 0) {
        list.innerHTML = '<div class="empty-state">' +
            '<p>' + escapeHtml(t('emptySearchTitle')) + '</p><small>' + escapeHtml(t('emptySearchHint')) + '</small></div>';
        return;
    }

    filteredCustomers.forEach((customer) => {
        const target = storeData.settings.target;
        const total = Number(customer.total) || 0;
        const progressPercent = Math.min((total / target) * 100, 100);
        const isAchieved = total >= target;
        const remaining = Math.max(0, target - total);

        const card = document.createElement('div');
        card.className = 'customer-card' + (isAchieved ? ' achieved-card' : '');
        card.id = 'cust-' + customer.code;
        card.innerHTML =
            '<div class="customer-header">' +
                '<div class="customer-info">' +
                    '<h3>' + escapeHtml(customer.name) + '</h3>' +
                    '<div class="customer-code">CODE: ' + customer.code + '</div>' +
                    (customer.phone ? '<div class="customer-phone">📱 <span dir="ltr">' + escapeHtml(customer.phone) + '</span></div>' : '') +
                '</div>' +
                '<div class="reward-icon ' + (isAchieved ? 'achieved' : '') + '" title="' + escapeHtml(isAchieved ? t('tooltipEligible') : t('tooltipNotYet')) + '">🎁</div>' +
            '</div>' +
            '<div class="progress-container">' +
                '<div class="progress-text">' +
                    '<span>' + escapeHtml(t('totalLabel')) + '</span>' +
                    '<span class="total">' + formatNumber(total) + ' <span style="font-size:14px; color:var(--text-muted);">' + escapeHtml(t('currency')) + '</span></span>' +
                '</div>' +
                '<div class="progress-bar-bg"><div class="progress-bar-fill" style="width: ' + progressPercent + '%;"></div></div>' +
                '<div class="target-label">' +
                    '<span>' + escapeHtml(t('targetWord')) + ' ' + formatNumber(target) + ' ' + escapeHtml(t('currency')) + '</span>' +
                    '<span class="remaining-chip ' + (isAchieved ? 'done' : '') + '">' +
                        (isAchieved ? escapeHtml(t('eligible')) : escapeHtml(t('remaining', { x: formatNumber(remaining) }))) +
                    '</span>' +
                    '<span>' + Math.round(progressPercent) + '%</span>' +
                '</div>' +
            '</div>' +
            '<div class="customer-actions">' +
                '<button type="button" class="btn-action btn-add-purchase" data-action="add" data-code="' + customer.code + '"><span class="btn-ico">🛒</span> ' + escapeHtml(t('addPurchase')) + '</button>' +
                '<button type="button" class="btn-action btn-history" data-action="history" data-code="' + customer.code + '"><span class="btn-ico">📄</span> ' + escapeHtml(t('history')) + '</button>' +
                '<button type="button" class="btn-action btn-edit" data-action="edit" data-code="' + customer.code + '"><span class="btn-ico">✏️</span> ' + escapeHtml(t('edit')) + '</button>' +
                '<button type="button" class="btn-action btn-delete" data-action="delete" data-code="' + customer.code + '" aria-label="' + escapeHtml(t('confirmDeleteTitle')) + '"><span class="btn-ico">🗑️</span></button>' +
                (customer.phone ? '<button type="button" class="btn-action btn-whatsapp" data-action="whatsapp" data-code="' + customer.code + '"><span class="btn-ico">💬</span> ' + escapeHtml(t('whatsappBtn')) + '</button>' : '') +
                (isAchieved ? '<button type="button" class="btn-action btn-redeem" data-action="redeem" data-code="' + customer.code + '"><span class="btn-ico">🎁</span> ' + escapeHtml(t('redeem')) + '</button>' : '') +
            '</div>';
        list.appendChild(card);
    });
}

// تفويض أحداث أزرار الكروت: الكود فقط في البيانات، والاسم يُقرأ من البيانات وقت التنفيذ
// (هذا يمنع كسر الصفحة لو احتوى اسم العميل على علامات تنصيص أو رموز)
$('customersList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const code = Number(btn.dataset.code);
    const action = btn.dataset.action;
    if (action === 'add') openAddPurchase(code);
    else if (action === 'history') openHistory(code);
    else if (action === 'edit') openEditCustomer(code);
    else if (action === 'delete') deleteCustomer(code);
    else if (action === 'redeem') redeemGift(code);
    else if (action === 'whatsapp') {
        const customer = findCustomer(code);
        if (customer && customer.phone) {
            const text = t('whatsappCodeMsg').split('{name}').join(customer.name).split('{code}').join(String(customer.code));
            window.open(waLink(customer.phone, text), '_blank', 'noopener');
        }
    }
});

/* ---------- العمليات ---------- */
function findCustomer(code) {
    return storeData.customers.find((c) => c.code === code);
}

function openNewCustomerModal() {
    $('newCodeDisplay').textContent = storeData.settings.nextCode;
    $('newCustomerName').value = '';
    $('newCustomerPhone').value = '';
    openModal('modalNewCustomer');
}

function phoneTaken(phone, exceptCode) {
    const n = normalizePhone(phone);
    return !!n && storeData.customers.some((c) => c.code !== exceptCode && normalizePhone(c.phone) === n);
}

function confirmNewCustomer() {
    const name = cleanName($('newCustomerName').value);
    if (!name) return showToast(t('toastNeedName'), 'error');
    const phone = cleanPhone($('newCustomerPhone').value);
    if (!isValidPhone(phone)) return showToast(t('toastPhoneInvalid'), 'error');
    if (phoneTaken(phone)) return showToast(t('toastPhoneTaken'), 'error');

    const newCode = storeData.settings.nextCode;
    storeData.customers.push({ code: newCode, name: name, phone: phone, total: 0, history: [] });
    storeData.settings.nextCode++;
    saveData();
    closeModal('modalNewCustomer');
    showToast(t('toastAdded'));
}

function openAddPurchase(code) {
    const customer = findCustomer(code);
    if (!customer) return;
    currentCustomerCode = code;
    $('purchaseCustomerName').textContent = customer.name;
    $('purchaseAmount').value = '';
    openModal('modalAddPurchase');
}

function confirmAddPurchase() {
    const amount = parseAmount($('purchaseAmount').value);
    if (isNaN(amount) || amount <= 0) return showToast(t('toastNeedAmount'), 'error');

    const customer = findCustomer(currentCustomerCode);
    if (!customer) return;
    const before = Number(customer.total) || 0;
    if (!Array.isArray(customer.history)) customer.history = [];
    customer.history.push({ date: new Date().toISOString(), amount: amount, type: 'purchase' });
    customer.total = computeTotal(customer);
    const isNewAchievement = customer.total >= storeData.settings.target && before < storeData.settings.target;

    saveData();
    closeModal('modalAddPurchase');
    showToast(t('toastAddedAmount', { x: formatNumber(amount) }));
    if (isNewAchievement) {
        setTimeout(() => showToast(t('toastEarned', { name: customer.name }), 'success'), 500);
    }
}

// استلام الهدية (خصم الهدف)
function redeemGift(code) {
    showConfirm(t('confirmRedeemTitle'), t('confirmRedeemMsg'), () => {
        const customer = findCustomer(code);
        const target = storeData.settings.target;
        // تحقق وقت التنفيذ (قد تتغير البيانات من نافذة أخرى)
        if (customer && (Number(customer.total) || 0) >= target) {
            if (!Array.isArray(customer.history)) customer.history = [];
            customer.history.push({ date: new Date().toISOString(), amount: -target, type: 'redeem', note: REDEEM_NOTE });
            customer.total = computeTotal(customer);
            saveData();
            showToast(t('toastRedeemed'));
        }
    });
}

function openHistory(code) {
    const customer = findCustomer(code);
    if (!customer) return;
    $('historyCustomerName').textContent = customer.name;
    const list = $('historyList');
    list.innerHTML = '';

    if (!Array.isArray(customer.history) || customer.history.length === 0) {
        list.innerHTML = '<li style="text-align:center; padding:20px; color:var(--text-muted);">' + escapeHtml(t('noHistory')) + '</li>';
    } else {
        customer.history.map((h, i) => ({ h, i })).reverse().forEach(({ h, i }) => {
            const d = new Date(h.date);
            const locale = lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn';
            const dateStr = d.toLocaleDateString(locale) + ' ' + d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
            const isNegative = Number(h.amount) < 0;
            const amountStr = formatNumber(Math.abs(Number(h.amount) || 0));

            const li = document.createElement('li');
            li.className = 'history-item';
            const left = document.createElement('div');
            left.style.cssText = 'display:flex; flex-direction:column;';
            const note = document.createElement('span');
            note.textContent = isRedeem(h) ? t('giftNote') : (h.type === 'opening' ? t('openingNote') : t('purchaseWord'));
            const date = document.createElement('span');
            date.className = 'date';
            date.textContent = dateStr;
            left.append(note, date);
            const amount = document.createElement('span');
            amount.className = 'amount';
            amount.style.color = isNegative ? 'var(--danger)' : 'var(--success)';
            amount.textContent = (isNegative ? '- ' : '+ ') + amountStr + ' ' + t('currency');
            li.append(left, amount);
            if (h.type === 'purchase') {
                const cancel = document.createElement('button');
                cancel.type = 'button';
                cancel.className = 'history-cancel';
                cancel.textContent = t('cancelPurchase');
                cancel.addEventListener('click', () => cancelPurchase(code, i));
                li.append(cancel);
            }
            list.appendChild(li);
        });
    }
    openModal('modalHistory');
}

/* ---------- تقرير مبيعات اليوم ---------- */
function opsText(n) {
    if (lang === 'en') return n === 1 ? '1 purchase' : n + ' purchases';
    if (n === 1) return 'عملية شراء واحدة';
    if (n === 2) return 'عمليتا شراء';
    return n + (n >= 3 && n <= 10 ? ' عمليات شراء' : ' عملية شراء');
}
function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function openSales(dateKey) {
    const key = dateKey || todayKey();
    $('salesDate').value = key;
    const list = $('salesList');
    const summary = $('salesSummary');
    // مشتريات هذا اليوم فقط (المبالغ الموجبة — استلام الهدية ليس مبيعات)
    const items = [];
    storeData.customers.forEach((c) => {
        (Array.isArray(c.history) ? c.history : []).forEach((h) => {
            const amount = Number(h.amount) || 0;
            if (h.type !== 'purchase' || amount <= 0) return;
            const d = new Date(h.date);
            if (isNaN(d)) return;
            const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
            if (k === key) items.push({ customer: c.name, amount: amount, date: d });
        });
    });
    items.sort((a, b) => b.date - a.date); // الأحدث أولاً
    const total = items.reduce((s, it) => s + it.amount, 0);
    const locale = lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn';
    const dateObj = new Date(key + 'T12:00:00'); // الظهر لتفادي إزاحة المنطقة الزمنية
    const dateStr = dateObj.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    summary.innerHTML =
        '<div class="sales-total-label">' + escapeHtml(dateStr) + '</div>' +
        '<div class="sales-total">' + formatNumber(total) + ' ' + escapeHtml(t('currency')) + '</div>' +
        '<div class="sales-meta">' + escapeHtml(t('salesDayTotal')) + ' • ' + escapeHtml(opsText(items.length)) + '</div>';

    list.innerHTML = '';
    if (items.length === 0) {
        const li = document.createElement('li');
        li.className = 'sales-empty';
        li.textContent = t('salesEmptyDay');
        list.appendChild(li);
    } else {
        items.forEach((it) => {
            const timeStr = it.date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
            const li = document.createElement('li');
            const nameEl = document.createElement('span');
            nameEl.className = 'sales-date';
            nameEl.textContent = it.customer;
            const timeEl = document.createElement('span');
            timeEl.className = 'sales-count';
            timeEl.textContent = timeStr;
            const amountEl = document.createElement('span');
            amountEl.className = 'sales-amount';
            amountEl.textContent = formatNumber(it.amount) + ' ' + t('currency');
            li.append(nameEl, timeEl, amountEl);
            list.appendChild(li);
        });
    }
    openModal('modalSales');
}

function cancelPurchase(code, index) {
    const customer = findCustomer(code);
    const entry = customer && customer.history[index];
    if (!entry || entry.type !== 'purchase') return;
    // الإلغاء ممنوع لو الرصيد سينزل تحت الصفر في أي نقطة لاحقة (مثلاً بعد استلام هدية)
    let run = 0;
    const ok = customer.history.filter((_, i) => i !== index).every((h) => { run += Number(h.amount) || 0; return run >= -0.005; });
    if (!ok) return showToast(t('toastCancelBlocked'), 'error');
    showConfirm(t('confirmCancelTitle'), t('confirmCancelMsg', { x: formatNumber(entry.amount) }), () => {
        const i = customer.history.indexOf(entry);
        if (i === -1) return;
        customer.history.splice(i, 1);
        customer.total = computeTotal(customer);
        saveData();
        closeModal('modalHistory');
        showToast(t('toastPurchaseCancelled'));
    });
}

function openEditCustomer(code) {
    const customer = findCustomer(code);
    if (!customer) return;
    currentCustomerCode = code;
    $('editCustomerName').value = customer.name;
    $('editCustomerPhone').value = customer.phone || '';
    openModal('modalEditCustomer');
}

function confirmEditCustomer() {
    const newName = cleanName($('editCustomerName').value);
    if (!newName) return showToast(t('toastNeedName'), 'error');
    const newPhone = cleanPhone($('editCustomerPhone').value);
    if (!isValidPhone(newPhone)) return showToast(t('toastPhoneInvalid'), 'error');
    if (phoneTaken(newPhone, currentCustomerCode)) return showToast(t('toastPhoneTaken'), 'error');

    const customer = findCustomer(currentCustomerCode);
    if (customer) {
        customer.name = newName;
        customer.phone = newPhone;
        saveData();
        closeModal('modalEditCustomer');
        showToast(t('toastEdited'));
    }
}

function deleteCustomer(code) {
    showConfirm(t('confirmDeleteTitle'), t('confirmDeleteMsg', { code: code }), () => {
        const removed = findCustomer(code);
        storeData.customers = storeData.customers.filter((c) => c.code !== code);
        saveData();
        showToast(t('toastDeleted'), 'success', removed && { label: t('undo'), fn: () => {
            if (findCustomer(removed.code)) return;
            storeData.customers.push(removed);
            saveData();
            showToast(t('toastCustomerRestored'));
        } });
    });
}

function openSettingsModal() {
    $('targetAmountInput').value = storeData.settings.target;
    openModal('modalSettings');
}

function confirmSettings() {
    const newTarget = parseAmount($('targetAmountInput').value);
    if (isNaN(newTarget) || newTarget <= 0) return showToast(t('toastNeedTarget'), 'error');

    storeData.settings.target = newTarget;
    saveData();
    closeModal('modalSettings');
    showToast(t('toastSettings'));
}

/* ---------- النسخ والتصدير ---------- */
function exportData() {
    downloadFile(
        'Loyalty_Backup.json',
        JSON.stringify(backupPayload(), null, 2),
        'application/json'
    );
    try { localStorage.setItem('loyaltyLastBackup', String(Date.now())); } catch (err) { /* تجاهل */ }
    showToast(t('toastBackup'));
}

function csvField(value) {
    let v = String(value);
    if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; // حماية من حقن الصيغ في الإكسيل
    return '"' + v.replace(/"/g, '""') + '"';
}
// الرقم كنص حتى لا يحذف الإكسيل الصفر الأول
function csvPhone(value) {
    return value ? '"=""' + String(value).replace(/[^0-9+]/g, '') + '"""' : '""';
}

function exportToExcel() {
    let csvContent = '\uFEFF'; // لدعم اللغة العربية في الإكسيل
    csvContent += 'الكود,الاسم,رقم التليفون,إجمالي المشتريات,عدد الزيارات\n';

    storeData.customers.forEach((c) => {
        csvContent += [
            c.code,
            csvField(c.name),
            csvPhone(c.phone),
            Number(c.total) || 0,
            Array.isArray(c.history) ? c.history.filter((h) => h && h.type === 'purchase').length : 0
        ].join(',') + '\n';
    });

    downloadFile('Loyalty_Customers_' + fileDate() + '.csv', csvContent, 'text/csv;charset=utf-8;');
    showToast(t('toastExcel'));
}

/* ---------- الاستعادة: من ملف أو من نص ملصوق ---------- */
function validateRestoreData(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
    if (data.app !== undefined && data.app !== 'loyalty') return false;
    if (!data.settings || typeof data.settings !== 'object' || !Array.isArray(data.customers)) return false;
    // لو الملف فيه عملاء ولا يوجد ولا واحد صالح فهو ملف غير صالح
    return data.customers.length === 0 || sanitizeCustomers(data.customers).length > 0;
}
function applyRestore(importedData) {
    showConfirm(t('confirmRestoreTitle'), t('confirmRestoreMsg'), () => {
        const prev = JSON.parse(JSON.stringify(storeData));
        saveSnapshot('pre-restore'); // نسخة أمان من البيانات الحالية قبل الاستبدال
        const nc = Math.floor(Number(importedData.settings.nextCode));
        storeData = {
            settings: { target: cleanTarget(importedData.settings.target), nextCode: Number.isSafeInteger(nc) && nc > 0 ? nc : 100 },
            customers: sanitizeCustomers(importedData.customers)
        };
        fixNextCode();
        saveData();
        showToast(t('toastRestored'), 'success', { label: t('undo'), fn: () => {
            storeData = prev;
            saveData();
            showToast(t('toastRestoreUndone'));
        } });
    });
}
function handleRestoreText(text) {
    if (String(text).length > MAX_RESTORE_SIZE) return showToast(t('toastInvalid'), 'error');
    try {
        const importedData = JSON.parse(text);
        if (validateRestoreData(importedData)) {
            closeModal('modalRestore');
            applyRestore(importedData);
        } else {
            showToast(t('toastInvalid'), 'error');
        }
    } catch (err) {
        showToast(t('toastReadErr'), 'error');
    }
}
function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > MAX_RESTORE_SIZE) {
        event.target.value = '';
        return showToast(t('toastInvalid'), 'error');
    }
    const reader = new FileReader();
    reader.onload = function (e) { handleRestoreText(e.target.result); };
    reader.onerror = function () { showToast(t('toastReadErr'), 'error'); };
    reader.readAsText(file);
    event.target.value = ''; // تفريغ الحقل
}
function restoreFromText() {
    const text = $('restoreText').value.trim();
    if (!text) { showToast(t('toastRestoreEmpty'), 'error'); return; }
    handleRestoreText(text);
}

/* ---------- الرسالة الجماعية ---------- */
function customersWithPhones() {
    return storeData.customers.filter((c) => normalizePhone(c.phone));
}

function openBulkModal() {
    $('bulkMessage').value = '';
    renderBulkList();
    openModal('modalBulk');
}

function renderBulkList() {
    const list = $('bulkList');
    const count = $('bulkCount');
    const withPhones = customersWithPhones();
    count.textContent = withPhones.length ? t('bulkCount', { x: withPhones.length }) : '';
    list.innerHTML = '';
    if (!withPhones.length) {
        const li = document.createElement('li');
        li.style.cssText = 'text-align:center; padding:16px; color:var(--text-muted);';
        li.textContent = t('bulkNoPhones');
        list.appendChild(li);
        return;
    }
    withPhones.forEach((c) => {
        const li = document.createElement('li');
        li.className = 'bulk-item';
        const info = document.createElement('div');
        const name = document.createElement('span');
        name.textContent = c.name;
        const phone = document.createElement('span');
        phone.dir = 'ltr';
        phone.style.cssText = 'color:var(--text-muted); font-size:12px; display:block;';
        phone.textContent = c.phone;
        info.append(name, phone);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bulk-send';
        btn.textContent = t('bulkSend');
        btn.addEventListener('click', () => {
            const msg = $('bulkMessage').value.trim();
            if (!msg) return showToast(t('toastNoMessage'), 'error');
            const text = msg.split('{name}').join(c.name).split('{code}').join(String(c.code));
            window.open(waLink(c.phone, text), '_blank', 'noopener');
            btn.textContent = t('bulkSent');
            btn.classList.add('sent');
            btn.disabled = true;
        });
        li.append(info, btn);
        list.appendChild(li);
    });
}

function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (err) { showToast(t('toastReadErr'), 'error'); }
    ta.remove();
}

function copyAllNumbers() {
    const nums = customersWithPhones().map((c) => normalizePhone(c.phone));
    if (!nums.length) return showToast(t('toastNoPhones'), 'error');
    const text = nums.join('\n');
    const done = () => showToast(t('toastNumbersCopied', { x: nums.length }));
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
        fallbackCopy(text, done);
    }
}

/* ---------- صور الهيدر (بدون أكواد مضمّنة في HTML) ---------- */
(function setupHeaderImages() {
    const headerPhoto = $('headerPhoto');
    const fallback = $('headerFallback');
    if (headerPhoto && fallback) {
        // لو وُجد ملف header.png بجانب الصفحة يغطي الهيدر، وإلا يظهر التصميم الافتراضي
        headerPhoto.addEventListener('load', () => {
            headerPhoto.style.display = 'block';
            fallback.style.display = 'none';
        });
        headerPhoto.addEventListener('error', () => {
            headerPhoto.style.display = 'none';
            fallback.style.display = 'flex';
        });
    }
    const dogImg = $('dogImg');
    if (dogImg) {
        dogImg.addEventListener('error', () => {
            const wrap = dogImg.closest('.dog-mascot');
            if (wrap) wrap.style.display = 'none';
        });
    }
})();

/* ---------- ربط الأحداث ---------- */
$('themeBtn').addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('loyaltyTheme', theme); } catch (err) { /* تجاهل */ }
    applyTheme();
});
$('langBtn').addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    try { localStorage.setItem('loyaltyLang', lang); } catch (err) { /* تجاهل */ }
    applyLanguage();
    renderCustomers();
});
$('btnBulkMessage').addEventListener('click', openBulkModal);
$('btnSales').addEventListener('click', () => openSales());
$('salesDate').addEventListener('change', () => openSales($('salesDate').value));
$('btnSalesToday').addEventListener('click', () => openSales());
$('btnHelp').addEventListener('click', () => openModal('modalHelp'));
$('btnCopyNumbers').addEventListener('click', copyAllNumbers);
$('btnSettings').addEventListener('click', openSettingsModal);
$('btnExportExcel').addEventListener('click', exportToExcel);
$('btnExportData').addEventListener('click', () => (isTouchDevice ? shareBackup() : exportData()));
$('btnImportData').addEventListener('click', () => { renderAutoBox(); openModal('modalRestore'); });
$('btnRestoreFromText').addEventListener('click', restoreFromText);
$('importFile').addEventListener('change', importData);
$('btnNewCustomer').addEventListener('click', openNewCustomerModal);
$('btnConfirmNewCustomer').addEventListener('click', confirmNewCustomer);
$('btnConfirmAddPurchase').addEventListener('click', confirmAddPurchase);
$('btnConfirmEditCustomer').addEventListener('click', confirmEditCustomer);
$('btnConfirmSettings').addEventListener('click', confirmSettings);
let searchTimer;
$('searchInput').addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(renderCustomers, 150); });

/* ---------- قائمة الترتيب المخصصة ---------- */
let sortBy = 'newest';
function sortKeyLabel(value) {
    return t('sort' + value.charAt(0).toUpperCase() + value.slice(1));
}
function closeSortMenu() {
    const menu = $('sortMenu');
    const btn = $('sortBtn');
    if (menu) menu.hidden = true;
    if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.classList.remove('open'); }
}
function setSort(value) {
    sortBy = value;
    const label = $('sortLabel');
    if (label) label.textContent = sortKeyLabel(value);
    const menu = $('sortMenu');
    if (menu) {
        menu.querySelectorAll('[data-sort]').forEach((opt) => {
            const active = opt.dataset.sort === value;
            opt.classList.toggle('active', active);
            opt.setAttribute('aria-selected', active ? 'true' : 'false');
        });
    }
    renderCustomers();
}
$('sortBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    const menu = $('sortMenu');
    const btn = $('sortBtn');
    const willOpen = menu.hidden;
    menu.hidden = !willOpen;
    btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    btn.classList.toggle('open', willOpen);
});
$('sortMenu').querySelectorAll('[data-sort]').forEach((opt) => {
    opt.addEventListener('click', () => {
        setSort(opt.dataset.sort);
        closeSortMenu();
    });
});
document.addEventListener('click', (e) => {
    const menu = $('sortMenu');
    if (menu && !menu.hidden && !e.target.closest('.sort-box')) closeSortMenu();
});
document.addEventListener('keydown', (e) => {
    const menu = $('sortMenu');
    if (e.key === 'Escape' && menu && !menu.hidden) {
        closeSortMenu();
        $('sortBtn').focus();
    }
});
$('searchClear').addEventListener('click', () => {
    $('searchInput').value = '';
    renderCustomers();
    $('searchInput').focus();
});

/* ---------- التحديثات: وصول التحديث لمن ثبّت التطبيق ---------- */
function showUpdateBanner() {
    const banner = $('updateBanner');
    if (banner) banner.classList.add('show');
}
const btnUpdateNow = $('btnUpdateNow');
if (btnUpdateNow) {
    btnUpdateNow.addEventListener('click', () => location.reload());
}

/* Service Worker: يشغّل الصفحة دون اتصال، ويجلب أحدث نسخة عند كل فتح (أونلاين) */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').then((registration) => {
            // عند تثبيت نسخة جديدة من الـ Service Worker: أظهر شريط التحديث
            registration.addEventListener('updatefound', () => {
                const newWorker = registration.installing;
                if (!newWorker) return;
                newWorker.addEventListener('statechange', () => {
                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        showUpdateBanner();
                    }
                });
            });
            // افحص وجود تحديث عند فتح التطبيق أو العودة إليه، وكل ساعة أثناء الفتح
            const checkUpdate = () => registration.update().catch(() => {});
            document.addEventListener('visibilitychange', () => {
                if (!document.hidden) checkUpdate();
            });
            window.addEventListener('focus', checkUpdate);
            setInterval(checkUpdate, 60 * 60 * 1000);
        }).catch((err) => {
            console.log('Service Worker غير متاح:', err);
        });
    });
    // نسخة جديدة من الـ Service Worker استلمت التحكم: أظهر شريط التحديث
    let refreshing = false;
    const hadController = !!navigator.serviceWorker.controller; // أول تثبيت لا يُظهر شريط التحديث
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || refreshing) return;
        refreshing = true;
        showUpdateBanner();
    });
}

/* ---------- تشغيل ---------- */
const appVersionEl = $('appVersion');
if (appVersionEl) appVersionEl.textContent = APP_VERSION;
applyLanguage();
applyTheme();
loadData();

/* تعديل من نافذة/تاب آخر: أعد التحميل بدل ما نكتب فوقه ونضيّع التغييرات */
window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY || e.newValue === null) return;
    loadData();
    showToast(t('toastSynced'));
});
/* اطلب تخزينًا دائمًا حتى لا يمسح المتصفح البيانات عند ضيق المساحة */
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});


/* ---------- النسخ الاحتياطي التلقائي ----------
   1) داخل المتصفح (IndexedDB): نسخة يوميًا تحل محل القديمة (نحتفظ بنسختين فقط) — تحمي من الأخطاء والحذف
   2) ملف على الكمبيوتر (Chrome/Edge): تربطه مرة واحدة ويُستبدل كل أسبوع بنفس الملف — ممكن تضعه في مجلد Drive/OneDrive */
const AUTO_LOCAL_DAYS = 1, AUTO_FILE_DAYS = 7, DAY_MS = 864e5;
const hasFileApi = 'showSaveFilePicker' in window;
function backupPayload() {
    return Object.assign({ app: 'loyalty', version: APP_VERSION, exportedAt: new Date().toISOString() }, storeData);
}
function idb() {
    return new Promise((res, rej) => {
        const r = indexedDB.open('loyaltyBackup', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('kv');
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
    });
}
function idbGet(k) {
    return idb().then((db) => new Promise((res, rej) => {
        const q = db.transaction('kv').objectStore('kv').get(k);
        q.onsuccess = () => res(q.result);
        q.onerror = () => rej(q.error);
    }));
}
function idbSet(k, v) {
    return idb().then((db) => new Promise((res, rej) => {
        const tx = db.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(v, k);
        tx.oncomplete = () => res();
        tx.onerror = () => rej(tx.error);
    }));
}
async function autoLocalBackup() {
    try {
        if (!storeData.customers.length) return; // لا نستبدل نسخة سليمة بنسخة فاضية
        const cur = await idbGet('auto');
        if (cur && Date.now() - cur.ts < AUTO_LOCAL_DAYS * DAY_MS) return;
        if (cur) await idbSet('auto_prev', cur);
        await idbSet('auto', { ts: Date.now(), count: storeData.customers.length, data: JSON.stringify(backupPayload()) });
    } catch (err) { /* التخزين غير متاح — تجاهل */ }
}
async function writeBackupFile(handle) {
    const w = await handle.createWritable();
    await w.write(JSON.stringify(backupPayload(), null, 2));
    await w.close();
    try {
        localStorage.setItem('loyaltyLastFileBackup', String(Date.now()));
        localStorage.setItem('loyaltyLastBackup', String(Date.now()));
    } catch (err) { /* تجاهل */ }
}
async function linkBackupFile() {
    try {
        const handle = await window.showSaveFilePicker({ suggestedName: 'Loyalty_Backup.json', types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }] });
        await idbSet('fileHandle', handle);
        try { localStorage.setItem('loyaltyFileLinked', '1'); } catch (err) { /* تجاهل */ }
        await writeBackupFile(handle);
        showToast(t('toastFileLinked'));
        renderAutoBox();
    } catch (err) {
        if (!err || err.name !== 'AbortError') showToast(t('toastSaveErr'), 'error');
    }
}
async function autoFileBackup(fromClick) {
    if (!hasFileApi) return;
    try {
        const handle = await idbGet('fileHandle');
        if (!handle || !storeData.customers.length) return;
        const last = Number(localStorage.getItem('loyaltyLastFileBackup')) || 0;
        if (!fromClick && Date.now() - last < AUTO_FILE_DAYS * DAY_MS) return;
        let perm = await handle.queryPermission({ mode: 'readwrite' });
        if (perm !== 'granted') {
            if (!fromClick) return showToast(t('toastBackupAllow'), 'error', { label: t('allow'), fn: () => autoFileBackup(true) });
            perm = await handle.requestPermission({ mode: 'readwrite' });
            if (perm !== 'granted') return;
        }
        await writeBackupFile(handle);
        showToast(t('toastAutoBackupDone'));
    } catch (err) { console.error('Auto backup failed:', err); }
}
async function renderAutoBox() {
    const box = $('autoBackupBox');
    if (!box) return;
    box.textContent = '';
    const locale = lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn';
    const title = document.createElement('div');
    title.className = 'modal-field-label';
    title.textContent = t('autoTitle');
    const ul = document.createElement('ul');
    ul.className = 'bulk-list';
    let any = false;
    for (const [key, label] of [['auto', 'autoLocalLabel'], ['auto_prev', 'autoPrevLabel']]) {
        let e = null;
        try { e = await idbGet(key); } catch (err) { /* تجاهل */ }
        if (!e) continue;
        any = true;
        const li = document.createElement('li');
        li.className = 'bulk-item';
        const info = document.createElement('div');
        const a = document.createElement('span');
        a.textContent = t(label);
        const b = document.createElement('span');
        b.style.cssText = 'color:var(--text-muted); font-size:12px; display:block;';
        b.textContent = new Date(e.ts).toLocaleString(locale) + ' • ' + e.count + ' ' + t('statCustomers');
        info.append(a, b);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bulk-send';
        btn.textContent = t('autoRestoreBtn');
        btn.addEventListener('click', () => handleRestoreText(e.data));
        li.append(info, btn);
        ul.appendChild(li);
    }
    if (!any) {
        const li = document.createElement('li');
        li.style.cssText = 'text-align:center; padding:12px; color:var(--text-muted); font-size:13px;';
        li.textContent = t('autoNone');
        ul.appendChild(li);
    }
    box.append(title, ul);
    const note = document.createElement('p');
    note.style.cssText = 'font-size:13px; color:var(--text-muted); font-weight:700; margin:0 0 14px;';
    if (hasFileApi) {
        const linked = localStorage.getItem('loyaltyFileLinked');
        const last = Number(localStorage.getItem('loyaltyLastFileBackup')) || 0;
        if (linked) note.textContent = t('fileLinkedMsg', { x: last ? new Date(last).toLocaleString(locale) : t('fileNever') });
        const fb = document.createElement('button');
        fb.type = 'button';
        fb.className = 'modal-btn modal-cancel';
        fb.style.cssText = 'width:100%; margin-bottom:12px;';
        fb.textContent = '🔗 ' + t('fileLinkBtn');
        fb.addEventListener('click', linkBackupFile);
        if (linked) box.append(note);
        box.append(fb);
    } else {
        note.textContent = t('fileNoApi');
        box.append(note);
    }
}

/* ---------- مشاركة النسخة (الموبايل): قايمة المشاركة ← Drive / واتساب / الإيميل / حفظ في الملفات ---------- */
const isTouchDevice = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
function canShareFiles() {
    try {
        const f = new File(['{}'], 'Loyalty_Backup.json', { type: 'text/plain' });
        return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [f] }));
    } catch (err) { return false; }
}
async function shareBackup() {
    if (!canShareFiles()) return exportData(); // لا يدعم المشاركة: تنزيل عادي
    try {
        const file = new File([JSON.stringify(backupPayload(), null, 2)], 'Loyalty_Backup.json', { type: 'text/plain' });
        await navigator.share({ files: [file], title: t('appName') });
        try { localStorage.setItem('loyaltyLastBackup', String(Date.now())); } catch (err) { /* تجاهل */ }
        showToast(t('toastShared'));
    } catch (err) {
        if (!err || err.name !== 'AbortError') exportData();
    }
}
function runAutoBackups() { autoLocalBackup().then(() => autoFileBackup(false)); }
setTimeout(runAutoBackups, 2500);
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(runAutoBackups, 1000); });

/* تذكير بالنسخة الاحتياطية: البيانات محفوظة في هذا المتصفح فقط */
try {
    const lastBackup = Number(localStorage.getItem('loyaltyLastBackup')) || 0;
    if (storeData.customers.length && Date.now() - lastBackup > 7 * 864e5 && !localStorage.getItem('loyaltyFileLinked')) {
        setTimeout(() => showToast(t('toastBackupReminder'), 'error', canShareFiles() ? { label: t('shareNow'), fn: shareBackup } : undefined), 1500);
    }
} catch (err) { /* تجاهل */ }


/* إشعار تثبيت التطبيق: يظهر عند الفتح ويبقى حتى التثبيت أو الإغلاق */
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    showToast(t('installMsg'), 'success', { label: t('installBtn'), fn: () => e.prompt() }, true);
});

/* آيفون: لا يوجد حدث تثبيت، فنعرض الخطوات يدويًا (إلا لو التطبيق مثبّت) */
if ((/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && !navigator.standalone) {
    setTimeout(() => showToast(t('installIos'), 'success', null, true), 2000);
}
