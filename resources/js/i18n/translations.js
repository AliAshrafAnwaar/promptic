export const SUPPORTED_LOCALES = ['en', 'ar'];

export const translations = {
    en: {
        'app.name': 'Promptic',
        'app.tagline': 'AI Prompt Enhancement',
        'theme.light': 'Light',
        'theme.dark': 'Dark',
        'lang.english': 'English',
        'lang.arabic': 'Arabic',
        'welcome.title.line1': 'Turn Your',
        'welcome.title.highlight': 'Rough Ideas',
        'welcome.title.line2': 'Into Build-Ready Prompts',
        'welcome.subtitle': 'Describe your website idea in a few words, and let AI transform it into a detailed, actionable prompt ready to use with any coding assistant.',
        'welcome.ideaLabel': 'Your Website Idea',
        'welcome.modelPlaceholder': 'Select AI Model',
        'welcome.improve': 'Improve My Prompt',
        'welcome.improving': 'Improving your prompt...',
        'welcome.outputLabel': 'Your Improved Prompt',
        'welcome.copy': 'Copy',
        'welcome.copied': 'Copied!',
        'features.smart': 'Smart Analysis',
        'features.smart.desc': 'AI understands your intent and expands on key details',
        'features.actionable': 'Actionable Output',
        'features.actionable.desc': 'Get prompts ready to paste into any AI coding assistant',
        'features.models': 'Multiple Models',
        'features.models.desc': 'Choose from leading AI providers for best results',
    },
    ar: {
        'app.name': 'برومبتيك',
        'app.tagline': 'تحسين المطالبات بالذكاء الاصطناعي',
        'theme.light': 'فاتح',
        'theme.dark': 'داكن',
        'lang.english': 'الإنجليزية',
        'lang.arabic': 'العربية',
        'welcome.title.line1': 'حوّل',
        'welcome.title.highlight': 'أفكارك الأولية',
        'welcome.title.line2': 'إلى مطالبات جاهزة للبناء',
        'welcome.subtitle': 'صف فكرة موقعك باختصار ودع الذكاء الاصطناعي يحولها إلى مطالبة واضحة ومفصلة قابلة للتنفيذ.',
        'welcome.ideaLabel': 'فكرة موقعك',
        'welcome.modelPlaceholder': 'اختر نموذج الذكاء الاصطناعي',
        'welcome.improve': 'حسّن المطالبة',
        'welcome.improving': 'جارٍ تحسين المطالبة...',
        'welcome.outputLabel': 'المطالبة المحسّنة',
        'welcome.copy': 'نسخ',
        'welcome.copied': 'تم النسخ!',
        'features.smart': 'تحليل ذكي',
        'features.smart.desc': 'يفهم الذكاء الاصطناعي نيتك ويضيف التفاصيل المهمة',
        'features.actionable': 'مخرجات قابلة للتنفيذ',
        'features.actionable.desc': 'مطالبات جاهزة للصق في أي مساعد برمجي',
        'features.models': 'نماذج متعددة',
        'features.models.desc': 'اختر من أفضل مزودي نماذج الذكاء الاصطناعي',
    },
};

export function translate(locale, key, vars = {}) {
    const dict = translations[locale] || translations.en;
    const template = dict[key] ?? translations.en[key] ?? key;

    return String(template).replace(/\{(\w+)\}/g, (_, name) => {
        return vars[name] ?? `{${name}}`;
    });
}
