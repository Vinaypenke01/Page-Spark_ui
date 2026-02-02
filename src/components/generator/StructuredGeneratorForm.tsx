import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Sparkles, ArrowRight, ArrowLeft, Check, Calendar, MapPin, Clock, Edit, Eye, MessageSquare, Ticket } from "lucide-react";
import {
    BIRTHDAY_SUBTYPES,
    COMMON_FIELDS,
    OCCASION_FIELDS,
    DESIGN_PREFERENCES,
    type OccasionType,
    type BirthdaySubType,
    type FieldDefinition,
} from "@/constants/occasionFields";
import type { StructuredFormData } from "@/types/generator";

interface StructuredGeneratorFormProps {
    onGenerate: (data: StructuredFormData) => void;
    isLoading: boolean;
}

const StructuredGeneratorForm = ({ onGenerate, isLoading }: StructuredGeneratorFormProps) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState<Partial<StructuredFormData & { sub_type: BirthdaySubType }>>({
        occasion: "birthday",
        sub_type: "wishes",
        specific_fields: {},
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isPromptEditable, setIsPromptEditable] = useState(false);

    const updateField = (field: string, value: any) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };

    const updateSpecificField = (field: string, value: any) => {
        setFormData((prev) => ({
            ...prev,
            specific_fields: { ...prev.specific_fields, [field]: value },
        }));
        if (errors[field]) {
            setErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };

    const generatePromptPreview = () => {
        const subType = formData.sub_type || 'wishes';
        const title = formData.title || '';
        const theme = formData.theme?.replace(/\b\w/g, l => l.toUpperCase()) || 'Modern';
        const font = formData.font || 'sans';
        const language = formData.language || 'english';

        const promptParts = [
            `You are a professional web designer and frontend developer.`,
            `Create a visually attractive, single-page Birthday ${subType === 'wishes' ? 'Wishes' : 'Invitation'} website.`,
            ``,
            `Page Title: ${title}`,
            `Design Theme: ${theme}`,
            `Font Style: ${font === 'handwritten' ? 'Handwritten/Playful' : font === 'serif' ? 'Serif (Classic)' : 'Sans-serif (Clean)'}`,
            `Language: ${language.charAt(0).toUpperCase() + language.slice(1)}`,
            ``,
            `### Content Details`
        ];

        // Add common fields
        const excludeKeys = ['occasion', 'sub_type', 'email', 'theme', 'title', 'specific_fields', 'font', 'language', 'color', 'generatedPrompt'];
        for (const [key, value] of Object.entries(formData)) {
            if (!excludeKeys.includes(key) && value) {
                const readableKey = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                promptParts.push(`- ${readableKey}: ${value}`);
            }
        }

        // Add occasion-specific fields
        const specificFields = formData.specific_fields || {};
        if (Object.keys(specificFields).length > 0) {
            promptParts.push('');
            promptParts.push(`### Birthday-${subType === 'wishes' ? 'Wishes' : 'Invitation'} Details`);
            for (const [key, value] of Object.entries(specificFields)) {
                if (value && value !== 'undefined') {
                    const readableKey = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                    promptParts.push(`- ${readableKey}: ${value}`);
                }
            }
        }

        // Add design and technical requirements
        const goal = subType === 'wishes'
            ? "Create an emotional, heart-centered birthday wish page with expressive visuals."
            : "Create a clear, informative birthday invitation page where guests find event details easily.";

        promptParts.push(
            '',
            '### Design & Layout Instructions',
            `- Goal: ${goal}`,
            `- Use a ${theme.toLowerCase()} visual style suitable for a Birthday ${subType}.`,
            '- Follow this section order:',
            '  1. Hero section (celebratory headline + elegant subtitle)',
            subType === 'invitation' ? '  2. Event details (date, time, venue - bold labels)' : '  2. Emotional Message (centered, heart-touching)',
            '  3. Special section (soft neutral break / Story section)',
            '  4. Visual centerpiece (icon clusters with personal framing)',
            subType === 'invitation' ? '  5. RSVP (clear CTA + urgency cue)' : '  5. Warm Closure (Footer)',
            '- Use expressive gradients, balanced visual rhythm, and accessibility contrast.',
            '',
            '### Technical Requirements',
            '- Output ONLY valid HTML with Tailwind CSS utility classes.',
            '- Use semantic HTML5 elements.',
            '- Use ONLY Tailwind CSS utility classes - NO custom CSS or <style> tags.',
            '- STRICT: PROHIBITED: inventing font utility classes. Use inline style for custom script fonts.',
            '- Do NOT include explanations, markdown, or comments.',
            '- Do NOT include any JavaScript code.',
            '- The page must be fully responsive.'
        );

        return promptParts.join('\n');
    };

    const validateStep = (currentStep: number): boolean => {
        const newErrors: Record<string, string> = {};
        let isValid = true;

        if (currentStep === 1) {
            if (!formData.sub_type) {
                newErrors.sub_type = "Please select a style";
                isValid = false;
            }
        } else if (currentStep === 2) {
            if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
                newErrors.email = "Valid email is required";
                isValid = false;
            }
            COMMON_FIELDS.forEach((field) => {
                if (field.required && !formData[field.id as keyof StructuredFormData]) {
                    newErrors[field.id] = `${field.label} is required`;
                    isValid = false;
                }
            });
            // Show sub-type specific required fields for Step 2
            const currentFields = OCCASION_FIELDS[`birthday_${formData.sub_type}`] || [];
            // Assuming first 4 fields are Step 2 and rest are Step 3 for simplicity or tagging them
            currentFields.slice(0, 4).forEach(field => {
                if (field.required && !formData.specific_fields?.[field.id]) {
                    newErrors[field.id] = `${field.label} is required`;
                    isValid = false;
                }
            });
        } else if (currentStep === 3) {
            if (!formData.theme) {
                newErrors.theme = "Please select a theme";
                isValid = false;
            }
            const currentFields = OCCASION_FIELDS[`birthday_${formData.sub_type}`] || [];
            currentFields.slice(4).forEach(field => {
                if (field.required && !formData.specific_fields?.[field.id]) {
                    newErrors[field.id] = `${field.label} is required`;
                    isValid = false;
                }
            });
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleNext = async () => {
        if (validateStep(step)) {
            if (step === 3) {
                setIsPromptEditable(false);
                setStep((prev) => prev + 1);
                window.scrollTo({ top: 0, behavior: "smooth" });

                setFormData((prev) => ({ ...prev, generatedPrompt: 'Generating AI-optimized prompt...' }));

                try {
                    const { api } = await import('@/services/api');
                    const response = await api.pages.generatePrompt(formData);
                    setFormData((prev) => ({ ...prev, generatedPrompt: response.generated_prompt }));
                } catch (error) {
                    console.error('Failed to generate AI prompt:', error);
                    setFormData((prev) => ({
                        ...prev,
                        generatedPrompt: `❌ Error: ${error instanceof Error ? error.message : 'Failed to generate prompt'}.`
                    }));
                }
            } else {
                setStep((prev) => prev + 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
            }
        }
    };

    const handleBack = () => {
        setStep((prev) => prev - 1);
    };

    const handleSubmit = () => {
        if (validateStep(4)) {
            const finalData = {
                ...formData,
                prompt: formData.generatedPrompt || generatePromptPreview()
            } as StructuredFormData;
            onGenerate(finalData);
        }
    };

    const renderField = (field: FieldDefinition, value: any, onChange: (val: any) => void) => {
        if (field.type === "radio" && field.options) {
            return (
                <div key={field.id} className="space-y-3">
                    <Label className="text-sm font-semibold">{field.label} {field.required && <span className="text-destructive">*</span>}</Label>
                    <RadioGroup
                        value={value}
                        onValueChange={onChange}
                        className="grid grid-cols-2 gap-4"
                    >
                        {field.options.map((option) => (
                            <div key={option} className="flex items-center space-x-2 border border-border p-3 rounded-lg hover:bg-muted/50 cursor-pointer">
                                <RadioGroupItem value={option} id={`${field.id}-${option}`} />
                                <Label htmlFor={`${field.id}-${option}`} className="cursor-pointer font-normal w-full">{option}</Label>
                            </div>
                        ))}
                    </RadioGroup>
                    {errors[field.id] && (
                        <p className="text-xs text-destructive">{errors[field.id]}</p>
                    )}
                </div>
            );
        }

        return (
            <div key={field.id} className="space-y-2">
                <Label htmlFor={field.id} className="text-sm font-semibold">
                    {field.label} {field.required && <span className="text-destructive">*</span>}
                </Label>

                {field.type === "textarea" ? (
                    <Textarea
                        id={field.id}
                        placeholder={field.placeholder}
                        value={value || ""}
                        onChange={(e) => onChange(e.target.value)}
                        className={errors[field.id] ? "border-destructive focus-visible:ring-destructive" : ""}
                    />
                ) : field.type === "select" ? (
                    <Select value={value || ""} onValueChange={onChange}>
                        <SelectTrigger id={field.id} className={errors[field.id] ? "border-destructive" : ""}>
                            <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                        <SelectContent>
                            {field.options?.map((opt) => (
                                <SelectItem key={opt} value={opt}>
                                    {opt}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                ) : (
                    <Input
                        id={field.id}
                        type={field.type}
                        placeholder={field.placeholder}
                        value={value || ""}
                        onChange={(e) => onChange(e.target.value)}
                        className={errors[field.id] ? "border-destructive focus-visible:ring-destructive" : ""}
                    />
                )}

                {errors[field.id] && (
                    <p className="text-xs text-destructive">{errors[field.id]}</p>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-8">
            {/* Progress Indicator */}
            <div className="flex items-center justify-between px-2 mb-8 relative">
                {[1, 2, 3, 4].map((s) => (
                    <div key={s} className="flex flex-col items-center relative z-10">
                        <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 ${step >= s
                                ? "bg-primary text-primary-foreground shadow-lg scale-110"
                                : "bg-muted text-muted-foreground border-2 border-border"
                                }`}
                        >
                            {step > s ? <Check className="h-6 w-6" /> : s}
                        </div>
                        <span className="text-xs mt-2 font-medium text-muted-foreground hidden sm:block">
                            {s === 1 ? "Style" : s === 2 ? "Details" : s === 3 ? "Extras" : "Preview"}
                        </span>
                    </div>
                ))}
                {/* Connecting Line */}
                <div className="absolute left-0 right-0 top-5 h-[2px] bg-muted -z-0 mx-8 md:mx-16" />
                <div
                    className="absolute left-0 top-5 h-[2px] bg-primary transition-all duration-500 mx-8 md:mx-16 -z-0"
                    style={{ width: `${((step - 1) / 3) * 100}%` }}
                />
            </div>

            {step === 1 && (
                <div className="space-y-6 animate-fade-in">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">Choose Your Celebration Style</h2>
                        <p className="text-muted-foreground mt-2">What kind of birthday page are we creating today?</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {BIRTHDAY_SUBTYPES.map((sub) => (
                            <Card
                                key={sub.value}
                                className={`p-8 cursor-pointer transition-all duration-300 hover:shadow-2xl group flex flex-col items-center text-center space-y-4 border-2 ${formData.sub_type === sub.value
                                    ? "border-primary bg-primary/5 ring-4 ring-primary/10"
                                    : "border-border hover:border-primary/50"
                                    }`}
                                onClick={() => updateField("sub_type", sub.value)}
                            >
                                <div className={`p-4 rounded-2xl transition-colors ${formData.sub_type === sub.value ? 'bg-primary text-primary-foreground' : 'bg-muted group-hover:bg-primary/20 group-hover:text-primary'}`}>
                                    {sub.value === 'wishes' ? <MessageSquare className="h-10 w-10" /> : <Ticket className="h-10 w-10" />}
                                </div>
                                <h3 className="text-xl font-bold">{sub.label}</h3>
                                <p className="text-sm text-muted-foreground">{sub.description}</p>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="space-y-6 animate-fade-in">
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold">Essential Details</h2>
                        <p className="text-muted-foreground">The core information for your {formData.sub_type === 'wishes' ? 'wish page' : 'invitation'}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="email" className="text-sm font-semibold">Your Email <span className="text-destructive">*</span></Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="you@email.com"
                                value={formData.email || ""}
                                onChange={(e) => updateField("email", e.target.value)}
                                className={errors.email ? "border-destructive focus-visible:ring-destructive" : ""}
                            />
                            {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                        </div>

                        {COMMON_FIELDS.map((field) => (
                            <div key={field.id} className="md:col-span-2">
                                {renderField(field, formData[field.id as keyof StructuredFormData], (val) => updateField(field.id, val))}
                            </div>
                        ))}

                        {OCCASION_FIELDS[`birthday_${formData.sub_type}`].slice(0, 4).map((field) => (
                            <div key={field.id} className={field.type === 'textarea' ? "md:col-span-2" : ""}>
                                {renderField(
                                    field,
                                    formData.specific_fields?.[field.id],
                                    (val) => updateSpecificField(field.id, val)
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="space-y-6 animate-fade-in">
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold">Personal Touches & Design</h2>
                        <p className="text-muted-foreground">Make it look and feel exactly how you want</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-muted/30 p-8 rounded-2xl border border-border">
                        <div className="space-y-2">
                            <Label className="text-sm font-semibold">Theme <span className="text-destructive">*</span></Label>
                            <Select value={formData.theme || ""} onValueChange={(val) => updateField("theme", val)}>
                                <SelectTrigger className={errors.theme ? "border-destructive" : ""}>
                                    <SelectValue placeholder="Select Theme" />
                                </SelectTrigger>
                                <SelectContent>
                                    {DESIGN_PREFERENCES.themes.map((t) => (
                                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.theme && <p className="text-xs text-destructive">{errors.theme}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label className="text-sm font-semibold">Language</Label>
                            <Select value={formData.language || "english"} onValueChange={(val) => updateField("language", val)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Language" />
                                </SelectTrigger>
                                <SelectContent>
                                    {DESIGN_PREFERENCES.languages.map((l) => (
                                        <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-sm font-semibold">Font Style</Label>
                            <Select value={formData.font || "sans"} onValueChange={(val) => updateField("font", val)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Font" />
                                </SelectTrigger>
                                <SelectContent>
                                    {DESIGN_PREFERENCES.fonts.map((f) => (
                                        <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {OCCASION_FIELDS[`birthday_${formData.sub_type}`].slice(4).map((field) => (
                            <div key={field.id} className="md:col-span-2">
                                {renderField(
                                    field,
                                    formData.specific_fields?.[field.id],
                                    (val) => updateSpecificField(field.id, val)
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {step === 4 && (
                <div className="space-y-6 animate-fade-in">
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
                            <Eye className="h-6 w-6 text-primary" />
                            Review Birthday Spark Concept
                        </h2>
                        <p className="text-muted-foreground mt-2">
                            Our AI optimized this for a {formData.sub_type === 'wishes' ? 'touching wish' : 'clear invitation'}.
                        </p>
                    </div>

                    <Card className="p-6 bg-muted/40 border-2 border-primary/20 backdrop-blur-sm shadow-inner">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <Label className="text-base font-semibold">AI Generated Prompt</Label>
                                <Button
                                    variant={isPromptEditable ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setIsPromptEditable(!isPromptEditable)}
                                    className="gap-2"
                                >
                                    {isPromptEditable ? <Eye className="h-4 w-4" /> : <Edit className="h-4 w-4" />}
                                    {isPromptEditable ? "Lock & View" : "Quick Edit"}
                                </Button>
                            </div>

                            <Textarea
                                value={formData.generatedPrompt || ''}
                                onChange={(e) => updateField('generatedPrompt', e.target.value)}
                                readOnly={!isPromptEditable}
                                className={`min-h-[400px] font-mono text-sm shadow-sm transition-all duration-300 ${isPromptEditable
                                    ? 'bg-background border-primary ring-2 ring-primary/20'
                                    : 'bg-muted/50 cursor-default border-transparent'
                                    }`}
                            />
                        </div>
                    </Card>
                </div>
            )}

            {/* Navigation Actions */}
            <div className="flex items-center justify-between pt-8 border-t border-border mt-8">
                <Button variant="ghost" onClick={handleBack} disabled={isLoading || step === 1}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back
                </Button>

                <div className="flex gap-4">
                    {step < 4 ? (
                        <Button onClick={handleNext} className="px-10 h-12 text-base font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
                            {step === 3 ? 'Review Prompt' : 'Continue'} <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                    ) : (
                        <Button
                            onClick={handleSubmit}
                            variant="hero"
                            size="lg"
                            className="px-10 h-12 shadow-xl shadow-primary/30"
                            disabled={isLoading}
                        >
                            {isLoading ? "Baking your page..." : "Spark It! 🚀"}
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StructuredGeneratorForm;
