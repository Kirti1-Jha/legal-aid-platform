import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // React already escapes output safely; i18next's own
                          // escaping was corrupting characters like "/" into "&#x2F;"
    },
    resources: {
      en: {
        translation: {
          // --- existing keys ---
          title: "Legal Aid Platform",
          subtitle: "Every citizen deserves justice",
          login: "Login",
          register: "Register",
          email: "Email address",
          password: "Password",
          loginBtn: "Login",
          registerBtn: "Register",
          footer: "Free legal help for citizens of India",
          success: "Registered! Now login.",
          error: "Something went wrong, try again",

          // --- dashboard ---
          dashboard: {
            greeting: "Welcome",
            offline: "You're offline — Rights, Helplines and saved info still work",
            logout: "Logout",
            back: "Back",
            myCases: "My Cases",
            fileCase: "File a New Case",
            loadingCases: "Loading your cases…",
            noCases: "No cases yet",
            noCasesHint: "Tap \"Upload a Document\" to get started",
            lawyerNote: "Lawyer's Note",

            // action cards
            uploadDoc: "Upload a Document",
            checkRights: "Check My Rights",
            trackCase: "Track My Case",
            talkSomeone: "Talk to Someone",
            askAssistant: "Describe My Problem",

            // info strip
            infoText: "This platform is free. Your documents are kept safe and private. We are here to help you.",

            // document upload / OCR flow
            uploadHint: "Take a clear photo of your document",
            uploadHintSub: "FIR copy, land deed, legal notice — any legal paper",
            readingDoc: "Reading your document…",
            readingDocSub: "This may take a few seconds. Please wait.",

            // new case form
            category: "What type of problem?",
            describe: "Describe your problem",
            describePlaceholder: "E.g. My neighbour has taken over my land…",
            describeError: "Please describe your problem before submitting.",
            submit: "Submit My Case",
            submitting: "Submitting…",
            submitError: "Could not submit. Please try again.",

            // category labels (8 — matches backend classifier)
            cat: {
              land:         "Land / Property",
              labour:       "Work / Labour",
              cyber:        "Cyber / Online",
              family:       "Family",
              criminal:     "Criminal / FIR",
              womenSafety:  "Women's Safety",
              childSafety:  "Child Safety",
              other:        "Other",
            },

            // case progress tracker
            status: {
              received:   "Received",
              inProgress: "In Progress",
              resolved:   "Resolved",
            },

            // --- Check My Rights ---
            rights: {
              title: "Know Your Rights",
              subtitle: "Simple, general information. Every case is different — please confirm with a lawyer or free legal aid centre for your exact situation.",
              land: {
                title: "Land / Property",
                points: [
                  "You can see your land records at your local Tehsil / Revenue office.",
                  "No one can take your land without a proper legal process — eviction needs a court order.",
                  "If someone occupies your land illegally, you can file a police complaint and a civil case.",
                ],
              },
              labour: {
                title: "Work / Labour",
                points: [
                  "You have the right to be paid at least the minimum wage set by your state.",
                  "You can ask for written proof of your work, like a payslip.",
                  "Under MGNREGA, rural households have a right to 100 days of guaranteed work each year.",
                ],
              },
              cyber: {
                title: "Cyber / Online",
                points: [
                  "Report online fraud or harassment at cybercrime.gov.in or by calling 1930.",
                  "Banks must refund unauthorised transactions if you report within 3 working days.",
                  "Never share your OTP or bank PIN with anyone — even someone claiming to be a bank official.",
                ],
              },
              family: {
                title: "Family",
                points: [
                  "Women have the legal right to protection from domestic violence.",
                  "Every child has the right to free, compulsory education up to age 14.",
                  "You can legally claim maintenance (financial support) from a spouse or parent.",
                ],
              },
              criminal: {
                title: "Criminal / FIR",
                points: [
                  "Police cannot refuse to register an FIR for a serious (cognizable) offence — it is your right.",
                  "You are entitled to a free copy of the FIR once it is registered.",
                  "You have the right to a lawyer, even if you cannot afford one.",
                ],
              },
              womenSafety: {
                title: "Women's Safety",
                points: [
                  "You have the right to free legal aid and to file a complaint under the Domestic Violence Act, 2005.",
                  "You can request a woman police officer when reporting a crime against you.",
                  "Workplace harassment can be reported to your organisation's Internal Complaints Committee (POSH Act).",
                ],
              },
              childSafety: {
                title: "Child Safety",
                points: [
                  "Every child has the legal right to protection from abuse, child labour, and trafficking.",
                  "Child marriage is illegal — anyone can report it to the police or a Child Marriage Prohibition Officer.",
                  "The POCSO Act protects children from sexual abuse and requires fast, time-bound legal action.",
                ],
              },
              other: {
                title: "Other / General Rights",
                points: [
                  "Free legal aid is available if your income is below your state's limit (Legal Services Authorities Act).",
                  "You can file an RTI (Right to Information) request to get information from any government office.",
                  "You can approach your nearest Legal Aid Clinic or Lok Adalat for free dispute resolution.",
                ],
              },
            },

            // --- Talk to Someone ---
            help: {
              title: "Talk to Someone",
              subtitle: "These helplines are free and available across India. Tap a number to call.",
              callBtn: "Call Now",
              lines: {
                nalsa:    { name: "Legal Aid Helpline (NALSA)", desc: "Free legal help and advice", number: "15100" },
                women:    { name: "Women's Helpline",           desc: "Support for women in distress", number: "181" },
                child:    { name: "Child Helpline",              desc: "Support for children in danger", number: "1098" },
                cyber:    { name: "Cyber Crime Helpline",        desc: "Report online fraud or harassment", number: "1930" },
                police:   { name: "Police Emergency",            desc: "Immediate danger or emergency", number: "100" },
              },
            },

            // --- Describe My Problem (assistant) ---
            assistant: {
              title: "Describe My Problem",
              subtitle: "Type or speak about your problem in your own words. We will help you understand it — no need to file anything yet.",
              placeholder: "E.g. My employer has not paid my salary for 2 months…",
              micStart: "Tap to speak",
              micListening: "Listening… tap to stop",
              micUnsupported: "Voice input is not supported in this browser. Please type instead.",
              submit: "Get Guidance",
              analyzing: "Understanding your problem…",
              resultIntro: "Based on what you told us, this looks like a:",
              confidenceHigh: "We are fairly confident about this.",
              confidenceLow: "We are not fully sure — please read the rights below and confirm with a helpline if needed.",
              yourRightsTitle: "What you should know",
              nextStepsTitle: "Suggested next steps",
              matchLoading: "Finding the right legal aid contact for you…",
              matchError: "Could not reach the legal aid directory right now — here are general next steps instead.",
              nextSteps: {
                default: [
                  "Read the rights listed below carefully.",
                  "Keep any related documents, messages, or photos safe.",
                  "If you'd like, file a case below so we can help you track it.",
                ],
              },
              fileCaseBtn: "File This as a Case",
              startOverBtn: "Describe Something Else",
              errorMsg: "Could not understand right now. Please try again.",
              unclassifiedNote: "We couldn't clearly match this to one category — that's okay. A helpline or legal aid centre can guide you better.",
            },

            // --- Upload a Document (OCR + translate + classify) ---
            upload: {
              title: "Upload a Document",
              subtitle: "Take a photo or choose a file. We will read it for you — FIR copy, land deed, legal notice, any legal paper.",
              chooseFileBtn: "Take Photo / Choose File",
              changeFileBtn: "Choose a Different File",
              selectedFile: "Selected file:",
              extractedTitle: "What we read from your document",
              extractedHint: "Please check this carefully — you can fix any mistakes before filing.",
              translateBtn: "Translate to my language",
              translating: "Translating…",
              translateError: "Could not translate right now. Please try again in a moment.",
              translatedTitle: "In your language",
              resultIntro: "Based on your document, this looks like a:",
              typeInsteadBtn: "I Don't Have a Document — Type Instead",
              unsupportedFile: "Please upload an image (photo) or a PDF file.",
              errorMsg: "Could not read this file. Please try a clearer photo, or type your problem instead.",

              // Plain-language summary built from extracted entities
              simpleSummaryTitle: "In Simple Words",
              simpleSummaryIntro: "This document looks like a {{category}} matter.",
              noEntities: "We couldn't find extra details to highlight — please read the full text above.",
              entityGroups: {
                person: "People mentioned",
                org:    "Organisations mentioned",
                place:  "Places mentioned",
                date:   "Dates mentioned",
                money:  "Amounts mentioned",
              },
            },
          },
        }
      },

      hi: {
        translation: {
          // --- existing keys ---
          title: "कानूनी सहायता मंच",
          subtitle: "हर नागरिक को न्याय मिलना चाहिए",
          login: "लॉगिन",
          register: "रजिस्टर",
          email: "ईमेल पता",
          password: "पासवर्ड",
          loginBtn: "लॉगिन करें",
          registerBtn: "रजिस्टर करें",
          footer: "भारत के नागरिकों के लिए — मुफ़्त कानूनी सहायता",
          success: "पंजीकरण हो गया! अब लॉगिन करें।",
          error: "कुछ गलत हुआ, दोबारा प्रयास करें",

          // --- dashboard (hi) — please verify with a native speaker ---
          dashboard: {
            greeting: "नमस्ते",
            offline: "आप ऑफलाइन हैं — अधिकार, हेल्पलाइन और सेव की गई जानकारी अभी भी काम करेगी",
            logout: "बाहर जाएं",
            back: "वापस",
            myCases: "मेरे मामले",
            fileCase: "नया मामला दर्ज करें",
            loadingCases: "आपके मामले लोड हो रहे हैं…",
            noCases: "अभी कोई मामला नहीं है",
            noCasesHint: "शुरू करने के लिए \"दस्तावेज़ अपलोड करें\" दबाएं",
            lawyerNote: "वकील की टिप्पणी",

            uploadDoc: "दस्तावेज़ अपलोड करें",
            checkRights: "मेरे अधिकार जानें",
            trackCase: "मेरा मामला देखें",
            talkSomeone: "किसी से बात करें",
            askAssistant: "अपनी समस्या बताएं",

            infoText: "यह सेवा बिल्कुल मुफ़्त है। आपके दस्तावेज़ सुरक्षित रखे जाएंगे। हम आपकी मदद के लिए यहाँ हैं।",

            uploadHint: "अपने दस्तावेज़ की स्पष्ट फ़ोटो लें",
            uploadHintSub: "FIR कॉपी, जमीन की रजिस्ट्री, कानूनी नोटिस — कोई भी कागज़",
            readingDoc: "दस्तावेज़ पढ़ा जा रहा है…",
            readingDocSub: "इसमें कुछ सेकंड लग सकते हैं। कृपया प्रतीक्षा करें।",

            category: "समस्या किस बारे में है?",
            describe: "अपनी समस्या बताएं",
            describePlaceholder: "जैसे: मेरे पड़ोसी ने मेरी ज़मीन पर कब्ज़ा कर लिया है…",
            describeError: "कृपया जमा करने से पहले अपनी समस्या लिखें।",
            submit: "मेरा मामला जमा करें",
            submitting: "जमा हो रहा है…",
            submitError: "जमा नहीं हो सका। कृपया फिर से कोशिश करें।",

            cat: {
              land:        "ज़मीन / संपत्ति",
              labour:      "काम / मज़दूरी",
              cyber:       "साइबर / ऑनलाइन",
              family:      "परिवार",
              criminal:    "अपराध / FIR",
              womenSafety: "महिला सुरक्षा",
              childSafety: "बाल सुरक्षा",
              other:       "अन्य",
            },

            status: {
              received:   "प्राप्त हुआ",
              inProgress: "जारी है",
              resolved:   "हल हो गया",
            },

            // --- Check My Rights (hi) — please verify with a native speaker ---
            rights: {
              title: "अपने अधिकार जानें",
              subtitle: "यह सामान्य जानकारी है। हर मामला अलग होता है — कृपया अपने मामले के लिए वकील या मुफ़्त कानूनी सहायता केंद्र से पुष्टि करें।",
              land: {
                title: "ज़मीन / संपत्ति",
                points: [
                  "आप अपने तहसील / राजस्व कार्यालय में ज़मीन के रिकॉर्ड देख सकते हैं।",
                  "बिना उचित कानूनी प्रक्रिया के कोई आपकी ज़मीन नहीं ले सकता — बेदखली के लिए कोर्ट का आदेश ज़रूरी है।",
                  "अगर कोई अवैध रूप से आपकी ज़मीन पर कब्ज़ा करता है, तो आप पुलिस शिकायत और सिविल केस दर्ज कर सकते हैं।",
                ],
              },
              labour: {
                title: "काम / मज़दूरी",
                points: [
                  "आपको अपने राज्य द्वारा तय न्यूनतम मज़दूरी पाने का अधिकार है।",
                  "आप अपने काम का लिखित प्रमाण (पर्ची) मांग सकते हैं।",
                  "मनरेगा के तहत, ग्रामीण परिवारों को हर साल 100 दिन के काम की गारंटी है।",
                ],
              },
              cyber: {
                title: "साइबर / ऑनलाइन",
                points: [
                  "ऑनलाइन धोखाधड़ी या परेशानी की शिकायत cybercrime.gov.in पर या 1930 पर कॉल करके करें।",
                  "अगर आप 3 कार्यदिवस के अंदर शिकायत करें, तो बैंक को अनधिकृत लेनदेन वापस करना होगा।",
                  "अपना OTP या बैंक पिन कभी किसी के साथ साझा न करें — भले ही वो बैंक अधिकारी होने का दावा करे।",
                ],
              },
              family: {
                title: "परिवार",
                points: [
                  "महिलाओं को घरेलू हिंसा से सुरक्षा का कानूनी अधिकार है।",
                  "हर बच्चे को 14 साल की उम्र तक मुफ़्त, अनिवार्य शिक्षा का अधिकार है।",
                  "आप पति/पत्नी या माता-पिता से कानूनी रूप से गुज़ारा भत्ता मांग सकते हैं।",
                ],
              },
              criminal: {
                title: "अपराध / FIR",
                points: [
                  "गंभीर अपराध के लिए पुलिस FIR दर्ज करने से मना नहीं कर सकती — यह आपका अधिकार है।",
                  "FIR दर्ज होने के बाद आपको उसकी मुफ़्त कॉपी पाने का अधिकार है।",
                  "आपको वकील पाने का अधिकार है, भले ही आप उसका खर्च न उठा सकें।",
                ],
              },
              womenSafety: {
                title: "महिला सुरक्षा",
                points: [
                  "घरेलू हिंसा अधिनियम, 2005 के तहत मुफ़्त कानूनी सहायता और शिकायत दर्ज करने का अधिकार है।",
                  "शिकायत दर्ज कराते समय आप महिला पुलिस अधिकारी से मिलने का अनुरोध कर सकती हैं।",
                  "कार्यस्थल पर उत्पीड़न की शिकायत आंतरिक शिकायत समिति (POSH अधिनियम) से की जा सकती है।",
                ],
              },
              childSafety: {
                title: "बाल सुरक्षा",
                points: [
                  "हर बच्चे को शोषण, बाल श्रम और तस्करी से सुरक्षा का कानूनी अधिकार है।",
                  "बाल विवाह अवैध है — इसकी शिकायत पुलिस या बाल विवाह निषेध अधिकारी से की जा सकती है।",
                  "POCSO अधिनियम बच्चों को यौन शोषण से बचाता है और तेज़ कानूनी कार्रवाई सुनिश्चित करता है।",
                ],
              },
              other: {
                title: "अन्य / सामान्य अधिकार",
                points: [
                  "अगर आपकी आय राज्य की सीमा से कम है, तो मुफ़्त कानूनी सहायता उपलब्ध है (कानूनी सेवा प्राधिकरण अधिनियम)।",
                  "आप किसी भी सरकारी कार्यालय से जानकारी पाने के लिए RTI (सूचना का अधिकार) आवेदन कर सकते हैं।",
                  "आप मुफ़्त विवाद समाधान के लिए नज़दीकी कानूनी सहायता क्लिनिक या लोक अदालत में जा सकते हैं।",
                ],
              },
            },

            // --- Talk to Someone (hi) — please verify with a native speaker ---
            help: {
              title: "किसी से बात करें",
              subtitle: "ये हेल्पलाइन पूरे भारत में मुफ़्त और उपलब्ध हैं। कॉल करने के लिए नंबर पर टैप करें।",
              callBtn: "अभी कॉल करें",
              lines: {
                nalsa:  { name: "कानूनी सहायता हेल्पलाइन (NALSA)", desc: "मुफ़्त कानूनी मदद और सलाह", number: "15100" },
                women:  { name: "महिला हेल्पलाइन",                  desc: "संकट में महिलाओं के लिए सहायता", number: "181" },
                child:  { name: "चाइल्ड हेल्पलाइन",                  desc: "खतरे में बच्चों के लिए सहायता", number: "1098" },
                cyber:  { name: "साइबर क्राइम हेल्पलाइन",            desc: "ऑनलाइन धोखाधड़ी या परेशानी की शिकायत करें", number: "1930" },
                police: { name: "पुलिस आपातकाल",                     desc: "तुरंत खतरा या आपातकाल", number: "100" },
              },
            },

            // --- Describe My Problem (assistant) (hi) — please verify with a native speaker ---
            assistant: {
              title: "अपनी समस्या बताएं",
              subtitle: "अपनी समस्या को अपने शब्दों में टाइप करें या बोलें। हम आपको समझने में मदद करेंगे — अभी कुछ दर्ज करने की ज़रूरत नहीं है।",
              placeholder: "जैसे: मेरे मालिक ने 2 महीने से मेरी तनख्वाह नहीं दी…",
              micStart: "बोलने के लिए टैप करें",
              micListening: "सुन रहे हैं… रोकने के लिए टैप करें",
              micUnsupported: "इस ब्राउज़र में आवाज़ से इनपुट उपलब्ध नहीं है। कृपया टाइप करें।",
              submit: "सलाह पाएं",
              analyzing: "आपकी समस्या समझी जा रही है…",
              resultIntro: "आपने जो बताया, उसके अनुसार यह मामला है:",
              confidenceHigh: "हमें इसका काफ़ी भरोसा है।",
              confidenceLow: "हमें पूरा भरोसा नहीं है — कृपया नीचे दिए अधिकार पढ़ें और ज़रूरत पड़ने पर हेल्पलाइन से पुष्टि करें।",
              yourRightsTitle: "आपको क्या जानना चाहिए",
              nextStepsTitle: "अगले सुझाए गए कदम",
              matchLoading: "आपके लिए सही कानूनी सहायता संपर्क खोजा जा रहा है…",
              matchError: "अभी कानूनी सहायता डायरेक्ट्री तक नहीं पहुंच सके — इसके बजाय सामान्य अगले कदम यहां हैं।",
              nextSteps: {
                default: [
                  "नीचे दिए गए अधिकार ध्यान से पढ़ें।",
                  "जुड़े हुए दस्तावेज़, संदेश या फ़ोटो सुरक्षित रखें।",
                  "अगर चाहें, तो नीचे मामला दर्ज करें ताकि हम इसे ट्रैक करने में मदद कर सकें।",
                ],
              },
              fileCaseBtn: "इसे मामले के रूप में दर्ज करें",
              startOverBtn: "कुछ और बताएं",
              errorMsg: "अभी समझ नहीं पाए। कृपया फिर से कोशिश करें।",
              unclassifiedNote: "हम इसे किसी एक श्रेणी से पूरी तरह मिला नहीं पाए — कोई बात नहीं। हेल्पलाइन या कानूनी सहायता केंद्र आपकी बेहतर मदद कर सकता है।",
            },

            // --- Upload a Document (hi) — please verify with a native speaker ---
            upload: {
              title: "दस्तावेज़ अपलोड करें",
              subtitle: "फ़ोटो लें या फ़ाइल चुनें। हम इसे आपके लिए पढ़ेंगे — FIR कॉपी, जमीन की रजिस्ट्री, कानूनी नोटिस, कोई भी कागज़।",
              chooseFileBtn: "फ़ोटो लें / फ़ाइल चुनें",
              changeFileBtn: "दूसरी फ़ाइल चुनें",
              selectedFile: "चुनी गई फ़ाइल:",
              extractedTitle: "आपके दस्तावेज़ से जो पढ़ा गया",
              extractedHint: "कृपया ध्यान से जांचें — दर्ज करने से पहले आप कोई भी गलती ठीक कर सकते हैं।",
              translateBtn: "मेरी भाषा में अनुवाद करें",
              translating: "अनुवाद हो रहा है…",
              translateError: "अभी अनुवाद नहीं हो सका। कृपया थोड़ी देर बाद फिर से कोशिश करें।",
              translatedTitle: "आपकी भाषा में",
              resultIntro: "आपके दस्तावेज़ के अनुसार, यह मामला है:",
              typeInsteadBtn: "मेरे पास दस्तावेज़ नहीं है — टाइप करें",
              unsupportedFile: "कृपया एक फ़ोटो (इमेज) या PDF फ़ाइल अपलोड करें।",
              errorMsg: "यह फ़ाइल पढ़ी नहीं जा सकी। कृपया साफ़ फ़ोटो लें, या अपनी समस्या टाइप करें।",

              simpleSummaryTitle: "सरल शब्दों में",
              simpleSummaryIntro: "यह दस्तावेज़ एक {{category}} मामला लगता है।",
              noEntities: "हमें दिखाने के लिए अतिरिक्त जानकारी नहीं मिली — कृपया ऊपर पूरा टेक्स्ट पढ़ें।",
              entityGroups: {
                person: "उल्लेखित लोग",
                org:    "उल्लेखित संस्थाएं",
                place:  "उल्लेखित स्थान",
                date:   "उल्लेखित तारीखें",
                money:  "उल्लेखित राशि",
              },
            },
          },
        }
      },

      bn: {
        translation: {
          // --- existing keys ---
          title: "Legal Aid Platform",
          subtitle: "প্রতিটি নাগরিক ন্যায়বিচার পাওয়ার যোগ্য",
          login: "লগইন",
          register: "নিবন্ধন",
          email: "ইমেইল ঠিকানা",
          password: "পাসওয়ার্ড",
          loginBtn: "লগইন করুন",
          registerBtn: "নিবন্ধন করুন",
          footer: "ভারতের নাগরিকদের জন্য বিনামূল্যে আইনি সহায়তা",
          success: "নিবন্ধিত! এখন লগইন করুন।",
          error: "কিছু ভুল হয়েছে, আবার চেষ্টা করুন",

          // --- dashboard (bn) — please verify with a native speaker ---
          dashboard: {
            greeting: "স্বাগতম",
            offline: "আপনি অফলাইনে আছেন — অধিকার, হেল্পলাইন এবং সংরক্ষিত তথ্য এখনও কাজ করবে",
            logout: "বের হন",
            back: "ফিরে যান",
            myCases: "আমার মামলা",
            fileCase: "নতুন মামলা দাখিল করুন",
            loadingCases: "আপনার মামলা লোড হচ্ছে…",
            noCases: "এখনো কোনো মামলা নেই",
            noCasesHint: "শুরু করতে \"নথি আপলোড করুন\" চাপুন",
            lawyerNote: "আইনজীবীর মন্তব্য",

            uploadDoc: "নথি আপলোড করুন",
            checkRights: "আমার অধিকার জানুন",
            trackCase: "আমার মামলা দেখুন",
            talkSomeone: "কারো সাথে কথা বলুন",
            askAssistant: "আমার সমস্যা বলুন",

            infoText: "এই পরিষেবাটি সম্পূর্ণ বিনামূল্যে। আপনার নথি নিরাপদ থাকবে। আমরা আপনাকে সাহায্য করতে এখানে আছি।",

            uploadHint: "আপনার নথির একটি স্পষ্ট ছবি তুলুন",
            uploadHintSub: "FIR কপি, জমির দলিল, আইনি নোটিশ — যেকোনো কাগজ",
            readingDoc: "আপনার নথি পড়া হচ্ছে…",
            readingDocSub: "এটি কয়েক সেকেন্ড সময় নিতে পারে। অপেক্ষা করুন।",

            category: "সমস্যাটি কোন বিষয়ে?",
            describe: "আপনার সমস্যা বর্ণনা করুন",
            describePlaceholder: "যেমন: আমার প্রতিবেশী আমার জমি দখল করেছে…",
            describeError: "দাখিল করার আগে অনুগ্রহ করে সমস্যাটি লিখুন।",
            submit: "আমার মামলা জমা দিন",
            submitting: "জমা দেওয়া হচ্ছে…",
            submitError: "জমা দেওয়া সম্ভব হয়নি। আবার চেষ্টা করুন।",

            cat: {
              land:        "জমি / সম্পত্তি",
              labour:      "কাজ / শ্রম",
              cyber:       "সাইবার / অনলাইন",
              family:      "পরিবার",
              criminal:    "অপরাধ / FIR",
              womenSafety: "নারী সুরক্ষা",
              childSafety: "শিশু সুরক্ষা",
              other:       "অন্যান্য",
            },

            status: {
              received:   "পাওয়া গেছে",
              inProgress: "চলছে",
              resolved:   "সমাধান হয়েছে",
            },

            // --- Check My Rights (bn) — please verify with a native speaker ---
            rights: {
              title: "আপনার অধিকার জানুন",
              subtitle: "এটি সাধারণ তথ্য। প্রতিটি মামলা আলাদা — আপনার নির্দিষ্ট পরিস্থিতির জন্য একজন আইনজীবী বা বিনামূল্যে আইনি সহায়তা কেন্দ্রের সাথে যাচাই করুন।",
              land: {
                title: "জমি / সম্পত্তি",
                points: [
                  "আপনি আপনার স্থানীয় তহশিল / রাজস্ব অফিসে জমির রেকর্ড দেখতে পারেন।",
                  "সঠিক আইনি প্রক্রিয়া ছাড়া কেউ আপনার জমি নিতে পারবে না — উচ্ছেদের জন্য আদালতের আদেশ প্রয়োজন।",
                  "কেউ অবৈধভাবে আপনার জমি দখল করলে, আপনি পুলিশে অভিযোগ ও সিভিল মামলা করতে পারেন।",
                ],
              },
              labour: {
                title: "কাজ / শ্রম",
                points: [
                  "আপনার রাজ্যের নির্ধারিত ন্যূনতম মজুরি পাওয়ার অধিকার আপনার আছে।",
                  "আপনি আপনার কাজের লিখিত প্রমাণ (পে-স্লিপ) চাইতে পারেন।",
                  "মনরেগার অধীনে, গ্রামীণ পরিবারগুলোর বছরে ১০০ দিনের নিশ্চিত কাজের অধিকার আছে।",
                ],
              },
              cyber: {
                title: "সাইবার / অনলাইন",
                points: [
                  "অনলাইন প্রতারণা বা হয়রানি cybercrime.gov.in-এ অথবা 1930 নম্বরে কল করে জানান।",
                  "৩ কার্যদিবসের মধ্যে অভিযোগ করলে ব্যাংককে অননুমোদিত লেনদেন ফেরত দিতে হবে।",
                  "আপনার OTP বা ব্যাংক পিন কারো সাথে শেয়ার করবেন না — এমনকি ব্যাংক কর্মকর্তা দাবি করলেও নয়।",
                ],
              },
              family: {
                title: "পরিবার",
                points: [
                  "নারীদের গার্হস্থ্য সহিংসতা থেকে সুরক্ষার আইনি অধিকার রয়েছে।",
                  "প্রতিটি শিশুর ১৪ বছর বয়স পর্যন্ত বিনামূল্যে, বাধ্যতামূলক শিক্ষার অধিকার রয়েছে।",
                  "আপনি আইনগতভাবে স্বামী/স্ত্রী বা পিতামাতার কাছ থেকে ভরণপোষণ দাবি করতে পারেন।",
                ],
              },
              criminal: {
                title: "অপরাধ / FIR",
                points: [
                  "গুরুতর অপরাধের ক্ষেত্রে পুলিশ FIR নথিভুক্ত করতে অস্বীকার করতে পারে না — এটি আপনার অধিকার।",
                  "FIR নথিভুক্ত হওয়ার পর আপনি এর একটি বিনামূল্যে কপি পাওয়ার অধিকারী।",
                  "আপনার আইনজীবী পাওয়ার অধিকার আছে, এমনকি খরচ বহন করতে না পারলেও।",
                ],
              },
              womenSafety: {
                title: "নারী সুরক্ষা",
                points: [
                  "গার্হস্থ্য সহিংসতা আইন, ২০০৫-এর অধীনে বিনামূল্যে আইনি সহায়তা ও অভিযোগ দাখিলের অধিকার আছে।",
                  "অভিযোগ দাখিলের সময় আপনি একজন নারী পুলিশ কর্মকর্তার অনুরোধ করতে পারেন।",
                  "কর্মক্ষেত্রে হয়রানির অভিযোগ অভ্যন্তরীণ অভিযোগ কমিটিতে (POSH আইন) জানানো যায়।",
                ],
              },
              childSafety: {
                title: "শিশু সুরক্ষা",
                points: [
                  "প্রতিটি শিশুর নির্যাতন, শিশুশ্রম ও পাচার থেকে সুরক্ষার আইনি অধিকার রয়েছে।",
                  "শিশু বিবাহ অবৈধ — এটি পুলিশ বা শিশু বিবাহ প্রতিরোধ অফিসারকে জানানো যায়।",
                  "POCSO আইন শিশুদের যৌন নির্যাতন থেকে রক্ষা করে এবং দ্রুত আইনি ব্যবস্থা নিশ্চিত করে।",
                ],
              },
              other: {
                title: "অন্যান্য / সাধারণ অধিকার",
                points: [
                  "আপনার আয় রাজ্যের সীমার নিচে হলে বিনামূল্যে আইনি সহায়তা পাওয়া যায় (আইনি সেবা কর্তৃপক্ষ আইন)।",
                  "যেকোনো সরকারি অফিস থেকে তথ্য পেতে আপনি RTI (তথ্যের অধিকার) আবেদন করতে পারেন।",
                  "বিনামূল্যে বিরোধ নিষ্পত্তির জন্য আপনি নিকটতম আইনি সহায়তা ক্লিনিক বা লোক আদালতে যেতে পারেন।",
                ],
              },
            },

            // --- Talk to Someone (bn) — please verify with a native speaker ---
            help: {
              title: "কারো সাথে কথা বলুন",
              subtitle: "এই হেল্পলাইনগুলো সারা ভারতে বিনামূল্যে ও উপলব্ধ। কল করতে নম্বরে চাপুন।",
              callBtn: "এখনই কল করুন",
              lines: {
                nalsa:  { name: "আইনি সহায়তা হেল্পলাইন (NALSA)", desc: "বিনামূল্যে আইনি সাহায্য ও পরামর্শ", number: "15100" },
                women:  { name: "নারী হেল্পলাইন",                  desc: "বিপদে নারীদের জন্য সহায়তা", number: "181" },
                child:  { name: "চাইল্ড হেল্পলাইন",                  desc: "বিপদে থাকা শিশুদের জন্য সহায়তা", number: "1098" },
                cyber:  { name: "সাইবার ক্রাইম হেল্পলাইন",           desc: "অনলাইন প্রতারণা বা হয়রানি জানান", number: "1930" },
                police: { name: "পুলিশ জরুরি",                       desc: "তাৎক্ষণিক বিপদ বা জরুরি অবস্থা", number: "100" },
              },
            },

            // --- Describe My Problem (assistant) (bn) — please verify with a native speaker ---
            assistant: {
              title: "আমার সমস্যা বলুন",
              subtitle: "আপনার সমস্যা নিজের ভাষায় লিখুন বা বলুন। আমরা আপনাকে বুঝতে সাহায্য করব — এখনই কিছু দাখিল করার দরকার নেই।",
              placeholder: "যেমন: আমার মালিক ২ মাস ধরে বেতন দেননি…",
              micStart: "কথা বলতে চাপুন",
              micListening: "শোনা হচ্ছে… থামাতে চাপুন",
              micUnsupported: "এই ব্রাউজারে ভয়েস ইনপুট সমর্থিত নয়। অনুগ্রহ করে টাইপ করুন।",
              submit: "পরামর্শ নিন",
              analyzing: "আপনার সমস্যা বোঝা হচ্ছে…",
              resultIntro: "আপনি যা বলেছেন তার ভিত্তিতে, এটি একটি:",
              confidenceHigh: "আমরা এই বিষয়ে বেশ নিশ্চিত।",
              confidenceLow: "আমরা পুরোপুরি নিশ্চিত নই — নিচের অধিকারগুলো পড়ুন এবং প্রয়োজনে হেল্পলাইনে যাচাই করুন।",
              yourRightsTitle: "আপনার যা জানা উচিত",
              nextStepsTitle: "পরবর্তী পরামর্শকৃত পদক্ষেপ",
              matchLoading: "আপনার জন্য সঠিক আইনি সহায়তা যোগাযোগ খোঁজা হচ্ছে…",
              matchError: "এই মুহূর্তে আইনি সহায়তা ডিরেক্টরিতে পৌঁছানো যায়নি — পরিবর্তে এখানে সাধারণ পরবর্তী পদক্ষেপ দেওয়া হলো।",
              nextSteps: {
                default: [
                  "নিচের অধিকারগুলো মনোযোগ দিয়ে পড়ুন।",
                  "সম্পর্কিত নথি, বার্তা বা ছবি সংরক্ষণ করুন।",
                  "চাইলে নিচে একটি মামলা দাখিল করুন যাতে আমরা এটি ট্র্যাক করতে সাহায্য করতে পারি।",
                ],
              },
              fileCaseBtn: "এটি মামলা হিসেবে দাখিল করুন",
              startOverBtn: "অন্য কিছু বলুন",
              errorMsg: "এখন বুঝতে পারিনি। আবার চেষ্টা করুন।",
              unclassifiedNote: "আমরা এটি সঠিকভাবে কোনো বিভাগে মেলাতে পারিনি — কোনো সমস্যা নেই। একটি হেল্পলাইন বা আইনি সহায়তা কেন্দ্র আপনাকে আরও ভালো সাহায্য করতে পারে।",
            },

            // --- Upload a Document (bn) — please verify with a native speaker ---
            upload: {
              title: "নথি আপলোড করুন",
              subtitle: "একটি ছবি তুলুন বা ফাইল বেছে নিন। আমরা এটি আপনার জন্য পড়ব — FIR কপি, জমির দলিল, আইনি নোটিশ, যেকোনো কাগজ।",
              chooseFileBtn: "ছবি তুলুন / ফাইল বেছে নিন",
              changeFileBtn: "অন্য ফাইল বেছে নিন",
              selectedFile: "নির্বাচিত ফাইল:",
              extractedTitle: "আপনার নথি থেকে যা পড়া হয়েছে",
              extractedHint: "অনুগ্রহ করে মনোযোগ দিয়ে যাচাই করুন — দাখিল করার আগে যেকোনো ভুল ঠিক করতে পারেন।",
              translateBtn: "আমার ভাষায় অনুবাদ করুন",
              translating: "অনুবাদ হচ্ছে…",
              translateError: "এখন অনুবাদ করা যায়নি। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
              translatedTitle: "আপনার ভাষায়",
              resultIntro: "আপনার নথি অনুযায়ী, এটি একটি:",
              typeInsteadBtn: "আমার কাছে নথি নেই — টাইপ করুন",
              unsupportedFile: "অনুগ্রহ করে একটি ছবি বা PDF ফাইল আপলোড করুন।",
              errorMsg: "এই ফাইলটি পড়া যায়নি। অনুগ্রহ করে স্পষ্ট ছবি তুলুন, বা আপনার সমস্যা টাইপ করুন।",

              simpleSummaryTitle: "সহজ ভাষায়",
              simpleSummaryIntro: "এই নথিটি একটি {{category}} বিষয় বলে মনে হচ্ছে।",
              noEntities: "আমরা তুলে ধরার মতো অতিরিক্ত তথ্য খুঁজে পাইনি — অনুগ্রহ করে উপরের সম্পূর্ণ লেখাটি পড়ুন।",
              entityGroups: {
                person: "উল্লিখিত ব্যক্তি",
                org:    "উল্লিখিত প্রতিষ্ঠান",
                place:  "উল্লিখিত স্থান",
                date:   "উল্লিখিত তারিখ",
                money:  "উল্লিখিত পরিমাণ",
              },
            },
          },
        }
      }
    }
  })

export default i18n