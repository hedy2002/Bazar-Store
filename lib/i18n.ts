export const storeLocales = ["en", "ar", "ckb"] as const;
export type StoreLocale = (typeof storeLocales)[number];

export const localeCookieName = "bazar-locale";

export function getLocale(value: string | undefined): StoreLocale {
  return storeLocales.find((locale) => locale === value) ?? "en";
}

export function getDirection(locale: StoreLocale): "ltr" | "rtl" {
  return locale === "en" ? "ltr" : "rtl";
}

export function getLocaleHref(locale: StoreLocale, returnTo: string): string {
  const query = new URLSearchParams({ locale, returnTo });
  return `/api/locale?${query.toString()}`;
}

export const localeNames: Record<StoreLocale, string> = {
  en: "English",
  ar: "العربية",
  ckb: "کوردی",
};

export type LoginCopy = {
  announcement: string;
  backToStore: string;
  welcome: string;
  title: string;
  description: string;
  protected: string;
  email: string;
  password: string;
  signingIn: string;
  signIn: string;
  or: string;
  pleaseWait: string;
  emailLink: string;
  confirmEmail: string;
  invalidCredentials: string;
  authError: string;
  unavailable: string;
  linkError: string;
  linkSent: string;
};

export type ProductManagerCopy = {
  products: string;
  catalogProducts: string;
  search: string;
  findProduct: string;
  stock: string;
  hidden: string;
  edit: string;
  delete: string;
  noMatches: string;
  editProduct: string;
  addProduct: string;
  enterTranslations: string;
  translationSource: string;
  translationHelp: string;
  copyMissingTranslations: string;
  cancel: string;
  slug: string;
  priceCents: string;
  costCents: string;
  currency: string;
  image: string;
  imageUrl: string;
  imageHelp: string;
  gallery: string;
  camera: string;
  addImageUrl: string;
  primaryImage: string;
  setPrimaryImage: string;
  moveImageEarlier: string;
  moveImageLater: string;
  removeImage: string;
  uploadingImages: string;
  imageLimit: string;
  imageUrlInvalid: string;
  showInStore: string;
  name: string;
  category: string;
  description: string;
  specifications: string;
  specificationsHelp: string;
  saving: string;
  saveChanges: string;
  productCreated: string;
  productUpdated: string;
  productDeleted: string;
  imageUploaded: string;
  confirmDelete: string;
};

export type AdminCopy = {
  adminSignIn: string;
  adminEmailNote: string;
  storefront: string;
  wholesaleAdmin: string;
  signOut: string;
  importExport: string;
  importHelp: string;
  importing: string;
  importUpdate: string;
  exportCsv: string;
  exportExcel: string;
  downloadTemplate: string;
  headersHelp: string;
  revenue: string;
  grossProfit: string;
  profitFootnote: string;
  ordersDelivery: string;
  latestOrders: string;
  filterCity: string;
  allCities: string;
  orderCustomer: string;
  delivery: string;
  sales: string;
  status: string;
  invoice: string;
  viewPrint: string;
  noOrders: string;
  itemRequests: string;
  noRequests: string;
  addressMissing: string;
  cities: Record<"SAYED_SADIQ" | "HALABJA_TAZA" | "DARBANDIKHAN" | "SHARAZOOR", string>;
  orderStatuses: Record<"PENDING" | "PROCESSING" | "OUT_FOR_DELIVERY" | "DELIVERED", string>;
  requestStatuses: Record<"SUBMITTED" | "REVIEWING" | "APPROVED" | "DECLINED", string>;
  products: ProductManagerCopy;
};

export type LocaleMessages = {
  login: LoginCopy;
  admin: AdminCopy;
};

export const messages: Record<StoreLocale, LocaleMessages> = {
  en: {
    login: {
      announcement: "A little something good, delivered to your door.",
      backToStore: "Back to the store",
      welcome: "WELCOME BACK",
      title: "Sign in to Bazar",
      description: "Sign in to browse the collection and manage your orders. Store owners can use their authorized account to open the admin dashboard.",
      protected: "Your account is protected by secure authentication.",
      email: "Email address",
      password: "Password",
      signingIn: "Signing in…",
      signIn: "Sign in",
      or: "OR",
      pleaseWait: "Please wait…",
      emailLink: "Email me a sign-in link",
      confirmEmail: "Confirm your email address before signing in.",
      invalidCredentials: "Sign-in failed. Check your email and password, and confirm the account is password-enabled.",
      authError: "Supabase Auth error ({code}). Check the project's email sign-in settings.",
      unavailable: "Sign-in is temporarily unavailable. Please try again.",
      linkError: "Could not send a sign-in link. Check the email address and try again.",
      linkSent: "Check your email for a secure sign-in link.",
    },
    admin: {
      adminSignIn: "Administrator sign in",
      adminEmailNote: "Sign in with your administrator email. The email must be listed in the server's ADMIN_EMAILS environment variable.",
      storefront: "Storefront",
      wholesaleAdmin: "Wholesale admin",
      signOut: "Sign out",
      importExport: "Product import & export",
      importHelp: "Import up to 5,000 products per CSV or Excel file. Keep every translation column when updating stock or prices. Cost price is for admin profit calculations only.",
      importing: "Importing…",
      importUpdate: "Import / update",
      exportCsv: "Export CSV",
      exportExcel: "Export Excel",
      downloadTemplate: "Download template",
      headersHelp: "Headers: slug, priceCents, costPriceCents, stock, currency, imageUrl, active, then name/category/description columns for en, ar, and ckb. Prices are integer cents.",
      revenue: "Revenue in filtered orders",
      grossProfit: "Gross product profit in filtered orders",
      profitFootnote: "Sales less recorded product cost; excludes delivery and other expenses.",
      ordersDelivery: "Orders & delivery routes",
      latestOrders: "Latest 200 orders. Filter by delivery city.",
      filterCity: "Filter by delivery city",
      allCities: "All cities",
      orderCustomer: "Order / customer",
      delivery: "Delivery",
      sales: "Sales",
      status: "Status",
      invoice: "Invoice",
      viewPrint: "View / print",
      noOrders: "No orders found.",
      itemRequests: "Custom item requests",
      noRequests: "No item requests yet.",
      addressMissing: "Address not provided on legacy order",
      cities: {
        SAYED_SADIQ: "Sayed Sadiq",
        HALABJA_TAZA: "Halabja Taza",
        DARBANDIKHAN: "Darbandikhan",
        SHARAZOOR: "Sharazoor",
      },
      orderStatuses: {
        PENDING: "Pending",
        PROCESSING: "Processing",
        OUT_FOR_DELIVERY: "Out for Delivery",
        DELIVERED: "Delivered",
      },
      requestStatuses: {
        SUBMITTED: "Submitted",
        REVIEWING: "Reviewing",
        APPROVED: "Approved",
        DECLINED: "Declined",
      },
      products: {
        products: "Products",
        catalogProducts: "{count} catalog products",
        search: "Search admin products",
        findProduct: "Find a product",
        stock: "stock",
        hidden: "hidden",
        edit: "Edit",
        delete: "Delete",
        noMatches: "No products match.",
        editProduct: "Edit product",
        addProduct: "Add product",
        enterTranslations: "Add product text in one language, then review the other language fields.",
        translationSource: "Source language",
        translationHelp: "Empty fields in other languages copy from the source as you type. This is copying, not translation. Existing text is preserved, and every language remains editable.",
        copyMissingTranslations: "Fill empty language fields",
        cancel: "Cancel",
        slug: "Product slug",
        priceCents: "Price (cents)",
        costCents: "Cost (cents)",
        currency: "Currency",
        image: "Product image",
          imageUrl: "Paste a public HTTPS image URL",
          imageHelp: "Add up to 12 images (up to 20 MB and 40 megapixels each). Larger photos and BMP files are converted in your browser, then resized and saved as WebP. Supported: JPEG, PNG, WebP, HEIC/HEIF, GIF, AVIF, BMP, TIFF, and SVG.",
          gallery: "Choose from device",
          camera: "Take a photo",
          addImageUrl: "Add image URL",
          primaryImage: "Cover image",
          setPrimaryImage: "Make cover",
          moveImageEarlier: "Move earlier",
          moveImageLater: "Move later",
          removeImage: "Remove",
          uploadingImages: "Uploading image {current} of {total}…",
          imageLimit: "A product can have up to 12 images.",
          imageUrlInvalid: "Enter a public HTTPS image URL.",
        showInStore: "Show this product in the storefront",
        name: "Name",
        category: "Category",
        description: "Description",
        specifications: "Mobile accessory specifications (JSON)",
        specificationsHelp: "Use text, number, or true/false values for properties such as brand, model, compatibility, connector, color, or warranty.",
        saving: "Saving…",
        saveChanges: "Save changes",
        productCreated: "Product created.",
        productUpdated: "Product updated.",
        productDeleted: "Product deleted.",
        imageUploaded: "Uploaded and optimized {count} image(s).",
        confirmDelete: 'Delete "{slug}"?',
      },
    },
  },
  ar: {
    login: {
      announcement: "أشياء جميلة تصلك حتى باب بيتك.",
      backToStore: "العودة إلى المتجر",
      welcome: "مرحباً بعودتك",
      title: "سجّل الدخول إلى بازار",
      description: "سجّل الدخول لتصفح المجموعة وإدارة طلباتك. يمكن لأصحاب المتجر استخدام حسابهم المعتمد لفتح لوحة الإدارة.",
      protected: "حسابك محمي بمصادقة آمنة.",
      email: "البريد الإلكتروني",
      password: "كلمة المرور",
      signingIn: "جارٍ تسجيل الدخول…",
      signIn: "تسجيل الدخول",
      or: "أو",
      pleaseWait: "يرجى الانتظار…",
      emailLink: "أرسل إليّ رابط تسجيل الدخول",
      confirmEmail: "أكد عنوان بريدك الإلكتروني قبل تسجيل الدخول.",
      invalidCredentials: "تعذّر تسجيل الدخول. تحقق من البريد وكلمة المرور ومن تفعيل كلمة المرور للحساب.",
      authError: "خطأ مصادقة Supabase ({code}). تحقق من إعدادات تسجيل الدخول بالبريد.",
      unavailable: "تسجيل الدخول غير متاح مؤقتاً. حاول مرة أخرى.",
      linkError: "تعذّر إرسال رابط الدخول. تحقق من البريد الإلكتروني وحاول مجدداً.",
      linkSent: "تحقق من بريدك للحصول على رابط دخول آمن.",
    },
    admin: {
      adminSignIn: "تسجيل دخول المسؤول",
      adminEmailNote: "سجّل الدخول ببريد المسؤول. يجب إدراج البريد في متغير البيئة ADMIN_EMAILS على الخادم.",
      storefront: "المتجر",
      wholesaleAdmin: "إدارة البيع بالجملة",
      signOut: "تسجيل الخروج",
      importExport: "استيراد المنتجات وتصديرها",
      importHelp: "استورد حتى ٥٬٠٠٠ منتج من ملف CSV أو Excel. احتفظ بأعمدة جميع الترجمات عند تحديث المخزون أو الأسعار. يُستخدم سعر التكلفة لحساب أرباح الإدارة فقط.",
      importing: "جارٍ الاستيراد…",
      importUpdate: "استيراد / تحديث",
      exportCsv: "تصدير CSV",
      exportExcel: "تصدير Excel",
      downloadTemplate: "تنزيل القالب",
      headersHelp: "الأعمدة: slug و priceCents و costPriceCents و stock و currency و imageUrl و active، ثم أعمدة الاسم والفئة والوصف للغات en و ar و ckb. الأسعار بوحدات صحيحة من السنت.",
      revenue: "الإيرادات في الطلبات المعروضة",
      grossProfit: "إجمالي ربح المنتجات في الطلبات المعروضة",
      profitFootnote: "المبيعات بعد خصم تكلفة المنتجات المسجلة؛ لا يشمل التوصيل أو المصاريف الأخرى.",
      ordersDelivery: "الطلبات ومسارات التوصيل",
      latestOrders: "أحدث ٢٠٠ طلب. التصفية حسب مدينة التوصيل.",
      filterCity: "تصفية حسب مدينة التوصيل",
      allCities: "كل المدن",
      orderCustomer: "الطلب / العميل",
      delivery: "التوصيل",
      sales: "المبيعات",
      status: "الحالة",
      invoice: "الفاتورة",
      viewPrint: "عرض / طباعة",
      noOrders: "لم يتم العثور على طلبات.",
      itemRequests: "طلبات المنتجات المخصصة",
      noRequests: "لا توجد طلبات منتجات بعد.",
      addressMissing: "العنوان غير متوفر في الطلب القديم",
      cities: {
        SAYED_SADIQ: "سيد صادق",
        HALABJA_TAZA: "حلبجة تازة",
        DARBANDIKHAN: "دربنديخان",
        SHARAZOOR: "شارزور",
      },
      orderStatuses: {
        PENDING: "قيد الانتظار",
        PROCESSING: "قيد المعالجة",
        OUT_FOR_DELIVERY: "خرج للتوصيل",
        DELIVERED: "تم التوصيل",
      },
      requestStatuses: {
        SUBMITTED: "مُرسل",
        REVIEWING: "قيد المراجعة",
        APPROVED: "مقبول",
        DECLINED: "مرفوض",
      },
      products: {
        products: "المنتجات",
        catalogProducts: "{count} منتج في الكتالوج",
        search: "البحث في منتجات الإدارة",
        findProduct: "ابحث عن منتج",
        stock: "المخزون",
        hidden: "مخفي",
        edit: "تعديل",
        delete: "حذف",
        noMatches: "لا توجد منتجات مطابقة.",
        editProduct: "تعديل المنتج",
        addProduct: "إضافة منتج",
        enterTranslations: "أدخل بيانات المنتج بلغة واحدة، ثم راجع حقول اللغات الأخرى.",
        translationSource: "اللغة المصدر",
        translationHelp: "تُنسخ الحقول الفارغة في اللغات الأخرى من اللغة المصدر أثناء الكتابة؛ هذا نسخ وليس ترجمة آلية. يُحفظ النص الموجود، ويمكنك تعديل كل لغة.",
        copyMissingTranslations: "ملء حقول اللغات الفارغة",
        cancel: "إلغاء",
        slug: "معرّف المنتج",
        priceCents: "السعر (بالسنت)",
        costCents: "التكلفة (بالسنت)",
        currency: "العملة",
        image: "صور المنتج",
        imageUrl: "ألصق رابط صورة HTTPS عاماً",
        imageHelp: "أضف حتى 12 صورة (حتى 20 ميغابايت و40 ميغابكسل للصورة). تُحوّل الصور الكبيرة وصور BMP في المتصفح ثم تُصغّر وتُحفظ بصيغة WebP. الصيغ المدعومة: JPEG وPNG وWebP وHEIC/HEIF وGIF وAVIF وBMP وTIFF وSVG.",
        gallery: "اختيار من الجهاز",
        camera: "التقاط صورة",
        addImageUrl: "إضافة رابط صورة",
        primaryImage: "الصورة الرئيسية",
        setPrimaryImage: "تعيين كصورة رئيسية",
        moveImageEarlier: "تحريك إلى الأعلى",
        moveImageLater: "تحريك إلى الأسفل",
        removeImage: "إزالة",
        uploadingImages: "جارٍ رفع الصورة {current} من {total}…",
        imageLimit: "يمكن إضافة 12 صورة كحد أقصى للمنتج.",
        imageUrlInvalid: "أدخل رابط صورة HTTPS عاماً.",
        showInStore: "عرض هذا المنتج في المتجر",
        name: "الاسم",
        category: "الفئة",
        description: "الوصف",
        specifications: "مواصفات ملحق الهاتف (JSON)",
        specificationsHelp: "استخدم نصاً أو رقماً أو true/false لخصائص مثل العلامة والطراز والتوافق والموصل واللون والضمان.",
        saving: "جارٍ الحفظ…",
        saveChanges: "حفظ التغييرات",
        productCreated: "تم إنشاء المنتج.",
        productUpdated: "تم تحديث المنتج.",
        productDeleted: "تم حذف المنتج.",
        imageUploaded: "تم رفع وتحسين {count} صورة.",
        confirmDelete: 'هل تريد حذف "{slug}"؟',
      },
    },
  },
  ckb: {
    login: {
      announcement: "شتێکی جوان، ڕاستەوخۆ بۆ دەرگای ماڵت.",
      backToStore: "گەڕانەوە بۆ فرۆشگا",
      welcome: "بەخێربێیتەوە",
      title: "بچۆ ژوورەوە بۆ بازار",
      description: "بچۆ ژوورەوە بۆ بینینی کۆمەڵەکە و بەڕێوەبردنی داواکارییەکانت. خاوەنانی فرۆشگا دەتوانن بە هەژماری ڕێپێدراوی خۆیانەوە بچنە داشبۆردی بەڕێوەبەر.",
      protected: "هەژمارەکەت بە پشتڕاستکردنەوەی پارێزراو پارێزراوە.",
      email: "ناونیشانی ئیمەیڵ",
      password: "وشەی نهێنی",
      signingIn: "چوونە ژوورەوە…",
      signIn: "بچۆ ژوورەوە",
      or: "یان",
      pleaseWait: "تکایە چاوەڕێ بکە…",
      emailLink: "بەستەری چوونەژوورەوەم بۆ بنێرە",
      confirmEmail: "پێش چوونەژوورەوە ناونیشانی ئیمەیڵەکەت پشتڕاست بکەرەوە.",
      invalidCredentials: "چوونەژوورەوە سەرکەوتوو نەبوو. ئیمەیڵ و وشەی نهێنی و چالاکبوونی وشەی نهێنی بپشکنە.",
      authError: "هەڵەی پشتڕاستکردنەوەی Supabase ({code}). ڕێکخستنەکانی چوونەژوورەوە بە ئیمەیڵ بپشکنە.",
      unavailable: "چوونەژوورەوە کاتێک بەردەست نییە. تکایە دووبارە هەوڵ بدەوە.",
      linkError: "نەتوانرا بەستەری چوونەژوورەوە بنێردرێت. ئیمەیڵەکە بپشکنە و دووبارە هەوڵ بدەوە.",
      linkSent: "بۆ بەستەری چوونەژوورەوەی پارێزراو ئیمەیڵەکەت بپشکنە.",
    },
    admin: {
      adminSignIn: "چوونەژوورەوەی بەڕێوەبەر",
      adminEmailNote: "بە ئیمەیڵی بەڕێوەبەری خۆتەوە بچۆ ژوورەوە. دەبێت ئیمەیڵەکە لە گۆڕاوی ژینگەی ADMIN_EMAILS لەسەر ڕاژەکەدا هەبێت.",
      storefront: "فرۆشگا",
      wholesaleAdmin: "بەڕێوەبردنی کۆمەڵەفرۆشی",
      signOut: "بچۆ دەرەوە",
      importExport: "هاوردە و هەناردەکردنی بەرهەم",
      importHelp: "تا ٥٬٠٠٠ بەرهەم لە فایلی CSV یان Excel هاوردە بکە. کاتێک کۆگا یان نرخەکان نوێ دەکەیتەوە، هەموو ستوونەکانی وەرگێڕان بهێڵەرەوە. نرخی تێچوو تەنها بۆ ژماردنی قازانجی بەڕێوەبەرە.",
      importing: "هاوردەکردن…",
      importUpdate: "هاوردە / نوێکردنەوە",
      exportCsv: "هەناردەی CSV",
      exportExcel: "هەناردەی Excel",
      downloadTemplate: "داگرتنی قاڵب",
      headersHelp: "ستوونەکان: slug، priceCents، costPriceCents، stock، currency، imageUrl، active، پاشان ستوونی ناو/جۆر/وەسف بۆ en و ar و ckb. نرخەکان بە ژمارەی تەواوی سەنتن.",
      revenue: "داهات لە داواکارییە پاڵێوراوەکان",
      grossProfit: "قازانجی گشتی بەرهەم لە داواکارییە پاڵێوراوەکان",
      profitFootnote: "فرۆشتن دوای کەمکردنەوەی تێچووی تۆمارکراوی بەرهەم؛ گەیاندن و خەرجییەکانی تر لەخۆناگرێت.",
      ordersDelivery: "داواکاری و ڕێڕەوی گەیاندن",
      latestOrders: "دوایین ٢٠٠ داواکاری. پاڵاوتن بەپێی شاری گەیاندن.",
      filterCity: "پاڵاوتن بەپێی شاری گەیاندن",
      allCities: "هەموو شارەکان",
      orderCustomer: "داواکاری / کڕیار",
      delivery: "گەیاندن",
      sales: "فرۆشتن",
      status: "دۆخ",
      invoice: "پسووڵە",
      viewPrint: "بینین / چاپکردن",
      noOrders: "هیچ داواکارییەک نەدۆزرایەوە.",
      itemRequests: "داواکاری بەرهەمی تایبەت",
      noRequests: "هێشتا هیچ داواکارییەکی بەرهەم نییە.",
      addressMissing: "ناونیشان لە داواکارییە کۆنەکەدا نەنووسراوە",
      cities: {
        SAYED_SADIQ: "سەید سادق",
        HALABJA_TAZA: "هەڵەبجە تازە",
        DARBANDIKHAN: "دەربەندیخان",
        SHARAZOOR: "شارەزوور",
      },
      orderStatuses: {
        PENDING: "چاوەڕوان",
        PROCESSING: "لە پرۆسەدایە",
        OUT_FOR_DELIVERY: "دەرچووە بۆ گەیاندن",
        DELIVERED: "گەیەنرا",
      },
      requestStatuses: {
        SUBMITTED: "نێردراوە",
        REVIEWING: "لە پێداچوونەوەدایە",
        APPROVED: "پەسەندکراوە",
        DECLINED: "ڕەتکراوەتەوە",
      },
      products: {
        products: "بەرهەمەکان",
        catalogProducts: "{count} بەرهەم لە کەتەلۆگ",
        search: "گەڕان لە بەرهەمەکانی بەڕێوەبەر",
        findProduct: "بەرهەمێک بدۆزەرەوە",
        stock: "کۆگا",
        hidden: "شاردراوەتەوە",
        edit: "دەستکاری",
        delete: "سڕینەوە",
        noMatches: "هیچ بەرهەمێکی گونجاو نییە.",
        editProduct: "دەستکاری بەرهەم",
        addProduct: "زیادکردنی بەرهەم",
        enterTranslations: "زانیاریی بەرهەم بە یەک زمان بنووسە، پاشان خانەکانی زمانەکانی تر بپشکنە.",
        translationSource: "زمانی سەرچاوە",
        translationHelp: "خانە بەتاڵەکانی زمانەکانی تر لە کاتی نووسینەوە لە زمانی سەرچاوە کۆپی دەکرێن؛ ئەمە کۆپیکردنە، نەک وەرگێڕانی ئۆتۆماتیکی. دەقی هەبوو دەمێنێتەوە و دەتوانیت هەر زمانێک دەستکاری بکەیت.",
        copyMissingTranslations: "پڕکردنەوەی خانە بەتاڵەکان",
        cancel: "پاشگەزبوونەوە",
        slug: "ناسێنەری بەرهەم",
        priceCents: "نرخ (سەنت)",
        costCents: "تێچوو (سەنت)",
        currency: "دراو",
        image: "وێنەکانی بەرهەم",
        imageUrl: "بەستەری گشتی HTTPS بۆ وێنە دابنێ",
        imageHelp: "تا ١٢ وێنە زیاد بکە (بۆ هەر وێنەیەک تا ٢٠ مێگابایت و ٤٠ مێگاپیکسڵ). وێنە گەورەکان و BMP لە وێبگەڕەکەدا دەگۆڕدرێن، پاشان بچووک و بە شێوەی WebP پاشەکەوت دەکرێن. جۆرە پشتگیریکراوەکان: JPEG، PNG، WebP، HEIC/HEIF، GIF، AVIF، BMP، TIFF و SVG.",
        gallery: "لە ئامێر هەڵبژێرە",
        camera: "وێنە بگرە",
        addImageUrl: "زیادکردنی بەستەری وێنە",
        primaryImage: "وێنەی سەرەکی",
        setPrimaryImage: "بیکە بە وێنەی سەرەکی",
        moveImageEarlier: "بیگوازەوە سەرەوە",
        moveImageLater: "بیگوازەوە خوارەوە",
        removeImage: "لابردن",
        uploadingImages: "وێنەی {current} لە {total} بار دەکرێت…",
        imageLimit: "بۆ هەر بەرهەمێک تا ١٢ وێنە زیاد بکە.",
        imageUrlInvalid: "بەستەری گشتی HTTPS بۆ وێنە بنووسە.",
        showInStore: "ئەم بەرهەمە لە فرۆشگادا پیشان بدە",
        name: "ناو",
        category: "جۆر",
        description: "وەسف",
        specifications: "تایبەتمەندییەکانی ئامێری مۆبایل (JSON)",
        specificationsHelp: "بۆ تایبەتمەندییەکانی وەک براند، مۆدێل، گونجاوی، پێوەر، ڕەنگ یان گەرەنتی دەق، ژمارە یان true/false بەکاربهێنە.",
        saving: "پاشەکەوتکردن…",
        saveChanges: "پاشەکەوتکردنی گۆڕانکارییەکان",
        productCreated: "بەرهەم دروستکرا.",
        productUpdated: "بەرهەم نوێکرایەوە.",
        productDeleted: "بەرهەم سڕایەوە.",
        imageUploaded: "{count} وێنە بارکرا و باشترکرا.",
        confirmDelete: 'دڵنیایت لە سڕینەوەی "{slug}"؟',
      },
    },
  },
};

export function getIntlLocale(locale: StoreLocale): string {
  if (locale === "ar") return "ar-IQ";
  if (locale === "ckb") return "ckb-IQ";
  return "en-US";
}
