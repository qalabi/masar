/* Masar — career section data: career profiles, skills and the closed question set.
   Generated file. Edit careers.json and the question set, then regenerate. */
window.MASAR_CAREER_DATA = {
 "careers": [
  {
   "id": "backend",
   "ar": "تطوير الخدمات الخلفية",
   "en": "Backend Development",
   "tag_ar": "أنظمة وسيرفرات",
   "tag_en": "Servers and APIs",
   "sum_ar": "بناء الـAPIs وقواعد البيانات والمنطق اللي بيشغّل أي تطبيق، مع التركيز على الأمان والأداء.",
   "sum_en": "Builds the APIs, databases and business logic behind every product, with attention to security and performance.",
   "need": {
    "prog": 2,
    "db": 2,
    "net": 2,
    "design": 0,
    "math": 1
   },
   "traits": {
    "code": 0.9,
    "people": 0.2,
    "design": 0.1,
    "data": 0.5
   },
   "intensity": 3,
   "english": 2,
   "goal": {
    "internship": 0.8,
    "firstjob": 0.9,
    "switch": 0.9,
    "project": 0.8,
    "freelance": 0.8
   },
   "skills": [
    {
     "ar": "لغة برمجة خلفية (Node.js أو Python أو Java)",
     "en": "A backend language (Node.js, Python or Java)",
     "tier": "core",
     "probe": "prog",
     "level": 3
    },
    {
     "ar": "SQL وقواعد بيانات علائقية",
     "en": "SQL and relational databases",
     "tier": "core",
     "probe": "db",
     "level": 3
    },
    {
     "ar": "HTTP وواجهات REST",
     "en": "HTTP and REST APIs",
     "tier": "core",
     "probe": "net",
     "level": 2
    },
    {
     "ar": "Git وإدارة الإصدارات",
     "en": "Git and version control",
     "tier": "core",
     "probe": "prog",
     "level": 2
    },
    {
     "ar": "المصادقة والصلاحيات",
     "en": "Authentication and authorisation",
     "tier": "important",
     "probe": "prog",
     "level": 2
    },
    {
     "ar": "الاختبارات الآلية",
     "en": "Automated testing",
     "tier": "important",
     "probe": "prog",
     "level": 2
    },
    {
     "ar": "Docker والنشر",
     "en": "Docker and deployment",
     "tier": "extra",
     "probe": "net",
     "level": 2
    }
   ],
   "stages": [
    {
     "ar": "أساسيات",
     "en": "Foundations",
     "projects": [
      {
       "ar": "خدمة صغيرة لحجز مواعيد تحفظ البيانات في قاعدة علائقية",
       "en": "A small booking service that stores data in a relational database"
      },
      {
       "ar": "واجهة REST لقراءة وإضافة وتعديل وحذف سجلات مع تحقق من المدخلات",
       "en": "A REST API for create, read, update and delete with input validation"
      }
     ]
    },
    {
     "ar": "توسّع",
     "en": "Growth",
     "projects": [
      {
       "ar": "API بمصادقة JWT وصلاحيات أدوار واختبارات آلية",
       "en": "An API with JWT auth, role permissions and automated tests"
      },
      {
       "ar": "خدمة مع كاش وطابور مهام لتوليد تقارير",
       "en": "A service with caching and a job queue that generates reports"
      }
     ]
    },
    {
     "ar": "إنتاج",
     "en": "Production",
     "projects": [
      {
       "ar": "نشر الخدمة على Docker مع سجلات ومراقبة",
       "en": "Deploy the service with Docker, logging and monitoring"
      },
      {
       "ar": "مراجعة أمان وأداء لخدمة موجودة وتوثيق التحسينات",
       "en": "Security and performance review of an existing service with documented fixes"
      }
     ]
    }
   ],
   "res": [
    {
     "t": "MDN — HTTP",
     "u": "https://developer.mozilla.org/en-US/docs/Web/HTTP"
    },
    {
     "t": "roadmap.sh — Backend",
     "u": "https://roadmap.sh/backend"
    },
    {
     "t": "PostgreSQL Documentation",
     "u": "https://www.postgresql.org/docs/"
    },
    {
     "t": "freeCodeCamp — Back End Development and APIs",
     "u": "https://www.freecodecamp.org/learn/back-end-development-and-apis/"
    }
   ]
  },
  {
   "id": "frontend",
   "ar": "تطوير الواجهات الأمامية",
   "en": "Frontend Development",
   "tag_ar": "ويب وواجهات",
   "tag_en": "Web and interfaces",
   "sum_ar": "تحويل التصميم لواجهات سريعة وسهلة الاستخدام تعمل على كل الأجهزة.",
   "sum_en": "Turns designs into fast, usable interfaces that work on every device.",
   "need": {
    "prog": 2,
    "db": 0,
    "net": 1,
    "design": 2,
    "math": 0
   },
   "traits": {
    "code": 0.7,
    "people": 0.3,
    "design": 0.8,
    "data": 0.2
   },
   "intensity": 2,
   "english": 2,
   "goal": {
    "internship": 0.9,
    "firstjob": 0.9,
    "switch": 0.8,
    "project": 0.9,
    "freelance": 0.9
   },
   "skills": [
    {
     "ar": "HTML وCSS والتخطيط المتجاوب",
     "en": "HTML, CSS and responsive layout",
     "tier": "core",
     "probe": "design",
     "level": 2
    },
    {
     "ar": "JavaScript حديث",
     "en": "Modern JavaScript",
     "tier": "core",
     "probe": "prog",
     "level": 3
    },
    {
     "ar": "إطار واجهات (React أو Vue)",
     "en": "A UI framework (React or Vue)",
     "tier": "core",
     "probe": "prog",
     "level": 2
    },
    {
     "ar": "إمكانية الوصول (a11y)",
     "en": "Accessibility (a11y)",
     "tier": "important",
     "probe": "design",
     "level": 2
    },
    {
     "ar": "استهلاك الـAPIs وإدارة الحالة",
     "en": "Consuming APIs and state management",
     "tier": "important",
     "probe": "net",
     "level": 2
    },
    {
     "ar": "أداء الصفحة وأدوات المتصفح",
     "en": "Page performance and browser dev tools",
     "tier": "extra",
     "probe": "prog",
     "level": 2
    },
    {
     "ar": "الاختبارات (Vitest أو Playwright)",
     "en": "Testing (Vitest or Playwright)",
     "tier": "extra",
     "probe": "prog",
     "level": 1
    }
   ],
   "stages": [
    {
     "ar": "أساسيات",
     "en": "Foundations",
     "projects": [
      {
       "ar": "صفحة شخصية متجاوبة بلا مكتبات",
       "en": "A responsive personal page with no libraries"
      },
      {
       "ar": "قائمة مهام تعمل في المتصفح وتحفظ البيانات محليًا",
       "en": "A task list that runs in the browser and saves locally"
      }
     ]
    },
    {
     "ar": "توسّع",
     "en": "Growth",
     "projects": [
      {
       "ar": "واجهة تقرأ من API عامة مع حالات تحميل وخطأ",
       "en": "An interface reading a public API with loading and error states"
      },
      {
       "ar": "لوحة تحكم بمكوّنات قابلة لإعادة الاستخدام",
       "en": "A dashboard built from reusable components"
      }
     ]
    },
    {
     "ar": "إنتاج",
     "en": "Production",
     "projects": [
      {
       "ar": "تحسين نتيجة Lighthouse لصفحة موجودة",
       "en": "Improve a page's Lighthouse score"
      },
      {
       "ar": "مراجعة إمكانية وصول كاملة لصفحة وإصلاح الملاحظات",
       "en": "Full accessibility review of a page with fixes"
      }
     ]
    }
   ],
   "res": [
    {
     "t": "MDN Web Docs",
     "u": "https://developer.mozilla.org/"
    },
    {
     "t": "roadmap.sh — Frontend",
     "u": "https://roadmap.sh/frontend"
    },
    {
     "t": "web.dev — Learn Performance",
     "u": "https://web.dev/learn/performance"
    },
    {
     "t": "W3C WAI — Accessibility Fundamentals",
     "u": "https://www.w3.org/WAI/fundamentals/"
    }
   ]
  },
  {
   "id": "data-analysis",
   "ar": "تحليل البيانات",
   "en": "Data Analysis",
   "tag_ar": "بيانات",
   "tag_en": "Data",
   "sum_ar": "تحويل الأرقام لأسئلة وأجوبة: تنظيف البيانات، تحليلها، وعرضها بقرار واضح.",
   "sum_en": "Turns numbers into answers: clean the data, analyse it, present a decision.",
   "need": {
    "prog": 1,
    "db": 2,
    "net": 0,
    "design": 1,
    "math": 2
   },
   "traits": {
    "code": 0.4,
    "people": 0.5,
    "design": 0.3,
    "data": 0.95
   },
   "intensity": 2,
   "english": 2,
   "goal": {
    "internship": 0.9,
    "firstjob": 0.9,
    "switch": 0.9,
    "project": 0.7,
    "freelance": 0.9
   },
   "skills": [
    {
     "ar": "SQL",
     "en": "SQL",
     "tier": "core",
     "probe": "db",
     "level": 3
    },
    {
     "ar": "Excel أو Google Sheets المتقدم",
     "en": "Advanced Excel or Google Sheets",
     "tier": "core",
     "probe": "math",
     "level": 2
    },
    {
     "ar": "Python لتحليل البيانات (pandas)",
     "en": "Python for analysis (pandas)",
     "tier": "core",
     "probe": "prog",
     "level": 2
    },
    {
     "ar": "الإحصاء الأساسي",
     "en": "Basic statistics",
     "tier": "important",
     "probe": "math",
     "level": 2
    },
    {
     "ar": "تصوير البيانات",
     "en": "Data visualisation",
     "tier": "important",
     "probe": "design",
     "level": 2
    },
    {
     "ar": "تنظيف البيانات والتوثيق",
     "en": "Data cleaning and documentation",
     "tier": "important",
     "probe": "db",
     "level": 2
    },
    {
     "ar": "لوحات المتابعة (Power BI أو Looker Studio)",
     "en": "Dashboards (Power BI or Looker Studio)",
     "tier": "extra",
     "probe": "design",
     "level": 1
    }
   ],
   "stages": [
    {
     "ar": "أساسيات",
     "en": "Foundations",
     "projects": [
      {
       "ar": "تنظيف مجموعة بيانات عامة وتلخيصها في خمسة أسئلة",
       "en": "Clean a public dataset and answer five questions from it"
      },
      {
       "ar": "تقرير Excel بجداول محورية ورسوم",
       "en": "An Excel report with pivot tables and charts"
      }
     ]
    },
    {
     "ar": "توسّع",
     "en": "Growth",
     "projects": [
      {
       "ar": "تحليل بقاعدة بيانات حقيقية باستخدام SQL",
       "en": "An analysis against a real database using SQL"
      },
      {
       "ar": "لوحة متابعة تتفضل أسبوعيًا من نفس البيانات",
       "en": "A dashboard that refreshes weekly from the same data"
      }
     ]
    },
    {
     "ar": "إنتاج",
     "en": "Production",
     "projects": [
      {
       "ar": "تحليل يجاوب على قرار واحد ويقترح الخطوة التالية",
       "en": "An analysis that answers one decision and recommends the next step"
      },
      {
       "ar": "مراجعة تحليل شخص آخر وتصحيح أخطاء المنهج",
       "en": "Review someone else's analysis and fix methodological errors"
      }
     ]
    }
   ],
   "res": [
    {
     "t": "Kaggle Learn",
     "u": "https://www.kaggle.com/learn"
    },
    {
     "t": "pandas Documentation",
     "u": "https://pandas.pydata.org/docs/"
    },
    {
     "t": "Google Data Analytics — Foundations",
     "u": "https://www.coursera.org/professional-certificates/google-data-analytics"
    },
    {
     "t": "Storytelling with Data",
     "u": "https://www.storytellingwithdata.com/"
    }
   ]
  },
  {
   "id": "devops",
   "ar": "البنية التحتية وDevOps",
   "en": "DevOps and Platform Engineering",
   "tag_ar": "تشغيل",
   "tag_en": "Operations",
   "sum_ar": "توصيل الكود بالإنتاج بأمان: بناء آلي، حاويات، مراقبة، واستجابة للأعطال.",
   "sum_en": "Gets code to production safely: automation, containers, monitoring and incident response.",
   "need": {
    "prog": 2,
    "db": 1,
    "net": 3,
    "design": 0,
    "math": 1
   },
   "traits": {
    "code": 0.6,
    "people": 0.4,
    "design": 0.1,
    "data": 0.3
   },
   "intensity": 3,
   "english": 2,
   "goal": {
    "internship": 0.7,
    "firstjob": 0.8,
    "switch": 0.9,
    "project": 0.6,
    "freelance": 0.7
   },
   "skills": [
    {
     "ar": "لينكس وسطر الأوامر",
     "en": "Linux and the command line",
     "tier": "core",
     "probe": "net",
     "level": 3
    },
    {
     "ar": "Git",
     "en": "Git",
     "tier": "core",
     "probe": "prog",
     "level": 2
    },
    {
     "ar": "Docker والحاويات",
     "en": "Docker and containers",
     "tier": "core",
     "probe": "net",
     "level": 2
    },
    {
     "ar": "الشبكات (DNS وHTTP والتوازن)",
     "en": "Networking (DNS, HTTP, load balancing)",
     "tier": "core",
     "probe": "net",
     "level": 2
    },
    {
     "ar": "خطوط النشر الآلي (CI/CD)",
     "en": "CI/CD pipelines",
     "tier": "important",
     "probe": "prog",
     "level": 2
    },
    {
     "ar": "سكربتات (Bash أو Python)",
     "en": "Scripting (Bash or Python)",
     "tier": "important",
     "probe": "prog",
     "level": 2
    },
    {
     "ar": "Kubernetes",
     "en": "Kubernetes",
     "tier": "extra",
     "probe": "net",
     "level": 3
    }
   ],
   "stages": [
    {
     "ar": "أساسيات",
     "en": "Foundations",
     "projects": [
      {
       "ar": "خادم لينكس تشغّله وتنشر عليه تطبيقًا بسيطًا",
       "en": "A Linux server running a small deployed app"
      },
      {
       "ar": "حزمة تطبيق في Docker",
       "en": "Package an app in Docker"
      }
     ]
    },
    {
     "ar": "توسّع",
     "en": "Growth",
     "projects": [
      {
       "ar": "خط CI يبني ويختبر وينشر تلقائيًا",
       "en": "A CI pipeline that builds, tests and deploys"
      },
      {
       "ar": "بيئة فيها تطبيق وقاعدة بيانات وقاعدة نسخ احتياطي",
       "en": "An environment with an app, a database and backups"
      }
     ]
    },
    {
     "ar": "إنتاج",
     "en": "Production",
     "projects": [
      {
       "ar": "لوحة مراقبة وتنبيهات لأعطال الخدمة",
       "en": "A monitoring dashboard and alerts for outages"
      },
      {
       "ar": "سيناريو استجابة لعطل موثّق من البداية للنهاية",
       "en": "A documented incident response runbook"
      }
     ]
    }
   ],
   "res": [
    {
     "t": "Docker Documentation",
     "u": "https://docs.docker.com/"
    },
    {
     "t": "Kubernetes Documentation",
     "u": "https://kubernetes.io/docs/"
    },
    {
     "t": "roadmap.sh — DevOps",
     "u": "https://roadmap.sh/devops"
    },
    {
     "t": "GitHub Actions Documentation",
     "u": "https://docs.github.com/actions"
    }
   ]
  },
  {
   "id": "security",
   "ar": "الأمن السيبراني",
   "en": "Cybersecurity",
   "tag_ar": "أمن",
   "tag_en": "Security",
   "sum_ar": "إيجاد الثغرات قبل غيرك، وإغلاقها، وبناء دفاعات تُختبر بالفعل.",
   "sum_en": "Find holes before someone else does, close them, and build defences that are actually tested.",
   "need": {
    "prog": 2,
    "db": 1,
    "net": 3,
    "design": 0,
    "math": 1
   },
   "traits": {
    "code": 0.65,
    "people": 0.35,
    "design": 0.1,
    "data": 0.4
   },
   "intensity": 3,
   "english": 3,
   "goal": {
    "internship": 0.7,
    "firstjob": 0.8,
    "switch": 0.8,
    "project": 0.6,
    "freelance": 0.8
   },
   "skills": [
    {
     "ar": "الشبكات وبروتوكولات الإنترنت",
     "en": "Networking and internet protocols",
     "tier": "core",
     "probe": "net",
     "level": 3
    },
    {
     "ar": "لينكس",
     "en": "Linux",
     "tier": "core",
     "probe": "net",
     "level": 2
    },
    {
     "ar": "أساسيات الويب (HTTP وJavaScript)",
     "en": "Web fundamentals (HTTP and JavaScript)",
     "tier": "core",
     "probe": "prog",
     "level": 2
    },
    {
     "ar": "ثغرات الويب الشائعة (OWASP Top 10)",
     "en": "Common web flaws (OWASP Top 10)",
     "tier": "core",
     "probe": "prog",
     "level": 2
    },
    {
     "ar": "سكربتات Python للفحص",
     "en": "Python for scanning and tooling",
     "tier": "important",
     "probe": "prog",
     "level": 2
    },
    {
     "ar": "التشفير التطبيقي",
     "en": "Applied cryptography",
     "tier": "important",
     "probe": "math",
     "level": 2
    },
    {
     "ar": "الاستجابة للحوادث والتقارير",
     "en": "Incident response and reporting",
     "tier": "extra",
     "probe": "net",
     "level": 2
    }
   ],
   "stages": [
    {
     "ar": "أساسيات",
     "en": "Foundations",
     "projects": [
      {
       "ar": "تنصيب بيئة تدريب وقراءة أساسيات الشبكات",
       "en": "Set up a practice lab and work through networking basics"
      },
      {
       "ar": "حل تحديات أساسية في Web Security Academy",
       "en": "Complete introductory Web Security Academy labs"
      }
     ]
    },
    {
     "ar": "توسّع",
     "en": "Growth",
     "projects": [
      {
       "ar": "فحص تطبيق تدريبي وتوثيق الثغرات بخطوات الإعادة",
       "en": "Test a practice app and document flaws with reproduction steps"
      },
      {
       "ar": "سكربت فحص آلي بسيط",
       "en": "A small automated scanning script"
      }
     ]
    },
    {
     "ar": "إنتاج",
     "en": "Production",
     "projects": [
      {
       "ar": "تقرير اختراق مصغّر بترتيب الخطورة والتوصيات",
       "en": "A mini penetration report ordered by severity with fixes"
      },
      {
       "ar": "بناء قائمة تحقق دفاعية وتطبيقها على خدمة",
       "en": "Build a defensive checklist and apply it to a service"
      }
     ]
    }
   ],
   "res": [
    {
     "t": "OWASP Top 10",
     "u": "https://owasp.org/www-project-top-ten/"
    },
    {
     "t": "PortSwigger Web Security Academy",
     "u": "https://portswigger.net/web-security"
    },
    {
     "t": "roadmap.sh — Cyber Security",
     "u": "https://roadmap.sh/cyber-security"
    },
    {
     "t": "TryHackMe",
     "u": "https://tryhackme.com/"
    }
   ]
  },
  {
   "id": "qa",
   "ar": "ضمان الجودة والاختبار الآلي",
   "en": "QA and Test Automation",
   "tag_ar": "جودة",
   "tag_en": "Quality",
   "sum_ar": "التأكد أن ما بُني فعلًا يفعل ما ينبغي أن يفعله، قبل أن يكتشف المستخدم العكس.",
   "sum_en": "Makes sure what was built actually works before a user finds out it does not.",
   "need": {
    "prog": 2,
    "db": 1,
    "net": 1,
    "design": 1,
    "math": 0
   },
   "traits": {
    "code": 0.6,
    "people": 0.5,
    "design": 0.3,
    "data": 0.3
   },
   "intensity": 2,
   "english": 2,
   "goal": {
    "internship": 0.9,
    "firstjob": 0.9,
    "switch": 0.8,
    "project": 0.5,
    "freelance": 0.7
   },
   "skills": [
    {
     "ar": "أساسيات البرمجة",
     "en": "Programming fundamentals",
     "tier": "core",
     "probe": "prog",
     "level": 2
    },
    {
     "ar": "تصميم حالات الاختبار",
     "en": "Test case design",
     "tier": "core",
     "probe": "prog",
     "level": 2
    },
    {
     "ar": "اختبار الـAPIs (Postman أو مشابه)",
     "en": "API testing (Postman or similar)",
     "tier": "important",
     "probe": "net",
     "level": 2
    },
    {
     "ar": "أتمتة المتصفح (Playwright أو Selenium)",
     "en": "Browser automation (Playwright or Selenium)",
     "tier": "important",
     "probe": "prog",
     "level": 2
    },
    {
     "ar": "SQL للتحقق من البيانات",
     "en": "SQL for data checks",
     "tier": "important",
     "probe": "db",
     "level": 1
    },
    {
     "ar": "الاختبار داخل خط النشر",
     "en": "Testing inside the delivery pipeline",
     "tier": "extra",
     "probe": "net",
     "level": 1
    },
    {
     "ar": "كتابة تقارير أخطاء واضحة",
     "en": "Writing clear bug reports",
     "tier": "extra",
     "probe": "soft",
     "level": 1
    }
   ],
   "stages": [
    {
     "ar": "أساسيات",
     "en": "Foundations",
     "projects": [
      {
       "ar": "خطة اختبار يدوية لتطبيق حقيقي مع حالات مكتوبة",
       "en": "A manual test plan for a real app with written cases"
      },
      {
       "ar": "قائمة أخطاء موثّقة بخطوات الإعادة",
       "en": "A documented bug list with reproduction steps"
      }
     ]
    },
    {
     "ar": "توسّع",
     "en": "Growth",
     "projects": [
      {
       "ar": "اختبارات API آلية لمجموعة طلبات",
       "en": "Automated API tests for a request collection"
      },
      {
       "ar": "أول اختبار متصفح آلي يغطي مسار تسجيل الدخول",
       "en": "A first automated browser test covering sign-in"
      }
     ]
    },
    {
     "ar": "إنتاج",
     "en": "Production",
     "projects": [
      {
       "ar": "حزمة اختبارات تعمل في CI على كل تغيير",
       "en": "A test suite running in CI on every change"
      },
      {
       "ar": "تقرير جودة لنسخة إصدار بقرار إطلاق أو منع",
       "en": "A release quality report with a go or no-go call"
      }
     ]
    }
   ],
   "res": [
    {
     "t": "Playwright Documentation",
     "u": "https://playwright.dev/docs/intro"
    },
    {
     "t": "ISTQB Glossary",
     "u": "https://glossary.istqb.org/"
    },
    {
     "t": "roadmap.sh — QA",
     "u": "https://roadmap.sh/qa"
    },
    {
     "t": "Ministry of Testing",
     "u": "https://www.ministryoftesting.com/"
    }
   ]
  },
  {
   "id": "uiux",
   "ar": "تصميم تجربة المستخدم",
   "en": "UI/UX Design",
   "tag_ar": "تصميم",
   "tag_en": "Design",
   "sum_ar": "فهم المستخدم وتحويل حاجته إلى واجهة واضحة تُختبر معه، لا مجرد شكل جميل.",
   "sum_en": "Understands the user and turns the need into a clear interface, tested with real people.",
   "need": {
    "prog": 0,
    "db": 0,
    "net": 0,
    "design": 3,
    "math": 0
   },
   "traits": {
    "code": 0.2,
    "people": 0.7,
    "design": 0.95,
    "data": 0.3
   },
   "intensity": 2,
   "english": 2,
   "goal": {
    "internship": 0.8,
    "firstjob": 0.8,
    "switch": 0.9,
    "project": 0.8,
    "freelance": 0.9
   },
   "skills": [
    {
     "ar": "أساسيات التصميم البصري (تسلسل وتباعد ولون)",
     "en": "Visual design basics (hierarchy, spacing, colour)",
     "tier": "core",
     "probe": "design",
     "level": 3
    },
    {
     "ar": "Figma",
     "en": "Figma",
     "tier": "core",
     "probe": "design",
     "level": 3
    },
    {
     "ar": "أبحاث المستخدم والمقابلات",
     "en": "User research and interviews",
     "tier": "core",
     "probe": "design",
     "level": 2
    },
    {
     "ar": "النماذج الأولية والاختبار",
     "en": "Prototyping and usability testing",
     "tier": "important",
     "probe": "design",
     "level": 2
    },
    {
     "ar": "أنظمة التصميم",
     "en": "Design systems",
     "tier": "important",
     "probe": "design",
     "level": 2
    },
    {
     "ar": "أساسيات HTML وCSS",
     "en": "HTML and CSS basics",
     "tier": "extra",
     "probe": "prog",
     "level": 1
    },
    {
     "ar": "إمكانية الوصول",
     "en": "Accessibility",
     "tier": "extra",
     "probe": "design",
     "level": 2
    }
   ],
   "stages": [
    {
     "ar": "أساسيات",
     "en": "Foundations",
     "projects": [
      {
       "ar": "إعادة تصميم شاشة واحدة مع شرح كل قرار",
       "en": "Redesign one screen and explain every decision"
      },
      {
       "ar": "خمس مقابلات مستخدمين وتلخيص النتائج",
       "en": "Five user interviews and a findings summary"
      }
     ]
    },
    {
     "ar": "توسّع",
     "en": "Growth",
     "projects": [
      {
       "ar": "نموذج أولي تفاعلي لمسار كامل في Figma",
       "en": "An interactive prototype of a full flow in Figma"
      },
      {
       "ar": "اختبار قابلية استخدام مع ثلاثة أشخاص وتوثيق الملاحظات",
       "en": "Usability test with three people and documented findings"
      }
     ]
    },
    {
     "ar": "إنتاج",
     "en": "Production",
     "projects": [
      {
       "ar": "نظام تصميم بمكوّنات وحالات",
       "en": "A design system with components and states"
      },
      {
       "ar": "دراسة حالة من البحث للنتيجة النهائية",
       "en": "A case study from research to final interface"
      }
     ]
    }
   ],
   "res": [
    {
     "t": "Figma Learn",
     "u": "https://help.figma.com/hc/en-us/categories/360002051613"
    },
    {
     "t": "Nielsen Norman Group — Articles",
     "u": "https://www.nngroup.com/articles/"
    },
    {
     "t": "W3C WAI — Accessibility Fundamentals",
     "u": "https://www.w3.org/WAI/fundamentals/"
    },
    {
     "t": "Laws of UX",
     "u": "https://lawsofux.com/"
    }
   ]
  },
  {
   "id": "product",
   "ar": "إدارة المنتج",
   "en": "Product Management",
   "tag_ar": "منتج",
   "tag_en": "Product",
   "sum_ar": "تحديد ما يستحق أن يُبنى ولمن، وقيادة الفريق لتنفيذه وقياس نتيجته.",
   "sum_en": "Decides what is worth building and for whom, then leads the team to ship and measure it.",
   "need": {
    "prog": 1,
    "db": 1,
    "net": 0,
    "design": 1,
    "math": 1
   },
   "traits": {
    "code": 0.25,
    "people": 0.95,
    "design": 0.5,
    "data": 0.6
   },
   "intensity": 2,
   "english": 3,
   "goal": {
    "internship": 0.6,
    "firstjob": 0.7,
    "switch": 0.9,
    "project": 0.7,
    "freelance": 0.6
   },
   "skills": [
    {
     "ar": "فهم المستخدم والمشكلة",
     "en": "Understanding users and problems",
     "tier": "core",
     "probe": "soft",
     "level": 3
    },
    {
     "ar": "كتابة مواصفات ومتطلبات واضحة",
     "en": "Writing clear specs and requirements",
     "tier": "core",
     "probe": "soft",
     "level": 3
    },
    {
     "ar": "أولويات ومقاييس نجاح",
     "en": "Prioritisation and success metrics",
     "tier": "core",
     "probe": "math",
     "level": 2
    },
    {
     "ar": "تحليل البيانات لاتخاذ قرار",
     "en": "Using data to decide",
     "tier": "important",
     "probe": "db",
     "level": 1
    },
    {
     "ar": "العمل مع المطورين والمصممين",
     "en": "Working with engineers and designers",
     "tier": "important",
     "probe": "soft",
     "level": 3
    },
    {
     "ar": "فهم تقني للـAPIs والمنصات",
     "en": "Technical literacy (APIs, platforms)",
     "tier": "extra",
     "probe": "prog",
     "level": 1
    },
    {
     "ar": "إدارة الإصدارات والتواصل",
     "en": "Release management and communication",
     "tier": "extra",
     "probe": "soft",
     "level": 3
    }
   ],
   "stages": [
    {
     "ar": "أساسيات",
     "en": "Foundations",
     "projects": [
      {
       "ar": "تحليل منتج تعرفه وكتابة ثلاث فرص تحسين",
       "en": "Analyse a product you know and write three improvement opportunities"
      },
      {
       "ar": "مواصفة صفحة واحدة لميزة صغيرة",
       "en": "A one-page spec for a small feature"
      }
     ]
    },
    {
     "ar": "توسّع",
     "en": "Growth",
     "projects": [
      {
       "ar": "خريطة طريق لثلاثة أشهر بمقاييس",
       "en": "A three-month roadmap with metrics"
      },
      {
       "ar": "مقابلات مع خمسة مستخدمين وتحديد المشكلة الأساسية",
       "en": "Five user interviews and a clear problem statement"
      }
     ]
    },
    {
     "ar": "إنتاج",
     "en": "Production",
     "projects": [
      {
       "ar": "إطلاق ميزة صغيرة من الفكرة للقياس",
       "en": "Ship a small feature from idea to measurement"
      },
      {
       "ar": "تحليل نتائج الإطلاق وقرار الخطوة التالية",
       "en": "Analyse launch results and decide the next step"
      }
     ]
    }
   ],
   "res": [
    {
     "t": "SVPG — Articles",
     "u": "https://www.svpg.com/articles/"
    },
    {
     "t": "Atlassian — Product requirements",
     "u": "https://www.atlassian.com/agile/product-management/requirements"
    },
    {
     "t": "Scrum Guide",
     "u": "https://scrumguides.org/"
    },
    {
     "t": "Lenny's Newsletter",
     "u": "https://www.lennysnewsletter.com/"
    }
   ]
  }
 ],
 "questions": [
  {
   "id": "field",
   "ar": "ما تخصصك أو مجالك؟",
   "en": "What is your field of study?",
   "opts": [
    {
     "k": "cs",
     "ar": "حاسبات أو تقنية معلومات",
     "en": "Computing or IT"
    },
    {
     "k": "eng",
     "ar": "هندسة",
     "en": "Engineering"
    },
    {
     "k": "bus",
     "ar": "أعمال أو اقتصاد",
     "en": "Business or economics"
    },
    {
     "k": "des",
     "ar": "تصميم أو فنون",
     "en": "Design or arts"
    },
    {
     "k": "sci",
     "ar": "علوم أو رياضيات",
     "en": "Science or maths"
    },
    {
     "k": "med",
     "ar": "طب أو صحة",
     "en": "Medicine or health"
    },
    {
     "k": "hum",
     "ar": "آداب أو علوم اجتماعية",
     "en": "Humanities or social sciences"
    },
    {
     "k": "none",
     "ar": "لست طالبًا / مجال آخر",
     "en": "Not studying / another field"
    }
   ]
  },
  {
   "id": "year",
   "ar": "في أي سنة دراسية؟",
   "en": "Which year are you in?",
   "opts": [
    {
     "k": "y1",
     "ar": "السنة الأولى",
     "en": "First year"
    },
    {
     "k": "y2",
     "ar": "السنة الثانية",
     "en": "Second year"
    },
    {
     "k": "y3",
     "ar": "السنة الثالثة",
     "en": "Third year"
    },
    {
     "k": "y4",
     "ar": "السنة الرابعة أو أكتر",
     "en": "Fourth year or beyond"
    },
    {
     "k": "grad",
     "ar": "متخرج",
     "en": "Graduated"
    },
    {
     "k": "out",
     "ar": "لست في الدراسة",
     "en": "Not a student"
    }
   ]
  },
  {
   "id": "like",
   "ar": "أكتر مادة أو نشاط بتستمتع بيه؟",
   "en": "Which subject or activity do you enjoy most?",
   "opts": [
    {
     "k": "prog",
     "ar": "البرمجة وحل المشكلات",
     "en": "Programming and problem solving"
    },
    {
     "k": "data",
     "ar": "الأرقام والإحصاء",
     "en": "Numbers and statistics"
    },
    {
     "k": "design",
     "ar": "التصميم والشكل",
     "en": "Design and how things look"
    },
    {
     "k": "net",
     "ar": "الشبكات والأنظمة",
     "en": "Networks and systems"
    },
    {
     "k": "biz",
     "ar": "الأعمال والتخطيط",
     "en": "Business and planning"
    },
    {
     "k": "write",
     "ar": "الكتابة والشرح",
     "en": "Writing and explaining"
    }
   ]
  },
  {
   "id": "prog",
   "ar": "مستواك في البرمجة؟",
   "en": "Your programming level?",
   "opts": [
    {
     "k": "0",
     "ar": "مبتدئ خالص",
     "en": "No experience"
    },
    {
     "k": "1",
     "ar": "أساسيات: متغيرات وشروط وحلقات",
     "en": "Basics: variables, conditions, loops"
    },
    {
     "k": "2",
     "ar": "أعمل مشاريع صغيرة بنفسي",
     "en": "I build small projects on my own"
    },
    {
     "k": "3",
     "ar": "أعمل مشاريع كاملة وأفهم البنية",
     "en": "I build complete projects and understand structure"
    }
   ]
  },
  {
   "id": "db",
   "ar": "مستواك في قواعد البيانات وSQL؟",
   "en": "Your databases and SQL level?",
   "opts": [
    {
     "k": "0",
     "ar": "مبتدئ خالص",
     "en": "No experience"
    },
    {
     "k": "1",
     "ar": "أعرف الجداول والاستعلامات البسيطة",
     "en": "Tables and simple queries"
    },
    {
     "k": "2",
     "ar": "أكتب استعلامات فيها ربط وتجميع",
     "en": "Joins and aggregation"
    },
    {
     "k": "3",
     "ar": "أصمّم قاعدة بيانات وأحسّن استعلاماتها",
     "en": "I design schemas and tune queries"
    }
   ]
  },
  {
   "id": "net",
   "ar": "مستواك في الشبكات وأنظمة التشغيل؟",
   "en": "Your networking and operating systems level?",
   "opts": [
    {
     "k": "0",
     "ar": "مبتدئ خالص",
     "en": "No experience"
    },
    {
     "k": "1",
     "ar": "أعرف الأساسيات: IP وDNS",
     "en": "Basics: IP and DNS"
    },
    {
     "k": "2",
     "ar": "أضبط شبكة أو خادم بنفسي",
     "en": "I can set up a network or a server"
    },
    {
     "k": "3",
     "ar": "أدير أنظمة وخدمات بشكل منتظم",
     "en": "I run systems and services regularly"
    }
   ]
  },
  {
   "id": "design",
   "ar": "مستواك في التصميم وواجهات الاستخدام؟",
   "en": "Your design and interface level?",
   "opts": [
    {
     "k": "0",
     "ar": "مبتدئ خالص",
     "en": "No experience"
    },
    {
     "k": "1",
     "ar": "أعرف التباعد والألوان الأساسية",
     "en": "Spacing and basic colour"
    },
    {
     "k": "2",
     "ar": "أصمّم شاشات كاملة بنفسي",
     "en": "I design complete screens"
    },
    {
     "k": "3",
     "ar": "أعمل نماذج أولية وأختبرها مع مستخدمين",
     "en": "I prototype and test with users"
    }
   ]
  },
  {
   "id": "style",
   "ar": "أنت أقرب لإيه؟",
   "en": "Which is closer to you?",
   "opts": [
    {
     "k": "code",
     "ar": "أشتغل على الكود لوحدي لساعات",
     "en": "Working on code alone for hours"
    },
    {
     "k": "mix",
     "ar": "مزيج بين الكود والناس",
     "en": "A mix of code and people"
    },
    {
     "k": "people",
     "ar": "أتعامل مع الناس وأرتّب العمل",
     "en": "Working with people and organising work"
    }
   ]
  },
  {
   "id": "hours",
   "ar": "كام ساعة في الأسبوع تقدر تخصصها للتعلم؟",
   "en": "How many hours a week can you commit to learning?",
   "opts": [
    {
     "k": "3",
     "ar": "أقل من ٥",
     "en": "Under 5"
    },
    {
     "k": "8",
     "ar": "من ٥ إلى ١٠",
     "en": "5 to 10"
    },
    {
     "k": "12",
     "ar": "من ١٠ إلى ١٥",
     "en": "10 to 15"
    },
    {
     "k": "18",
     "ar": "من ١٥ إلى ٢٠",
     "en": "15 to 20"
    },
    {
     "k": "22",
     "ar": "أكتر من ٢٠",
     "en": "Over 20"
    }
   ]
  },
  {
   "id": "goal",
   "ar": "ما هدفك من الخطة؟",
   "en": "What is the goal of your plan?",
   "opts": [
    {
     "k": "internship",
     "ar": "ألاقي تدريب",
     "en": "Land an internship"
    },
    {
     "k": "firstjob",
     "ar": "أول وظيفة",
     "en": "A first job"
    },
    {
     "k": "switch",
     "ar": "أغيّر مساري المهني",
     "en": "Switch careers"
    },
    {
     "k": "project",
     "ar": "مشروع شخصي",
     "en": "A personal project"
    },
    {
     "k": "freelance",
     "ar": "شغل حر",
     "en": "Freelance work"
    }
   ]
  },
  {
   "id": "english",
   "ar": "مستوى الإنجليزي عندك؟",
   "en": "Your English level?",
   "opts": [
    {
     "k": "1",
     "ar": "أقرأ بمساعدة",
     "en": "I read with help"
    },
    {
     "k": "2",
     "ar": "أقرأ وأكتب بشكل كافي",
     "en": "I read and write well enough"
    },
    {
     "k": "3",
     "ar": "أقرأ وأكتب وأتكلم بثقة",
     "en": "I read, write and speak confidently"
    }
   ]
  },
  {
   "id": "learn",
   "ar": "إلى أي حد تستطيع أن تتعلم وحدك دون مدرّس؟",
   "en": "How well do you learn on your own without a teacher?",
   "opts": [
    {
     "k": "low",
     "ar": "محتاج حد يوجهني دايمًا",
     "en": "I need someone to guide me"
    },
    {
     "k": "mid",
     "ar": "أتعلم لو عندي خطة واضحة",
     "en": "I learn with a clear plan"
    },
    {
     "k": "high",
     "ar": "أتعلم من التوثيق والتجربة لوحدي",
     "en": "I learn from docs and experimenting alone"
    }
   ]
  },
  {
   "id": "math",
   "ar": "إلى أي حد أنت مرتاح مع الرياضيات والإحصاء؟",
   "en": "How comfortable are you with maths and statistics?",
   "opts": [
    {
     "k": "0",
     "ar": "غير مرتاح إطلاقًا",
     "en": "Not comfortable"
    },
    {
     "k": "1",
     "ar": "أساسيات فقط",
     "en": "Basics only"
    },
    {
     "k": "2",
     "ar": "مرتاح",
     "en": "Comfortable"
    },
    {
     "k": "3",
     "ar": "مرتاح جدًا",
     "en": "Very comfortable"
    }
   ]
  },
  {
   "id": "work",
   "ar": "أي نوع شغل يوصفك أكتر؟",
   "en": "Which kind of work describes you best?",
   "opts": [
    {
     "k": "build",
     "ar": "أبني حاجات شغالة",
     "en": "Building working things"
    },
    {
     "k": "analyze",
     "ar": "أحلل بيانات وأطلّع إجابات",
     "en": "Analysing data for answers"
    },
    {
     "k": "design",
     "ar": "أصمّم تجربة يستخدمها الناس",
     "en": "Designing what people use"
    },
    {
     "k": "operate",
     "ar": "أشغّل وأصلح الأنظمة",
     "en": "Running and fixing systems"
    },
    {
     "k": "protect",
     "ar": "أحمي الأنظمة من الاختراق",
     "en": "Protecting systems"
    },
    {
     "k": "assure",
     "ar": "أتأكد إن الشغل صح قبل التسليم",
     "en": "Making sure work is right before delivery"
    }
   ]
  }
 ],
 "traitByWork": {
  "build": {
   "code": 1.0,
   "people": 0.2,
   "design": 0.4,
   "data": 0.3
  },
  "analyze": {
   "code": 0.4,
   "people": 0.3,
   "design": 0.2,
   "data": 1.0
  },
  "design": {
   "code": 0.2,
   "people": 0.5,
   "design": 1.0,
   "data": 0.2
  },
  "operate": {
   "code": 0.6,
   "people": 0.4,
   "design": 0.1,
   "data": 0.3
  },
  "protect": {
   "code": 0.7,
   "people": 0.3,
   "design": 0.1,
   "data": 0.4
  },
  "assure": {
   "code": 0.6,
   "people": 0.6,
   "design": 0.3,
   "data": 0.4
  }
 },
 "workAffinity": {
  "build": {
   "backend": 1,
   "frontend": 1,
   "qa": 0.5,
   "devops": 0.6,
   "security": 0.4,
   "data-analysis": 0.4,
   "uiux": 0.5,
   "product": 0.5
  },
  "analyze": {
   "data-analysis": 1,
   "product": 0.7,
   "qa": 0.6,
   "backend": 0.5,
   "security": 0.5,
   "devops": 0.4,
   "frontend": 0.3,
   "uiux": 0.3
  },
  "design": {
   "uiux": 1,
   "frontend": 0.8,
   "product": 0.6,
   "qa": 0.3,
   "backend": 0.2,
   "data-analysis": 0.3,
   "devops": 0.1,
   "security": 0.1
  },
  "operate": {
   "devops": 1,
   "security": 0.8,
   "qa": 0.6,
   "backend": 0.5,
   "data-analysis": 0.3,
   "frontend": 0.3,
   "uiux": 0.1,
   "product": 0.2
  },
  "protect": {
   "security": 1,
   "devops": 0.8,
   "qa": 0.6,
   "backend": 0.5,
   "data-analysis": 0.3,
   "frontend": 0.2,
   "uiux": 0.1,
   "product": 0.2
  },
  "assure": {
   "qa": 1,
   "data-analysis": 0.6,
   "devops": 0.6,
   "security": 0.6,
   "backend": 0.5,
   "frontend": 0.5,
   "product": 0.5,
   "uiux": 0.4
  }
 },
 "likeBonus": {
  "prog": {
   "backend": 1,
   "frontend": 0.8,
   "devops": 0.6,
   "security": 0.6,
   "qa": 0.6,
   "uiux": 0.2,
   "product": 0.2,
   "data-analysis": 0.3
  },
  "data": {
   "data-analysis": 1,
   "product": 0.5,
   "backend": 0.3,
   "qa": 0.3,
   "security": 0.3,
   "devops": 0.2,
   "frontend": 0.2,
   "uiux": 0.2
  },
  "design": {
   "uiux": 1,
   "frontend": 0.7,
   "product": 0.5,
   "qa": 0.2,
   "backend": 0.1,
   "data-analysis": 0.3,
   "devops": 0.1,
   "security": 0.1
  },
  "net": {
   "devops": 1,
   "security": 0.9,
   "backend": 0.5,
   "qa": 0.3,
   "data-analysis": 0.1,
   "frontend": 0.2,
   "uiux": 0.1,
   "product": 0.1
  },
  "biz": {
   "product": 1,
   "data-analysis": 0.5,
   "qa": 0.4,
   "devops": 0.2,
   "security": 0.2,
   "backend": 0.3,
   "frontend": 0.3,
   "uiux": 0.4
  },
  "write": {
   "product": 0.6,
   "uiux": 0.4,
   "qa": 0.4,
   "data-analysis": 0.4,
   "frontend": 0.4,
   "backend": 0.3,
   "security": 0.3,
   "devops": 0.2
  }
 },
 "fieldBonus": {
  "cs": {
   "backend": 0.5,
   "frontend": 0.5,
   "devops": 0.5,
   "security": 0.5,
   "qa": 0.5,
   "data-analysis": 0.5,
   "uiux": 0.2,
   "product": 0.3
  },
  "eng": {
   "backend": 0.4,
   "devops": 0.5,
   "security": 0.4,
   "qa": 0.4,
   "data-analysis": 0.4,
   "frontend": 0.3,
   "uiux": 0.2,
   "product": 0.2
  },
  "bus": {
   "product": 0.6,
   "data-analysis": 0.5,
   "qa": 0.3,
   "backend": 0.2,
   "frontend": 0.2,
   "devops": 0.1,
   "security": 0.1,
   "uiux": 0.2
  },
  "des": {
   "uiux": 0.8,
   "frontend": 0.4,
   "product": 0.3,
   "qa": 0.1,
   "backend": 0.1,
   "data-analysis": 0.1,
   "devops": 0.1,
   "security": 0.1
  },
  "sci": {
   "data-analysis": 0.5,
   "backend": 0.4,
   "security": 0.3,
   "qa": 0.3,
   "devops": 0.2,
   "frontend": 0.2,
   "uiux": 0.1,
   "product": 0.2
  },
  "med": {
   "data-analysis": 0.4,
   "qa": 0.3,
   "product": 0.3,
   "uiux": 0.2,
   "backend": 0.2,
   "frontend": 0.2,
   "devops": 0.1,
   "security": 0.1
  },
  "hum": {
   "product": 0.4,
   "uiux": 0.3,
   "qa": 0.3,
   "data-analysis": 0.2,
   "frontend": 0.2,
   "backend": 0.1,
   "devops": 0.1,
   "security": 0.1
  },
  "none": {
   "backend": 0.3,
   "frontend": 0.3,
   "devops": 0.3,
   "security": 0.3,
   "qa": 0.3,
   "data-analysis": 0.3,
   "uiux": 0.3,
   "product": 0.3
  }
 },
 "meta": {
  "careers": 8,
  "skills": 56
 }
};
