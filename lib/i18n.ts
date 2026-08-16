export const LOCALES = ["en", "th"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
/** Mirrors the account's language so the server can render the right text. */
export const LANG_COOKIE = "delcal_lang";

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  th: "ไทย",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Picks the closest supported locale for a browser language list. */
export function matchLocale(languages: readonly string[]): Locale {
  for (const lang of languages) {
    const base = lang.toLowerCase().split("-")[0];
    if (isLocale(base)) return base;
  }
  return DEFAULT_LOCALE;
}

const en = {
  // ── shared ──────────────────────────────────────────────
  "app.name": "Delcal",
  "common.cancel": "Cancel",
  "common.save": "Save",
  "common.saving": "Saving…",
  "common.saved": "Saved",
  "common.tryAgain": "Try again",
  "common.error": "Something went wrong.",
  "common.offline": "Can't reach the server. Check your connection.",

  // ── navigation ──────────────────────────────────────────
  "nav.label": "Main",
  "nav.today": "Today",
  "nav.coach": "Coach",
  "nav.ranking": "Ranking",
  "nav.profile": "Profile",

  // ── levels & ranking ────────────────────────────────────
  "level.short": "Lv {level}",
  "level.label": "Level {level}",
  "level.toNext": "{remaining} XP to level {next}",
  "level.maxedHint": "Keep going — every mission counts.",
  "tier.beginner": "Beginner",
  "tier.steady": "Steady",
  "tier.committed": "Committed",
  "tier.relentless": "Relentless",
  "tier.elite": "Elite",
  "tier.legend": "Legend",
  "rank.title": "Ranking",
  "rank.subtitle": "{count} people building habits",
  "rank.yourRank": "Your rank",
  "rank.hash": "#{rank}",
  "rank.you": "You",
  "rank.empty": "No one has earned XP yet. Be the first.",
  "rank.outsideTop": "You're outside the top {limit} — keep going.",
  "rank.headerRank": "Rank",
  "rank.headerPlayer": "Player",
  "rank.headerXp": "XP",
  "rank.loadFailed": "Couldn't load the ranking.",
  "rank.streakDays": "{days}d streak",

  // ── theme ───────────────────────────────────────────────
  "theme.switchTo": "Switch to {theme} theme",
  "theme.dark": "Dark",
  "theme.light": "Light",
  "theme.device": "Device",
  "theme.heading": "Appearance",
  "theme.hint": "Device follows your phone's light/dark setting automatically.",

  // ── auth ────────────────────────────────────────────────
  "auth.register.title": "Start your\nfirst day.",
  "auth.login.title": "Welcome\nback.",
  "auth.register.blurb":
    "Daily missions built around your goals, and a coach who knows them.",
  "auth.login.blurb": "Your missions are waiting.",
  "auth.name": "Your name",
  "auth.namePlaceholder": "Your first name",
  "auth.email": "Email",
  "auth.password": "Password",
  "auth.passwordNew": "At least 8 characters",
  "auth.passwordCurrent": "Your password",
  "auth.passwordHint": "At least 8 characters.",
  "auth.confirmPassword": "Confirm password",
  "auth.confirmPasswordPlaceholder": "Type it again",
  "auth.passwordMismatch": "Those passwords don't match.",
  "auth.createAccount": "Create account",
  "auth.creatingAccount": "Creating account…",
  "auth.signIn": "Sign in",
  "auth.signingIn": "Signing in…",
  "auth.haveAccount": "Already have an account? ",
  "auth.newHere": "New here? ",
  "auth.createOne": "Create one",

  // ── today ───────────────────────────────────────────────
  "today.greeting.night": "Still up",
  "today.greeting.morning": "Morning",
  "today.greeting.afternoon": "Afternoon",
  "today.greeting.evening": "Evening",
  "today.streak": "Streak",
  "today.xp": "XP",
  "today.today": "Today",
  "today.days": "days",
  "today.day": "day",
  "today.progressLabel": "{done} of {total} missions complete",
  "today.allDone": "Day complete. Streak is safe.",
  "today.regenerate": "Give me different missions",
  "today.regenerating": "Rebuilding today…",
  "today.talkToCoach": "Talk to your coach",
  "today.building": "Building today's missions…",
  "today.loadFailed": "Couldn't load your missions.",
  "today.saveFailed": "Couldn't save that.",
  "today.regenerateFailed": "Couldn't rebuild today.",
  "today.xpBadge": "+{xp} XP",

  // ── mission categories ──────────────────────────────────
  "category.body": "Body",
  "category.mind": "Mind",
  "category.work": "Work",
  "category.discipline": "Discipline",
  "category.connection": "Connection",

  // ── body / measurements ─────────────────────────────────
  "body.heading": "Your body",
  "body.editHeading": "Your measurements",
  "body.edit": "Edit height and weight",
  "body.height": "Height",
  "body.weight": "Weight",
  "body.bmi": "BMI",
  "body.cm": "cm",
  "body.kg": "kg",
  "body.hint":
    "Add your height and weight — your coach uses them to scale physical missions.",
  "body.saveFailed": "Couldn't save.",
  "bmi.under": "Underweight",
  "bmi.ok": "Healthy",
  "bmi.over": "Overweight",
  "bmi.high": "Obese",

  // ── coach ───────────────────────────────────────────────
  "coach.title": "Coach",
  "coach.emptyTitle": "I know your goals and today's missions.",
  "coach.emptyBlurb": "Ask me anything, or start with one of these.",
  "coach.starter1": "I don't feel like doing today's missions.",
  "coach.starter2": "Help me plan my evening.",
  "coach.starter3": "How am I doing this week?",
  "coach.inputLabel": "Message your coach",
  "coach.inputPlaceholder": "Tell your coach what's going on…",
  "coach.send": "Send message",
  "coach.typing": "Coach is typing",
  "coach.failed": "Your coach isn't answering right now.",

  // ── profile ─────────────────────────────────────────────
  "profile.welcomeTitle": "Welcome to Delcal.",
  "profile.welcomeBody":
    "Add a few goals below — your missions and your coach are built from them. You can change these any time.",
  "profile.streak": "Streak",
  "profile.best": "Best",
  "profile.missions": "Missions",
  "profile.xp": "XP",
  "profile.goalsHeading": "Your goals",
  "profile.goalsHint": "One per line. These drive every mission you get.",
  "profile.goalsLabel": "Goals, one per line",
  "profile.goalsPlaceholder":
    "Get to 70 kg\nShip my side project\nRead 24 books this year",
  "profile.focusLabel": "Right now, what matters most?",
  "profile.focusPlaceholder": "Exams in three weeks, so mornings are tight.",
  "profile.missionNotesLabel": "What kind of missions do you want?",
  "profile.missionNotesHint":
    "Say what to include or avoid — time of day, effort, equipment, anything.",
  "profile.missionNotesPlaceholder":
    "Keep workouts indoors, no gym.\nNothing longer than 30 minutes on weekdays.\nI like reading missions.",
  "profile.saveGoals": "Save goals",
  "profile.difficulty": "Difficulty",
  "profile.easy": "Easy",
  "profile.easyHint": "Gentle. Build the habit first.",
  "profile.medium": "Medium",
  "profile.mediumHint": "Real effort, still sustainable.",
  "profile.hard": "Hard",
  "profile.hardHint": "Push me. No excuses.",
  "profile.perDay": "Missions per day:",
  "profile.perDayHint": "Takes effect on your next set of missions.",
  "apikey.heading": "Gemini API key",
  "apikey.blurb":
    "Missions and your coach run on your own Google AI Studio key, so usage is billed to you.",
  "apikey.serverManaged": "This account uses the app's built-in key. Nothing to do.",
  "apikey.label": "Your API key",
  "apikey.placeholder": "Paste your key",
  "apikey.save": "Save key",
  "apikey.saving": "Checking with Google…",
  "apikey.saved": "Key saved",
  "apikey.stored": "Saved key",
  "apikey.replace": "Replace",
  "apikey.remove": "Remove",
  "apikey.removing": "Removing…",
  "apikey.missing": "No key yet — add one to start getting missions.",
  "apikey.getOne": "Get a free key from Google AI Studio",
  "apikey.storedNote": "Stored encrypted. It is never shown again or sent to your browser.",

  "profile.language": "Language",
  "profile.languageHint":
    "Changes the app, your missions and your coach. Saved to your account.",
  "profile.signOut": "Sign out",
  "profile.loadFailed": "Couldn't load your profile.",

  // ── server-side error codes ─────────────────────────────
  "error.name_required": "Please enter your name.",
  "error.email_invalid": "That email address doesn't look right.",
  "error.password_short": "Password must be at least 8 characters.",
  "error.password_mismatch": "Those passwords don't match.",
  "error.email_taken": "An account with that email already exists.",
  "error.credentials_required": "Enter your email and password.",
  "error.credentials_invalid": "Wrong email or password.",
  "error.mission_missing": "That mission no longer exists.",
  "error.day_started":
    "You've already completed a mission today — finish the day first.",
  "error.message_empty": "Say something first.",
  "error.message_long": "That message is too long.",
  "error.rate_limited": "That's a lot at once — give it a minute and try again.",
  "error.no_api_key": "Add your Gemini API key in Profile first.",
  "error.bad_api_key": "Google rejected your API key. Check it in Profile.",
  "error.key_empty": "Enter your API key.",
  "error.key_malformed": "That doesn't look like an API key.",
  "error.key_rejected": "Google rejected that key. Check you copied all of it.",
  "error.unauthorized": "You're not signed in.",
  "error.server": "Something went wrong on our side.",
} as const;

export type TranslationKey = keyof typeof en;

const th: Record<TranslationKey, string> = {
  "app.name": "Delcal",
  "common.cancel": "ยกเลิก",
  "common.save": "บันทึก",
  "common.saving": "กำลังบันทึก…",
  "common.saved": "บันทึกแล้ว",
  "common.tryAgain": "ลองอีกครั้ง",
  "common.error": "เกิดข้อผิดพลาด",
  "common.offline": "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจสอบอินเทอร์เน็ตของคุณ",

  "nav.label": "เมนูหลัก",
  "nav.today": "วันนี้",
  "nav.coach": "โค้ช",
  "nav.ranking": "อันดับ",
  "nav.profile": "โปรไฟล์",

  "level.short": "Lv {level}",
  "level.label": "เลเวล {level}",
  "level.toNext": "อีก {remaining} XP ถึงเลเวล {next}",
  "level.maxedHint": "ไปต่อเรื่อยๆ ทุกภารกิจมีความหมาย",
  "tier.beginner": "มือใหม่",
  "tier.steady": "มีวินัย",
  "tier.committed": "เอาจริง",
  "tier.relentless": "ไม่ยอมแพ้",
  "tier.elite": "ระดับสูง",
  "tier.legend": "ตำนาน",
  "rank.title": "อันดับ",
  "rank.subtitle": "มีคนกำลังสร้างนิสัยอยู่ {count} คน",
  "rank.yourRank": "อันดับของคุณ",
  "rank.hash": "อันดับ {rank}",
  "rank.you": "คุณ",
  "rank.empty": "ยังไม่มีใครได้ XP เลย มาเป็นคนแรกกัน",
  "rank.outsideTop": "คุณยังไม่ติด {limit} อันดับแรก สู้ต่อไป",
  "rank.headerRank": "อันดับ",
  "rank.headerPlayer": "ผู้เล่น",
  "rank.headerXp": "XP",
  "rank.loadFailed": "โหลดอันดับไม่สำเร็จ",
  "rank.streakDays": "สตรีค {days} วัน",

  "theme.switchTo": "เปลี่ยนเป็นธีม{theme}",
  "theme.dark": "มืด",
  "theme.light": "สว่าง",
  "theme.device": "อุปกรณ์",
  "theme.heading": "ธีม",
  "theme.hint": "โหมด “อุปกรณ์” จะปรับตามการตั้งค่าสว่าง/มืดของเครื่องโดยอัตโนมัติ",

  "auth.register.title": "เริ่มวันแรก\nของคุณ",
  "auth.login.title": "ยินดีต้อนรับ\nกลับมา",
  "auth.register.blurb":
    "ภารกิจประจำวันที่สร้างจากเป้าหมายของคุณ พร้อมโค้ชที่รู้จักเป้าหมายนั้นดี",
  "auth.login.blurb": "ภารกิจของคุณรออยู่",
  "auth.name": "ชื่อของคุณ",
  "auth.namePlaceholder": "ชื่อจริงของคุณ",
  "auth.email": "อีเมล",
  "auth.password": "รหัสผ่าน",
  "auth.passwordNew": "อย่างน้อย 8 ตัวอักษร",
  "auth.passwordCurrent": "รหัสผ่านของคุณ",
  "auth.passwordHint": "อย่างน้อย 8 ตัวอักษร",
  "auth.confirmPassword": "ยืนยันรหัสผ่าน",
  "auth.confirmPasswordPlaceholder": "พิมพ์รหัสผ่านอีกครั้ง",
  "auth.passwordMismatch": "รหัสผ่านสองช่องไม่ตรงกัน",
  "auth.createAccount": "สร้างบัญชี",
  "auth.creatingAccount": "กำลังสร้างบัญชี…",
  "auth.signIn": "เข้าสู่ระบบ",
  "auth.signingIn": "กำลังเข้าสู่ระบบ…",
  "auth.haveAccount": "มีบัญชีอยู่แล้ว? ",
  "auth.newHere": "เพิ่งเคยใช้? ",
  "auth.createOne": "สร้างบัญชีใหม่",

  "today.greeting.night": "ยังไม่นอนอีก",
  "today.greeting.morning": "อรุณสวัสดิ์",
  "today.greeting.afternoon": "สวัสดีตอนบ่าย",
  "today.greeting.evening": "สวัสดีตอนเย็น",
  "today.streak": "สตรีค",
  "today.xp": "XP",
  "today.today": "วันนี้",
  "today.days": "วัน",
  "today.day": "วัน",
  "today.progressLabel": "ทำแล้ว {done} จาก {total} ภารกิจ",
  "today.allDone": "ครบทุกภารกิจแล้ว สตรีคปลอดภัย",
  "today.regenerate": "ขอภารกิจชุดใหม่",
  "today.regenerating": "กำลังสร้างภารกิจใหม่…",
  "today.talkToCoach": "คุยกับโค้ช",
  "today.building": "กำลังสร้างภารกิจของวันนี้…",
  "today.loadFailed": "โหลดภารกิจไม่สำเร็จ",
  "today.saveFailed": "บันทึกไม่สำเร็จ",
  "today.regenerateFailed": "สร้างภารกิจใหม่ไม่สำเร็จ",
  "today.xpBadge": "+{xp} XP",

  "category.body": "ร่างกาย",
  "category.mind": "จิตใจ",
  "category.work": "งาน",
  "category.discipline": "วินัย",
  "category.connection": "ความสัมพันธ์",

  "body.heading": "ร่างกายของคุณ",
  "body.editHeading": "ข้อมูลร่างกาย",
  "body.edit": "แก้ไขส่วนสูงและน้ำหนัก",
  "body.height": "ส่วนสูง",
  "body.weight": "น้ำหนัก",
  "body.bmi": "BMI",
  "body.cm": "ซม.",
  "body.kg": "กก.",
  "body.hint":
    "เพิ่มส่วนสูงและน้ำหนัก เพื่อให้โค้ชปรับภารกิจด้านร่างกายให้เหมาะกับคุณ",
  "body.saveFailed": "บันทึกไม่สำเร็จ",
  "bmi.under": "น้ำหนักน้อย",
  "bmi.ok": "สมส่วน",
  "bmi.over": "น้ำหนักเกิน",
  "bmi.high": "อ้วน",

  "coach.title": "โค้ช",
  "coach.emptyTitle": "โค้ชรู้เป้าหมายและภารกิจวันนี้ของคุณแล้ว",
  "coach.emptyBlurb": "ถามอะไรก็ได้ หรือเริ่มจากหัวข้อเหล่านี้",
  "coach.starter1": "วันนี้ไม่อยากทำภารกิจเลย",
  "coach.starter2": "ช่วยวางแผนตอนเย็นให้หน่อย",
  "coach.starter3": "สัปดาห์นี้เป็นยังไงบ้าง",
  "coach.inputLabel": "ส่งข้อความหาโค้ช",
  "coach.inputPlaceholder": "เล่าให้โค้ชฟังว่าเป็นยังไงบ้าง…",
  "coach.send": "ส่งข้อความ",
  "coach.typing": "โค้ชกำลังพิมพ์",
  "coach.failed": "ตอนนี้โค้ชไม่ตอบ ลองใหม่อีกครั้ง",

  "profile.welcomeTitle": "ยินดีต้อนรับสู่ Delcal",
  "profile.welcomeBody":
    "เพิ่มเป้าหมายด้านล่าง ภารกิจและโค้ชจะสร้างขึ้นจากเป้าหมายเหล่านี้ และแก้ไขได้ตลอดเวลา",
  "profile.streak": "สตรีค",
  "profile.best": "ดีที่สุด",
  "profile.missions": "ภารกิจ",
  "profile.xp": "XP",
  "profile.goalsHeading": "เป้าหมายของคุณ",
  "profile.goalsHint": "บรรทัดละหนึ่งข้อ ทุกภารกิจจะสร้างจากเป้าหมายเหล่านี้",
  "profile.goalsLabel": "เป้าหมาย บรรทัดละหนึ่งข้อ",
  "profile.goalsPlaceholder":
    "ลดน้ำหนักให้เหลือ 70 กก.\nทำโปรเจกต์ส่วนตัวให้เสร็จ\nอ่านหนังสือ 24 เล่มในปีนี้",
  "profile.focusLabel": "ตอนนี้อะไรสำคัญที่สุด?",
  "profile.focusPlaceholder": "อีกสามสัปดาห์จะสอบ ตอนเช้าเลยไม่ค่อยมีเวลา",
  "profile.missionNotesLabel": "อยากได้ภารกิจแบบไหน?",
  "profile.missionNotesHint":
    "บอกได้เลยว่าอยากได้หรือไม่อยากได้แบบไหน ช่วงเวลา ความหนัก อุปกรณ์ อะไรก็ได้",
  "profile.missionNotesPlaceholder":
    "ออกกำลังกายในบ้าน ไม่เข้ายิม\nวันธรรมดาขออันที่ไม่เกิน 30 นาที\nชอบภารกิจอ่านหนังสือ",
  "profile.saveGoals": "บันทึกเป้าหมาย",
  "profile.difficulty": "ระดับความยาก",
  "profile.easy": "ง่าย",
  "profile.easyHint": "ค่อยเป็นค่อยไป สร้างนิสัยก่อน",
  "profile.medium": "ปานกลาง",
  "profile.mediumHint": "ต้องใช้ความพยายาม แต่ยังทำต่อเนื่องได้",
  "profile.hard": "ยาก",
  "profile.hardHint": "จัดเต็ม ไม่มีข้ออ้าง",
  "profile.perDay": "ภารกิจต่อวัน:",
  "profile.perDayHint": "จะมีผลกับภารกิจชุดถัดไป",
  "apikey.heading": "Gemini API key",
  "apikey.blurb":
    "ภารกิจและโค้ชทำงานด้วยคีย์ Google AI Studio ของคุณเอง ค่าใช้จ่ายจึงคิดกับบัญชีคุณ",
  "apikey.serverManaged": "บัญชีนี้ใช้คีย์ของแอปอยู่แล้ว ไม่ต้องทำอะไร",
  "apikey.label": "API key ของคุณ",
  "apikey.placeholder": "วางคีย์ตรงนี้",
  "apikey.save": "บันทึกคีย์",
  "apikey.saving": "กำลังตรวจสอบกับ Google…",
  "apikey.saved": "บันทึกคีย์แล้ว",
  "apikey.stored": "คีย์ที่บันทึกไว้",
  "apikey.replace": "เปลี่ยนคีย์",
  "apikey.remove": "ลบคีย์",
  "apikey.removing": "กำลังลบ…",
  "apikey.missing": "ยังไม่มีคีย์ — ใส่ก่อนถึงจะได้รับภารกิจ",
  "apikey.getOne": "ขอคีย์ฟรีได้ที่ Google AI Studio",
  "apikey.storedNote": "เก็บแบบเข้ารหัส จะไม่ถูกแสดงอีกและไม่ถูกส่งกลับมาที่เบราว์เซอร์",

  "profile.language": "ภาษา",
  "profile.languageHint":
    "เปลี่ยนทั้งแอป ภารกิจ และโค้ช การตั้งค่านี้จะบันทึกไว้กับบัญชีของคุณ",
  "profile.signOut": "ออกจากระบบ",
  "profile.loadFailed": "โหลดโปรไฟล์ไม่สำเร็จ",

  "error.name_required": "กรุณากรอกชื่อของคุณ",
  "error.email_invalid": "รูปแบบอีเมลไม่ถูกต้อง",
  "error.password_short": "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร",
  "error.password_mismatch": "รหัสผ่านสองช่องไม่ตรงกัน",
  "error.email_taken": "อีเมลนี้ถูกใช้งานแล้ว",
  "error.credentials_required": "กรุณากรอกอีเมลและรหัสผ่าน",
  "error.credentials_invalid": "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
  "error.mission_missing": "ไม่พบภารกิจนี้แล้ว",
  "error.day_started": "วันนี้คุณทำภารกิจไปแล้ว ทำให้ครบก่อนนะ",
  "error.message_empty": "พิมพ์ข้อความก่อน",
  "error.message_long": "ข้อความยาวเกินไป",
  "error.rate_limited": "ทำถี่เกินไป รอสักครู่แล้วลองใหม่",
  "error.no_api_key": "ใส่ Gemini API key ในหน้าโปรไฟล์ก่อนนะ",
  "error.bad_api_key": "Google ไม่รับคีย์นี้ ลองตรวจในหน้าโปรไฟล์",
  "error.key_empty": "กรุณาใส่ API key",
  "error.key_malformed": "รูปแบบไม่เหมือน API key",
  "error.key_rejected": "Google ไม่รับคีย์นี้ ลองเช็คว่าคัดลอกมาครบไหม",
  "error.unauthorized": "คุณยังไม่ได้เข้าสู่ระบบ",
  "error.server": "เกิดข้อผิดพลาดจากระบบ",
};

export const DICTIONARIES: Record<Locale, Record<TranslationKey, string>> = { en, th };

export type Vars = Record<string, string | number>;

export function translate(locale: Locale, key: TranslationKey, vars?: Vars): string {
  const template = DICTIONARIES[locale][key] ?? DICTIONARIES.en[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

/** Resolves an API error payload to a message in the user's language. */
export function translateError(
  locale: Locale,
  payload: { error?: string; code?: string } | null | undefined,
  fallback: TranslationKey,
): string {
  const key = payload?.code ? (`error.${payload.code}` as TranslationKey) : null;
  if (key && key in DICTIONARIES[locale]) return translate(locale, key);
  return payload?.error || translate(locale, fallback);
}
