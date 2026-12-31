window.CONTENT={
 "rev": 3,
 "phone": "07826620560",
 "whatsapp": "9647826620560",
 "slogan": "صحتك تستاهل الاهتمام",
 "hours": "مفتوحين 24 ساعة، كل يوم",
 "area": "النجف الأشرف، حي النداء",
 "street": "بداية شارع المجمعات",
 "map": "https://maps.app.goo.gl/rsGLkywMwNsgx9tw9",
 "photo": "",
 "offers": [],
 "services": [
  {
   "name": "العمليات الصغرى",
   "icon": "scalpel",
   "about": "إجراءات بسيطة تنسوّى بالعيادة وترجع بعدها لبيتك.",
   "before": "گلنا إذا عندك حساسية من دوا أو تاخذ مميّع دم."
  },
  {
   "name": "المساج الكهربائي",
   "icon": "bolt",
   "about": "جلسات مساج بالجهاز الكهربائي لراحة العضلات.",
   "before": "گلنا إذا عندك جهاز تنظيم قلب، أو إذا اكو حمل."
  },
  {
   "name": "تخطيط القلب",
   "icon": "heart",
   "about": "تسجيل دقات القلب على ورقة، بدون ألم.",
   "before": "البس ملابس مريحة، وجيب التخطيط القديم إذا عندك."
  },
  {
   "name": "تنظيف الأذن",
   "icon": "ear",
   "about": "نفحص الإذن بالأول وبعدها ننظفها بهدوء.",
   "before": "لا تستخدم عود القطن. گلنا إذا عندك ألم أو ثگب بالطبلة."
  },
  {
   "name": "تثقيب الأذن",
   "icon": "ring",
   "about": "تثقيب بأدوات معقّمة، للصغار والكبار.",
   "before": "گلنا إذا اكو حساسية من المعادن."
  },
  {
   "name": "الخياطة التجميلية",
   "icon": "stitch",
   "about": "خياطة الجروح بعناية حتى يكون الأثر أخف.",
   "before": "اضغط على الجرح بقماش نظيف وتعال بسرعة."
  },
  {
   "name": "إزالة الزوائد اللحمية",
   "icon": "skin",
   "about": "نفحص الزائدة بالأول ونشرحلك الطريقة المناسبة.",
   "before": "گلنا إذا تغيّر لونها أو حجمها، أو نزفت."
  },
  {
   "name": "الحجامة الإسلامية",
   "icon": "cup",
   "about": "جلسات حجامة بأدوات معقّمة.",
   "before": "گلنا إذا عندك فقر دم أو تاخذ مميّع دم."
  }
 ],
 "nursing": [
  "تنفيذ الوصفات الطبية والعلاجات المقررة",
  "الإبر العضلية والوريدية وتحت الجلد",
  "تركيب الكانيولا الوريدية",
  "إعطاء المحاليل الوريدية",
  "قياس ضغط الدم",
  "قياس نسبة السكر بالدم",
  "متابعة العلامات الحيوية",
  "تنظيف الجروح وتبديل الضمادات",
  "العناية التمريضية بالحالات المرضية",
  "متابعة المريض والإرشادات التمريضية"
 ],
 "chatKey": "AIzaSyBzmFRH7RlEU2zg7oPiCKbSRqDhDGmfWAU",
 "chatDb": "https://dubai-clinic-e7488-default-rtdb.europe-west1.firebasedatabase.app",
 "docs": []
}
;window.RULES={
 "rules": {
  "admins": {
   ".read": "auth != null && auth.token.email === 'OWNER_EMAIL'",
   "$u": {
    ".read": "auth != null && auth.uid === $u",
    ".write": "auth != null && auth.token.email === 'OWNER_EMAIL'",
    "name": {
     ".validate": "newData.isString() && newData.val().length <= 60"
    },
    "tel": {
     ".validate": "newData.isString() && newData.val().length <= 20"
    },
    "$other": {
     ".validate": false
    }
   }
  },
  "chats": {
   ".read": "auth != null && (auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists())",
   "$u": {
    ".read": "auth != null && auth.uid === $u",
    ".write": "auth != null && auth.token.email === 'OWNER_EMAIL' && !newData.exists()",
    "msgs": {
     "$m": {
      ".write": "auth != null && !data.exists() && newData.exists() && ((auth.uid === $u && newData.child('by').val() === 'c') || ((auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists()) && newData.child('by').val() === 'a'))",
      ".validate": "newData.hasChildren(['by', 'x', 't'])",
      "by": {
       ".validate": "newData.isString()"
      },
      "x": {
       ".validate": "newData.isString() && newData.val().length > 0 && newData.val().length <= 1000"
      },
      "t": {
       ".validate": "newData.val() === now"
      },
      "$other": {
       ".validate": false
      }
     }
    },
    "$other": {
     ".validate": false
    }
   }
  },
  "index": {
   ".read": "auth != null && (auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists())",
   "$u": {
    ".read": "auth != null && auth.uid === $u",
    ".write": "auth != null && (((auth.uid === $u || root.child('admins').child(auth.uid).exists()) && newData.exists()) || auth.token.email === 'OWNER_EMAIL')",
    "name": {
     ".validate": "newData.isString() && newData.val().length <= 60"
    },
    "tel": {
     ".validate": "newData.isString() && newData.val().length <= 20 && ((auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists()) || newData.val() + '@dubai-clinic-e7488.firebaseapp.com' === auth.token.email)"
    },
    "last": {
     ".validate": "newData.isString() && newData.val().length <= 80"
    },
    "t": {
     ".validate": "newData.val() === now"
    },
    "lastC": {
     ".validate": "newData.val() === now"
    },
    "lastA": {
     ".validate": "newData.val() === now && (auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists())"
    },
    "seenC": {
     ".validate": "newData.val() === now"
    },
    "seenA": {
     ".validate": "newData.val() === now && (auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists())"
    },
    "acc": {
     ".validate": "newData.val() === true && newData.parent().child('tel').val() + '@dubai-clinic-e7488.firebaseapp.com' === auth.token.email"
    },
    "$other": {
     ".validate": false
    }
   }
  }
 }
}
;window.WEBV=21;