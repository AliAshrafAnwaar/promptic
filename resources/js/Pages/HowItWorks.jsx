import { Head } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkles, Brain, Upload, Globe, Search, CheckCircle2, Settings } from 'lucide-react';
import GlowBlob from '@/Components/GlowBlob';
import FlyingIconBackground from '@/Components/FlyingIconBackground';
import LanguageSwitcher from '@/Components/LanguageSwitcher';
import { useLanguage } from '@/contexts/LanguageContext';

export default function HowItWorks() {
    const { t } = useLanguage();

    const steps = [
        {
            title: 'Describe your idea',
            icon: <Brain className="w-5 h-5" />,
            body: 'Write a short description of the website you want to build. The clearer the intent, the better the result.',
        },
        {
            title: 'Add context (optional)',
            icon: <Upload className="w-5 h-5" />,
            body: 'Attach files/images or paste/drop them. Import a website URL, or enable web search to enrich the prompt.',
        },
        {
            title: 'Choose a model',
            icon: <CheckCircle2 className="w-5 h-5" />,
            body: 'Select the AI model you want to use. Different providers can produce different writing styles.',
        },
        {
            title: 'Generate the improved prompt',
            icon: <Sparkles className="w-5 h-5" />,
            body: 'Promptic expands your idea into a detailed specification, ready to paste into any coding assistant.',
        },
        {
            title: 'Iterate',
            icon: <Settings className="w-5 h-5" />,
            body: 'Refine your idea, add more context, or switch models to get the output you want.',
        },
    ];

    const extras = [
        {
            icon: <Globe className="w-4 h-4" />,
            text: 'URL import summarizes structure and content for better alignment.',
        },
        {
            icon: <Search className="w-4 h-4" />,
            text: 'Web search (if configured) adds current best practices and trends.',
        },
    ];

    return (
        <>
            <Head title={`${t('app.name')} - How it Works`} />

            <div className="relative min-h-[100dvh] overflow-hidden bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-white">
                <div className="absolute inset-0 pointer-events-none">
                    <GlowBlob x="76%" y="4%" size={420} colorClass="bg-violet-500/18" />
                    <GlowBlob x="10%" y="42%" size={520} colorClass="bg-blue-500/10" delayClass="delay-1000" />
                    <GlowBlob x="60%" y="96%" size={380} colorClass="bg-fuchsia-500/14" delayClass="delay-500" />
                </div>

                <div className="absolute inset-0 pointer-events-none">
                    <FlyingIconBackground icon={Sparkles} x="22%" y="12%" angle={-18} size={22} opacity={0.14} drift={70} duration={22} delay={0.2} shadowColor="rgba(168, 85, 247, 0.28)" />
                    <FlyingIconBackground icon={Brain} x="88%" y="20%" angle={140} size={22} opacity={0.12} drift={84} duration={24} delay={1.2} shadowColor="rgba(59, 130, 246, 0.22)" />
                </div>

                <div className="relative z-10">
                    <header className="container mx-auto px-4 py-6">
                        <nav className="flex items-center justify-between">
                            <a href="/" className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/25">
                                    <Sparkles className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                                        {t('app.name')}
                                    </span>
                                    <span className="text-[10px] text-zinc-500 -mt-1 hidden sm:block">{t('app.tagline')}</span>
                                </div>
                            </a>

                            <div className="flex items-center gap-3">
                                <LanguageSwitcher className="bg-zinc-900/40 border-zinc-700 text-zinc-200" />
                                <Badge variant="secondary" className="bg-zinc-800/50 text-zinc-300 border border-zinc-700/50">
                                    Beta
                                </Badge>
                            </div>
                        </nav>
                    </header>

                    <main className="container mx-auto px-4 py-12 md:py-16">
                        <div className="max-w-4xl mx-auto mb-10">
                            <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
                                How it works
                            </h1>
                            <p className="mt-3 text-zinc-400 text-base md:text-lg">
                                A simple workflow: idea → context → improved prompt.
                            </p>
                        </div>

                        <div className="max-w-5xl mx-auto grid gap-6">
                            {steps.map((s, idx) => (
                                <Card key={idx} className="bg-zinc-900/50 border-zinc-800 backdrop-blur">
                                    <CardContent className="p-6">
                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 text-violet-300 flex items-center justify-center">
                                                {s.icon}
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-white">{idx + 1}. {s.title}</h3>
                                                <p className="mt-1 text-sm text-zinc-400">{s.body}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        <div className="max-w-5xl mx-auto mt-10 grid md:grid-cols-2 gap-6">
                            {extras.map((e, idx) => (
                                <div key={idx} className="flex items-start gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
                                    <div className="mt-0.5 text-emerald-300">{e.icon}</div>
                                    <div className="text-sm text-zinc-300">{e.text}</div>
                                </div>
                            ))}
                        </div>

                        <div className="max-w-5xl mx-auto mt-10 flex items-center justify-between">
                            <a href="/features" className="text-sm text-zinc-300 hover:text-white underline underline-offset-4">
                                Features
                            </a>
                            <a href="/" className="text-sm text-zinc-300 hover:text-white underline underline-offset-4">
                                Back to Promptic
                            </a>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}
