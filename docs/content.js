window.CONTENT={
 "rev": 4,
 "phone": "07826620560",
 "whatsapp": "9647826620560",
 "slogan": "صحتك تستاهل الاهتمام",
 "hours": "العيادة تعمل على مدار الساعة",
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
    ".write": "auth != null && (auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists()) && !newData.exists()",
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
      "p": {
       ".validate": "newData.val() === true && root.child('chats').child($u).child('img').child($m).exists()"
      },
      "q": {
       "$i": {
        ".validate": "newData.isString() && newData.val().length > 0 && newData.val().length <= 60 && $i.matches(/^[0-5]$/) && (auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists())"
       }
      },
      "v": {
       ".write": "auth != null && auth.uid === $u && newData.exists() && data.parent().child('q').exists()",
       ".validate": "newData.isNumber() && auth.uid === $u && newData.parent().child('q').child('' + newData.val()).exists()"
      },
      "$other": {
       ".validate": false
      }
     }
    },
    "img": {
     "$m": {
      ".write": "auth != null && newData.exists() && (auth.uid === $u || (auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists())) && !root.child('chats').child($u).child('msgs').child($m).exists()",
      ".validate": "newData.isString() && newData.val().length <= 400000 && newData.val().beginsWith('data:image/jpeg;base64,')"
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
    ".write": "auth != null && ((auth.uid === $u && newData.exists()) || root.child('admins').child(auth.uid).exists() || auth.token.email === 'OWNER_EMAIL')",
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
    "push": {
     ".validate": "newData.isString() && newData.val().length <= 400"
    },
    "pushw": {
     ".validate": "newData.isString() && newData.val().length <= 400"
    },
    "$other": {
     ".validate": false
    }
   }
  },
  "pushkey": {
   ".read": "auth != null && (auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists())",
   ".write": "auth != null && auth.token.email === 'OWNER_EMAIL'",
   ".validate": "!newData.exists() || newData.hasChildren(['e','k'])",
   "e": {
    ".validate": "newData.isString() && newData.val().length <= 200 && newData.val().endsWith('@dubai-clinic-e7488.iam.gserviceaccount.com') && !newData.val().beginsWith('firebase-adminsdk')"
   },
   "k": {
    ".validate": "newData.isString() && newData.val().length <= 4000"
   },
   "$other": {
    ".validate": false
   }
  },
  "content": {
   ".read": true,
   ".write": "auth != null && auth.token.email === 'OWNER_EMAIL'",
   ".validate": "newData.hasChildren(['rev','json'])",
   "rev": {
    ".validate": "newData.isNumber() && (!data.exists() || newData.val() > data.val()) && newData.val() < now + 600000"
   },
   "json": {
    ".validate": "newData.isString() && newData.val().length <= 4000000"
   },
   "$other": {
    ".validate": false
   }
  },
  "pushon": {
   ".read": true,
   ".write": "auth != null && auth.token.email === 'OWNER_EMAIL'",
   ".validate": "newData.isBoolean()"
  },
  "files": {
   ".read": "auth != null && (auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists())",
   ".indexOn": [
    "t"
   ],
   "$f": {
    ".write": "auth != null && (auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists()) && newData.exists() && (auth.token.email === 'OWNER_EMAIL' || !data.child('gone').exists())",
    ".validate": "$f.matches(/^[a-z0-9]{4,30}$/) && newData.hasChildren(['t'])",
    "d": {
     ".validate": "newData.isString() && newData.val().length <= 300000"
    },
    "gone": {
     ".validate": "newData.val() === true"
    },
    "t": {
     ".validate": "newData.val() === now"
    },
    "$other": {
     ".validate": false
    }
   }
  },
  "pdfs": {
   ".read": "auth != null && (auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists())",
   "$f": {
    ".write": "auth != null && (auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists()) && !newData.exists()",
    "$n": {
     ".write": "auth != null && (auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists()) && newData.exists() && (!data.exists() || data.val() === newData.val())",
     ".validate": "$n.matches(/^[0-9]{1,2}$/) && newData.isString() && newData.val().length <= 3000000"
    }
   }
  },
  "pubdocs": {
   "$f": {
    ".read": true,
    ".write": "auth != null && auth.token.email === 'OWNER_EMAIL'",
    "$n": {
     ".validate": "$n.matches(/^[0-9]{1,2}$/) && newData.isString() && newData.val().length <= 3000000"
    }
   }
  },
  "mine": {
   "$u": {
    ".read": "auth != null && auth.uid === $u",
    ".write": "auth != null && auth.uid === $u",
    ".validate": "newData.hasChildren(['d', 't'])",
    "d": {
     ".validate": "newData.isString() && newData.val().length <= 150000"
    },
    "t": {
     ".validate": "newData.val() === now"
    },
    "$other": {
     ".validate": false
    }
   }
  },
  "fin": {
   ".read": "auth != null && (auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists())",
   "$d": {
    ".write": "auth != null && (auth.token.email === 'OWNER_EMAIL' || root.child('admins').child(auth.uid).exists())",
    ".validate": "$d.matches(/^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/) && newData.hasChildren(['t'])",
    "i": {
     ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() < 10000000000"
    },
    "w": {
     ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() < 10000000000"
    },
    "x": {
     ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() < 10000000000"
    },
    "n": {
     ".validate": "newData.isString() && newData.val().length <= 500"
    },
    "t": {
     ".validate": "newData.val() === now"
    },
    "$other": {
     ".validate": false
    }
   }
  }
 }
}
;window.WEBV=67;window.WEBN="1.1.20";