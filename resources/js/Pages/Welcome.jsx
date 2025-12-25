import { Head } from '@inertiajs/react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Toaster, toast } from 'sonner';
import { Sparkles, Copy, Check, Wand2, Loader2, Zap, Brain, Target, Star, Rocket, Feather, Sun, CloudLightning, Compass, Crown, X, Globe, Search, Settings, ChevronDown, FileText, Image as ImageIcon, Link, Github, Twitter, Mail, ExternalLink, MessageCircle, Heart, Plus } from 'lucide-react';
import FlyingIconBackground from '@/Components/FlyingIconBackground';
import GlowBlob from '@/Components/GlowBlob';
import LanguageSwitcher from '@/Components/LanguageSwitcher';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Welcome() {
    const { t } = useLanguage();
    const [prompt, setPrompt] = useState('');
    const [improvedPrompt, setImprovedPrompt] = useState('');
    const [models, setModels] = useState([]);
    const [selectedModel, setSelectedModel] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    
    // New feature states
    const [files, setFiles] = useState([]);
    const [websiteUrl, setWebsiteUrl] = useState('');
    const [enableWebSearch, setEnableWebSearch] = useState(false);
    const [perplexityAvailable, setPerplexityAvailable] = useState(false);
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [mcpServerUrl, setMcpServerUrl] = useState('');
    const [mcpApiKey, setMcpApiKey] = useState('');
    const [mcpTool, setMcpTool] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const [contextUsed, setContextUsed] = useState(null);
    const [showUrlPopover, setShowUrlPopover] = useState(false);
    
    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchModels();
        checkServices();
    }, []);

    const fetchModels = async () => {
        try {
            const response = await fetch('/api/models');
            const data = await response.json();
            if (data.success) {
                setModels(data.data);
                const defaultModel = data.data.find(m => m.is_default);
                if (defaultModel) {
                    setSelectedModel(defaultModel.id.toString());
                }
            }
        } catch (error) {
            console.error('Failed to fetch models:', error);
        }
    };

    const checkServices = async () => {
        try {
            const response = await fetch('/api/services/status');
            const data = await response.json();
            if (data.success) {
                setPerplexityAvailable(data.data.perplexity);
            }
        } catch (error) {
            console.error('Failed to check services:', error);
        }
    };

    const handleImprove = async () => {
        if (prompt.trim().length < 10) {
            toast.error('Please enter at least 10 characters');
            return;
        }

        setIsLoading(true);
        setImprovedPrompt('');
        setContextUsed(null);

        try {
            const formData = new FormData();
            formData.append('prompt', prompt);
            if (selectedModel) formData.append('model_id', selectedModel);
            if (websiteUrl) formData.append('website_url', websiteUrl);
            if (enableWebSearch) formData.append('enable_web_search', '1');
            if (mcpServerUrl) formData.append('mcp_server_url', mcpServerUrl);
            if (mcpApiKey) formData.append('mcp_api_key', mcpApiKey);
            if (mcpTool) formData.append('mcp_tool', mcpTool);
            
            files.forEach((file, index) => {
                formData.append(`files[${index}]`, file);
            });

            const response = await fetch('/api/improve-prompt', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: formData,
            });

            const data = await response.json();

            if (data.success) {
                setImprovedPrompt(data.data.improved_prompt);
                setContextUsed(data.data.context_used);
                toast.success('Prompt improved successfully!');
            } else {
                toast.error(data.message || 'Failed to improve prompt');
            }
        } catch (error) {
            toast.error('An error occurred. Please try again.');
            console.error('Error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(improvedPrompt);
            setCopied(true);
            toast.success('Copied to clipboard!');
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            toast.error('Failed to copy');
        }
    };

    // File handling
    const handleFileSelect = (e) => {
        const newFiles = Array.from(e.target.files);
        addFiles(newFiles);
    };

    const addFiles = (newFiles) => {
        const validFiles = newFiles.filter(file => {
            const isImage = file.type.startsWith('image/');
            const isText = ['text/plain', 'text/markdown', 'application/json', 'text/javascript', 'text/css', 'text/html'].includes(file.type) ||
                          ['.js', '.jsx', '.ts', '.tsx', '.css', '.html', '.php', '.py', '.md', '.txt', '.json', '.vue', '.svelte'].some(ext => file.name.endsWith(ext));
            const isPdf = file.type === 'application/pdf';
            const isSmallEnough = file.size <= 10 * 1024 * 1024; // 10MB
            return (isImage || isText || isPdf) && isSmallEnough;
        });

        if (validFiles.length < newFiles.length) {
            toast.error('Some files were skipped (unsupported type or too large)');
        }

        setFiles(prev => [...prev, ...validFiles].slice(0, 5)); // Max 5 files
    };

    const removeFile = (index) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    // Drag and drop
    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFiles = Array.from(e.dataTransfer.files);
        addFiles(droppedFiles);
    }, []);

    const handleTextareaPaste = useCallback((e) => {
        const items = Array.from(e.clipboardData?.items || []);
        const pastedFiles = items
            .filter((item) => item.kind === 'file')
            .map((item) => item.getAsFile())
            .filter(Boolean);

        if (pastedFiles.length > 0) {
            e.preventDefault();
            addFiles(pastedFiles);
            toast.success('Added pasted file(s)');
        }
    }, []);

    const handleTextareaDrop = useCallback((e) => {
        // Let users drop images/files directly into the textarea area
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const droppedFiles = Array.from(e.dataTransfer.files || []);
        if (droppedFiles.length > 0) {
            addFiles(droppedFiles);
            toast.success('Added dropped file(s)');
        }
    }, []);

    const exampleIdeas = [
        "a portfolio site for a photographer",
        "an e-commerce store for handmade jewelry",
        "a blog about sustainable living",
        "a landing page for a SaaS product",
    ];

    const getFileIcon = (file) => {
        if (file.type.startsWith('image/')) return <ImageIcon className="w-4 h-4" />;
        return <FileText className="w-4 h-4" />;
    };

    return (
        <>
            <Head title={t('app.name')} />
            <Toaster position="top-center" richColors />
            
            <div className="relative min-h-[100dvh] overflow-hidden bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-white">
                {/* Animated background elements - distributed across entire page */}
                <div className="absolute inset-0 pointer-events-none">
                    {/* Top section glows */}
                    <GlowBlob x="92%" y="2%" size={420} colorClass="bg-violet-500/20" />
                    <GlowBlob x="20%" y="8%" size={280} colorClass="bg-pink-500/15" blurClass="blur-[80px]" delayClass="delay-300" />
                    
                    {/* Middle section glows */}
                    <GlowBlob x="5%" y="38%" size={480} colorClass="bg-blue-500/12" delayClass="delay-1000" />
                    <GlowBlob x="95%" y="45%" size={360} colorClass="bg-purple-500/15" blurClass="blur-[100px]" delayClass="delay-500" />
                    <GlowBlob x="50%" y="52%" size={320} colorClass="bg-emerald-500/10" blurClass="blur-[90px]" delayClass="delay-700" />
                    
                    {/* Features section glows */}
                    <GlowBlob x="25%" y="72%" size={340} colorClass="bg-cyan-500/12" blurClass="blur-[85px]" delayClass="delay-200" />
                    <GlowBlob x="75%" y="68%" size={300} colorClass="bg-fuchsia-500/15" blurClass="blur-[80px]" delayClass="delay-800" />
                    
                    {/* Bottom/footer section glows */}
                    <GlowBlob x="15%" y="92%" size={380} colorClass="bg-violet-500/12" blurClass="blur-[100px]" delayClass="delay-400" />
                    <GlowBlob x="85%" y="95%" size={340} colorClass="bg-blue-500/10" blurClass="blur-[90px]" delayClass="delay-600" />
                    <GlowBlob x="50%" y="98%" size={420} colorClass="bg-pink-500/10" blurClass="blur-[110px]" delayClass="delay-100" />
                </div>

                {/* Flying icons background layer - distributed across entire page */}
                <div className="absolute inset-0 pointer-events-none">
                    {/* Top section icons */}
                    <FlyingIconBackground icon={Star} x="12%" y="8%" angle={-18} size={22} opacity={0.18} drift={70} duration={22} delay={0} shadowColor="rgba(168, 85, 247, 0.30)" />
                    <FlyingIconBackground icon={Rocket} x="88%" y="12%" angle={140} size={26} opacity={0.16} drift={84} duration={24} delay={1.2} shadowColor="rgba(59, 130, 246, 0.28)" />
                    <FlyingIconBackground icon={Crown} x="42%" y="6%" angle={165} size={18} opacity={0.20} drift={58} duration={17} delay={0.9} shadowColor="rgba(244, 63, 94, 0.25)" />
                    
                    {/* Upper-middle icons */}
                    <FlyingIconBackground icon={Feather} x="6%" y="28%" angle={35} size={20} opacity={0.18} drift={64} duration={20} delay={0.6} shadowColor="rgba(236, 72, 153, 0.25)" />
                    <FlyingIconBackground icon={Sun} x="94%" y="32%" angle={115} size={24} opacity={0.16} drift={76} duration={21} delay={1.8} shadowColor="rgba(251, 191, 36, 0.25)" />
                    <FlyingIconBackground icon={Compass} x="22%" y="35%" angle={200} size={28} opacity={0.14} drift={92} duration={26} delay={2.1} shadowColor="rgba(34, 197, 94, 0.22)" />
                    
                    {/* Middle section icons (around card area) */}
                    <FlyingIconBackground icon={CloudLightning} x="4%" y="48%" angle={-35} size={26} opacity={0.15} drift={88} duration={25} delay={0.3} shadowColor="rgba(59, 130, 246, 0.30)" />
                    <FlyingIconBackground icon={Zap} x="96%" y="52%" angle={-8} size={20} opacity={0.14} drift={74} duration={20} delay={2.9} shadowColor="rgba(59, 130, 246, 0.25)" />
                    <FlyingIconBackground icon={Brain} x="8%" y="58%" angle={45} size={22} opacity={0.12} drift={66} duration={22} delay={1.5} shadowColor="rgba(168, 85, 247, 0.22)" />
                    <FlyingIconBackground icon={Target} x="92%" y="62%" angle={-120} size={20} opacity={0.13} drift={72} duration={24} delay={2.2} shadowColor="rgba(34, 197, 94, 0.22)" />
                    
                    {/* Features section icons */}
                    <FlyingIconBackground icon={Sparkles} x="6%" y="72%" angle={-160} size={28} opacity={0.14} drift={100} duration={28} delay={2.6} shadowColor="rgba(168, 85, 247, 0.25)" />
                    <FlyingIconBackground icon={Wand2} x="94%" y="75%" angle={22} size={24} opacity={0.15} drift={96} duration={23} delay={1.7} shadowColor="rgba(236, 72, 153, 0.25)" />
                    <FlyingIconBackground icon={Compass} x="18%" y="78%" angle={12} size={22} opacity={0.16} drift={68} duration={19} delay={1.1} shadowColor="rgba(168, 85, 247, 0.26)" />
                    <FlyingIconBackground icon={Crown} x="82%" y="70%" angle={210} size={18} opacity={0.14} drift={74} duration={24} delay={4.2} shadowColor="rgba(251, 191, 36, 0.22)" />
                    
                    {/* Bottom/footer section icons */}
                    <FlyingIconBackground icon={Star} x="10%" y="88%" angle={18} size={20} opacity={0.16} drift={86} duration={26} delay={3.4} shadowColor="rgba(236, 72, 153, 0.25)" />
                    <FlyingIconBackground icon={Rocket} x="90%" y="92%" angle={-155} size={22} opacity={0.14} drift={98} duration={29} delay={2.8} shadowColor="rgba(59, 130, 246, 0.25)" />
                    <FlyingIconBackground icon={Feather} x="30%" y="94%" angle={-42} size={18} opacity={0.15} drift={60} duration={18} delay={3.1} shadowColor="rgba(168, 85, 247, 0.22)" />
                    <FlyingIconBackground icon={Sun} x="70%" y="90%" angle={85} size={20} opacity={0.14} drift={70} duration={21} delay={0.8} shadowColor="rgba(251, 191, 36, 0.22)" />
                    <FlyingIconBackground icon={Zap} x="50%" y="96%" angle={-30} size={16} opacity={0.12} drift={64} duration={20} delay={1.4} shadowColor="rgba(59, 130, 246, 0.20)" />
                </div>

                <div className="relative z-10">
                    {/* Header */}
                    <header className="container mx-auto px-4 py-4">
                        <div className="container mx-auto px-4 py-4">
                            <nav className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/25">
                                        <Sparkles className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                                            {t('app.name')}
                                        </span>
                                        <span className="text-[10px] text-zinc-500 -mt-1 hidden sm:block">{t('app.tagline')}</span>
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-3">
                                    <LanguageSwitcher className="bg-zinc-900/40 border-zinc-700 text-zinc-200" />
                                    <a 
                                        href="https://github.com" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-colors"
                                    >
                                        <Github className="w-5 h-5" />
                                    </a>
                                    <Badge variant="secondary" className="bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 text-violet-300 border border-violet-500/30 px-3">
                                        <span className="relative flex h-2 w-2 mr-2">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
                                        </span>
                                        Beta
                                    </Badge>
                                </div>
                            </nav>
                        </div>
                    </header>

                    {/* Hero Section */}
                    <main className="container mx-auto px-4 py-12 md:py-20">
                        <div className="max-w-4xl mx-auto text-center mb-12">
                            
                            
                            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                                {t('welcome.title.line1')}{' '}
                                <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
                                    {t('welcome.title.highlight')}
                                </span>
                                <br />
                                {t('welcome.title.line2')}
                            </h1>
                            
                            <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto">
                                {t('welcome.subtitle')}
                            </p>
                        </div>

                        {/* Main Card */}
                        <Card className="max-w-4xl mx-auto bg-zinc-900/50 border-zinc-800 backdrop-blur-xl shadow-2xl shadow-violet-500/5">
                            <CardContent className="p-6 md:p-8">
                                {/* Input Section */}
                                <div className="space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                                            <Brain className="w-4 h-4 text-violet-400" />
                                            {t('welcome.ideaLabel')}
                                        </label>
                                        <Select value={selectedModel} onValueChange={setSelectedModel} modal={false}>
                                            <SelectTrigger className="w-full sm:w-[200px] bg-zinc-800/50 border-zinc-700 text-zinc-300 focus:ring-violet-500">
                                                <SelectValue placeholder={t('welcome.modelPlaceholder')} />
                                            </SelectTrigger>
                                            <SelectContent className="bg-zinc-900 border-zinc-800">
                                                {models.map((model) => (
                                                    <SelectItem 
                                                        key={model.id} 
                                                        value={model.id.toString()}
                                                        className="text-zinc-300 focus:bg-zinc-800 focus:text-white"
                                                    >
                                                        <span className="flex items-center gap-2">
                                                            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" />
                                                            {model.name}
                                                        </span>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Example chips */}
                                    <div className="flex flex-wrap gap-2">
                                        <span className="text-xs text-zinc-500">Try:</span>
                                        {exampleIdeas.map((idea, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setPrompt(idea)}
                                                className="text-xs px-3 py-1 rounded-full bg-zinc-800/50 text-zinc-400 hover:bg-zinc-700/50 hover:text-zinc-300 transition-colors border border-zinc-700/50"
                                            >
                                                {idea}
                                            </button>
                                        ))}
                                    </div>

                                    <Textarea
                                        placeholder="e.g., I want a portfolio site for a photographer with dark theme..."
                                        value={prompt}
                                        onChange={(e) => setPrompt(e.target.value)}
                                        onPaste={handleTextareaPaste}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleTextareaDrop}
                                        className={`min-h-[120px] bg-zinc-800/30 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-violet-500 focus:ring-violet-500/20 resize-none ${
                                            isDragging ? 'ring-2 ring-violet-500/40' : ''
                                        }`}
                                    />

                                    

                                    {/* Enhancement Options */}
                                    <div className="">
                                        <div className="flex flex-wrap items-center gap-2">
                                            {/* Web search toggle icon */}
                                            <div className="relative group">
                                                <Button
                                                    type="button"
                                                    variant="secondary"
                                                    size="icon"
                                                    disabled={!perplexityAvailable}
                                                    onClick={() => setEnableWebSearch((v) => !v)}
                                                    className={`h-10 w-10 border border-zinc-700/60 bg-zinc-900/40 text-zinc-200 hover:bg-zinc-800/60 transition-colors ${
                                                        enableWebSearch
                                                            ? 'bg-blue-500/20 border-blue-500/40 text-blue-200 hover:bg-blue-500/25'
                                                            : ''
                                                    } ${!perplexityAvailable ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                >
                                                    <Search className="w-4 h-4" />
                                                </Button>
                                                <div className="pointer-events-none absolute left-1/2 top-11 z-30 w-64 -translate-x-1/2 rounded-lg border border-zinc-700/60 bg-zinc-950/95 px-3 py-2 text-xs text-zinc-200 opacity-0 shadow-xl backdrop-blur-sm transition-opacity group-hover:opacity-100">
                                                    <div className="font-medium text-zinc-100">Web Search</div>
                                                    <div className="mt-1 text-zinc-400">Research current trends & best practices.</div>
                                                    <div className="mt-1 text-zinc-500">
                                                        Status: {enableWebSearch ? 'On' : 'Off'}
                                                        {!perplexityAvailable ? ' (set PERPLEXITY_API_KEY)' : ''}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* URL import icon + inline popover */}
                                            <div className="relative">
                                                <div className="relative group">
                                                    <Button
                                                        type="button"
                                                        variant="secondary"
                                                        size="icon"
                                                        onClick={() => setShowUrlPopover((v) => !v)}
                                                        className={`h-10 w-10 border border-zinc-700/60 bg-zinc-900/40 text-zinc-200 hover:bg-zinc-800/60 transition-colors ${
                                                            websiteUrl
                                                                ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200 hover:bg-emerald-500/20'
                                                                : ''
                                                        }`}
                                                    >
                                                        <Globe className="w-4 h-4" />
                                                    </Button>
                                                    <div className="pointer-events-none absolute left-1/2 top-11 z-30 w-64 -translate-x-1/2 rounded-lg border border-zinc-700/60 bg-zinc-950/95 px-3 py-2 text-xs text-zinc-200 opacity-0 shadow-xl backdrop-blur-sm transition-opacity group-hover:opacity-100">
                                                        <div className="font-medium text-zinc-100">Import URL</div>
                                                        <div className="mt-1 text-zinc-400">Analyze an existing website as context.</div>
                                                    </div>
                                                </div>

                                                {showUrlPopover && (
                                                    <div className="absolute left-0 top-11 z-40 w-[340px] rounded-lg border border-zinc-700/60 bg-zinc-950/95 p-3 shadow-xl backdrop-blur-sm">
                                                        <div className="flex items-center gap-2">
                                                            <Link className="w-4 h-4 text-emerald-300" />
                                                            <Input
                                                                type="url"
                                                                placeholder="https://example.com"
                                                                value={websiteUrl}
                                                                onChange={(e) => setWebsiteUrl(e.target.value)}
                                                                className="h-9 bg-zinc-900/40 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-emerald-500"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => setShowUrlPopover(false)}
                                                                className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-zinc-700/60 bg-zinc-900/40 text-zinc-400 hover:text-zinc-200"
                                                            >
                                                                <X className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                        <div className="mt-2 text-[11px] text-zinc-500">
                                                            Tip: add your current site to get more accurate improvements.
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <div
                                                onDragOver={handleDragOver}
                                                onDragLeave={handleDragLeave}
                                                onDrop={handleDrop}
                                                className="flex items-center gap-2"
                                            >
                                                <input
                                                    ref={fileInputRef}
                                                    type="file"
                                                    multiple
                                                    onChange={handleFileSelect}
                                                    className="hidden"
                                                    accept="image/*,.txt,.md,.json,.js,.jsx,.ts,.tsx,.css,.html,.php,.py,.pdf,.vue,.svelte"
                                                />

                                                {files.slice(0, 3).map((file, index) => (
                                                    <div
                                                        key={`${file.name}-${index}`}
                                                        className="group relative h-10 w-10 overflow-hidden rounded-md border border-zinc-700/60 bg-zinc-900/40"
                                                    >
                                                        {file.type.startsWith('image/') ? (
                                                            <img
                                                                src={URL.createObjectURL(file)}
                                                                alt={file.name}
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="h-full w-full flex items-center justify-center text-zinc-300">
                                                                {getFileIcon(file)}
                                                            </div>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => removeFile(index)}
                                                            className="absolute right-0 top-0 inline-flex h-5 w-5 items-center justify-center rounded-bl-md bg-zinc-950/80 text-zinc-300 opacity-0 transition-opacity group-hover:opacity-100"
                                                        >
                                                            <X className="h-3 w-3" />
                                                        </button>
                                                    </div>
                                                ))}

                                                {files.length > 3 && (
                                                    <div className="h-10 px-2 inline-flex items-center rounded-md border border-zinc-700/60 bg-zinc-900/40 text-xs text-zinc-300">
                                                        +{files.length - 3}
                                                    </div>
                                                )}

                                                <Button
                                                    type="button"
                                                    variant="secondary"
                                                    size="icon"
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="h-10 w-10 bg-zinc-900/40 border border-zinc-700/60 text-zinc-200 hover:bg-zinc-800/60"
                                                    title="Add files"
                                                >
                                                    <Plus className="w-5 h-5" />
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Advanced: Custom MCP */}
                                        <div className="mt-4">
                                            <Collapsible open={showAdvanced} onOpenChange={setShowAdvanced}>
                                                <CollapsibleTrigger className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-300 transition-colors">
                                                    <Settings className="w-4 h-4" />
                                                    Advanced Options
                                                    <ChevronDown className={`w-4 h-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
                                                </CollapsibleTrigger>
                                                <CollapsibleContent className="mt-3 space-y-3 p-4 bg-zinc-800/20 rounded-lg border border-zinc-700/30">
                                                    <div>
                                                        <Label className="text-xs text-zinc-400 mb-1 block">
                                                            Custom MCP Server URL
                                                        </Label>
                                                        <Input
                                                            type="url"
                                                            placeholder="https://your-mcp-server.com"
                                                            value={mcpServerUrl}
                                                            onChange={(e) => setMcpServerUrl(e.target.value)}
                                                            className="bg-zinc-800/50 border-zinc-700 text-white text-sm"
                                                        />
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-3">
                                                        <div>
                                                            <Label className="text-xs text-zinc-400 mb-1 block">
                                                                MCP API Key
                                                            </Label>
                                                            <Input
                                                                type="password"
                                                                placeholder="Optional"
                                                                value={mcpApiKey}
                                                                onChange={(e) => setMcpApiKey(e.target.value)}
                                                                className="bg-zinc-800/50 border-zinc-700 text-white text-sm"
                                                            />
                                                        </div>
                                                        <div>
                                                            <Label className="text-xs text-zinc-400 mb-1 block">
                                                                Tool Name
                                                            </Label>
                                                            <Input
                                                                type="text"
                                                                placeholder="e.g., search"
                                                                value={mcpTool}
                                                                onChange={(e) => setMcpTool(e.target.value)}
                                                                className="bg-zinc-800/50 border-zinc-700 text-white text-sm"
                                                            />
                                                        </div>
                                                    </div>
                                                </CollapsibleContent>
                                            </Collapsible>
                                        </div>
                                    </div>

                                    <Button
                                        onClick={handleImprove}
                                        disabled={isLoading || prompt.trim().length < 10}
                                        className="w-full h-12 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-medium shadow-lg shadow-violet-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                                    >
                                        {isLoading ? (
                                            <>
                                                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                                {t('welcome.improving')}
                                            </>
                                        ) : (
                                            <>
                                                <Zap className="w-5 h-5 mr-2" />
                                                {t('welcome.improve')}
                                            </>
                                        )}
                                    </Button>
                                </div>

                                {/* Output Section */}
                                {improvedPrompt && (
                                    <div className="mt-8 pt-8 border-t border-zinc-800">
                                        <div className="flex items-center justify-between mb-4">
                                            <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                                                <Target className="w-4 h-4 text-emerald-400" />
                                                {t('welcome.outputLabel')}
                                            </label>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={handleCopy}
                                                className="text-zinc-400 hover:text-white hover:bg-zinc-800"
                                            >
                                                {copied ? (
                                                    <>
                                                        <Check className="w-4 h-4 mr-2 text-emerald-400" />
                                                        {t('welcome.copied')}
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="w-4 h-4 mr-2" />
                                                        {t('welcome.copy')}
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                        
                                        <div className="relative">
                                            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 rounded-lg blur-xl" />
                                            <div className="relative bg-zinc-800/50 border border-zinc-700/50 rounded-lg p-4 md:p-6">
                                                <pre className="whitespace-pre-wrap text-sm md:text-base text-zinc-200 font-mono leading-relaxed">
                                                    {improvedPrompt}
                                                </pre>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Features */}
                        <div className="max-w-4xl mx-auto mt-16 grid md:grid-cols-3 gap-6">
                            {[
                                {
                                    icon: <Brain className="w-6 h-6" />,
                                    title: t('features.smart'),
                                    description: t('features.smart.desc')
                                },
                                {
                                    icon: <Target className="w-6 h-6" />,
                                    title: t('features.actionable'),
                                    description: t('features.actionable.desc')
                                },
                                {
                                    icon: <Zap className="w-6 h-6" />,
                                    title: t('features.models'),
                                    description: t('features.models.desc')
                                }
                            ].map((feature, index) => (
                                <div key={index} className="text-center p-6 rounded-xl bg-zinc-900/30 border border-zinc-800/50">
                                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 text-violet-400 mb-4">
                                        {feature.icon}
                                    </div>
                                    <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                                    <p className="text-sm text-zinc-400">{feature.description}</p>
                                </div>
                            ))}
                        </div>
                    </main>

                    {/* Footer */}
                    <footer className="relative mt-20">
                        {/* Footer glow accent */}
                        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/50 to-transparent" />
                        
                        <div className="container mx-auto px-12 pt-12">
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-12">
                                {/* Brand Column */}
                                <div className="md:col-span-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/25">
                                            <Sparkles className="w-5 h-5 text-white" />
                                        </div>
                                        <span className="text-xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                                            {t('app.name')}
                                        </span>
                                    </div>
                                    <p className="text-zinc-400 text-sm max-w-sm mb-6">
                                        {t('welcome.subtitle')}
                                    </p>
                                    <div className="flex items-center gap-3">
                                        <a 
                                            href="https://github.com" 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="p-2.5 rounded-lg bg-zinc-800/50 text-zinc-400 hover:text-white hover:bg-zinc-700/50 transition-colors border border-zinc-700/50"
                                        >
                                            <Github className="w-4 h-4" />
                                        </a>
                                        <a 
                                            href="https://twitter.com" 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="p-2.5 rounded-lg bg-zinc-800/50 text-zinc-400 hover:text-white hover:bg-zinc-700/50 transition-colors border border-zinc-700/50"
                                        >
                                            <Twitter className="w-4 h-4" />
                                        </a>
                                        <a 
                                            href="mailto:hello@promptic.dev" 
                                            className="p-2.5 rounded-lg bg-zinc-800/50 text-zinc-400 hover:text-white hover:bg-zinc-700/50 transition-colors border border-zinc-700/50"
                                        >
                                            <Mail className="w-4 h-4" />
                                        </a>
                                    </div>
                                </div>
                                
                                {/* Right Columns Group */}
                                <div className="md:col-span-6 flex justify-end">
                                    <div className="grid grid-cols-2 gap-0">
                                        {/* Links Column */}
                                        <div className="pr-8">
                                            <h4 className="text-sm font-semibold text-white mb-4">Product</h4>
                                            <ul className="space-y-3">
                                                <li>
                                                    <a href="/features" className="text-sm text-zinc-400 hover:text-white transition-colors flex items-center gap-2">
                                                        Features
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="/how-it-works" className="text-sm text-zinc-400 hover:text-white transition-colors flex items-center gap-2">
                                                        How it Works
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="#" className="text-sm text-zinc-400 hover:text-white transition-colors flex items-center gap-2">
                                                        Pricing
                                                        <Badge className="text-[10px] px-1.5 py-0 bg-emerald-500/20 text-emerald-400 border-emerald-500/30">Soon</Badge>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="#" className="text-sm text-zinc-400 hover:text-white transition-colors flex items-center gap-2">
                                                        API
                                                        <ExternalLink className="w-3 h-3" />
                                                    </a>
                                                </li>
                                            </ul>
                                        </div>

                                        {/* Support Column */}
                                        <div>
                                            <h4 className="text-sm font-semibold text-white mb-4">Support</h4>
                                            <ul className="space-y-3">
                                                <li>
                                                    <a href="#" className="text-sm text-zinc-400 hover:text-white transition-colors flex items-center gap-2">
                                                        <MessageCircle className="w-3.5 h-3.5" />
                                                        Feedback
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="#" className="text-sm text-zinc-400 hover:text-white transition-colors">
                                                        Documentation
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="#" className="text-sm text-zinc-400 hover:text-white transition-colors">
                                                        Privacy Policy
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="#" className="text-sm text-zinc-400 hover:text-white transition-colors">
                                                        Terms of Service
                                                    </a>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            
                    
                        </div>
                    </footer>
                </div>
            </div>
        </>
    );
}
