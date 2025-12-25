import { Head } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkles, Brain, Target, Zap, Globe, Search, Upload, Settings } from 'lucide-react';
import GlowBlob from '@/Components/GlowBlob';
import FlyingIconBackground from '@/Components/FlyingIconBackground';
import LanguageSwitcher from '@/Components/LanguageSwitcher';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Features() {
    const { t } = useLanguage();

    const features = [
        {
            icon: <Zap className="w-5 h-5" />,
            title: 'Prompt Improvement',
            description: 'Turn rough website ideas into detailed, build-ready prompts for any coding assistant.',
        },
        {
            icon: <Brain className="w-5 h-5" />,
            title: 'Multiple AI Models',
            description: 'Choose from providers and models to get the output that fits your workflow.',
        },
        {
            icon: <Upload className="w-5 h-5" />,
            title: 'File & Image Import',
            description: 'Attach files or images (or paste/drop them) to give the model more context.',
        },
        {
            icon: <Globe className="w-5 h-5" />,
            title: 'Website URL Import',
            description: 'Analyze an existing website URL and improve the prompt based on the current site.',
        },
        {
            icon: <Search className="w-5 h-5" />,
            title: 'Web Search Enhancement',
            description: 'Optionally enrich prompts with web research for more robust results.',
        },
        {
            icon: <Settings className="w-5 h-5" />,
            title: 'Advanced Options (MCP)',
            description: 'Connect a custom MCP server to pull in tool outputs as additional context.',
        },
    ];

    return (
        <>
            <Head title={`${t('app.name')} - Features`} />

            <div className="relative min-h-[100dvh] overflow-hidden bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-white">
                <div className="absolute inset-0 pointer-events-none">
                    <GlowBlob x="80%" y="10%" size={420} colorClass="bg-violet-500/18" />
                    <GlowBlob x="12%" y="55%" size={520} colorClass="bg-blue-500/10" delayClass="delay-1000" />
                    <GlowBlob x="60%" y="92%" size={380} colorClass="bg-fuchsia-500/14" delayClass="delay-500" />
                </div>

                <div className="absolute inset-0 pointer-events-none">
                    <FlyingIconBackground icon={Sparkles} x="18%" y="14%" angle={-18} size={22} opacity={0.14} drift={70} duration={22} delay={0.4} shadowColor="rgba(168, 85, 247, 0.28)" />
                    <FlyingIconBackground icon={Zap} x="86%" y="22%" angle={140} size={20} opacity={0.12} drift={84} duration={24} delay={1.1} shadowColor="rgba(59, 130, 246, 0.22)" />
                    <FlyingIconBackground icon={Target} x="10%" y="86%" angle={18} size={18} opacity={0.12} drift={86} duration={26} delay={2.4} shadowColor="rgba(236, 72, 153, 0.22)" />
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
                                Features
                            </h1>
                            <p className="mt-3 text-zinc-400 text-base md:text-lg">
                                Everything you need to turn ideas into build-ready prompts.
                            </p>
                        </div>

                        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6">
                            {features.map((f, idx) => (
                                <Card key={idx} className="bg-zinc-900/50 border-zinc-800 backdrop-blur">
                                    <CardContent className="p-6">
                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 text-violet-300 flex items-center justify-center">
                                                {f.icon}
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-white">{f.title}</h3>
                                                <p className="mt-1 text-sm text-zinc-400">{f.description}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        <div className="max-w-5xl mx-auto mt-10 flex items-center justify-between">
                            <a href="/how-it-works" className="text-sm text-zinc-300 hover:text-white underline underline-offset-4">
                                How it works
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
