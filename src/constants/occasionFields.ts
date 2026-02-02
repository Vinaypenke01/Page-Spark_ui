export type OccasionType = "birthday";
export type BirthdaySubType = "wishes" | "invitation";

export interface FieldDefinition {
    id: string;
    label: string;
    type: "text" | "date" | "time" | "textarea" | "select" | "multiselect" | "switch" | "radio";
    options?: string[];
    placeholder?: string;
    required?: boolean;
}

export const BIRTHDAY_SUBTYPES = [
    { value: "wishes", label: "Birthday Wishes", description: "Emotional, heart-centered page with zero effort" },
    { value: "invitation", label: "Birthday Invitation", description: "Clear event details for your guests" },
];

export const OCCASIONS: { value: OccasionType; label: string }[] = [
    { value: "birthday", label: "Birthday" },
];

export const RELATIONSHIP_OPTIONS = ["Friend", "Brother", "Sister", "Partner", "Parent", "Bestie", "Colleague", "Other"];

export const WISHES_THEMES = ["Elegant", "Cute", "Fun", "Minimal"];

export const COMMON_FIELDS: FieldDefinition[] = [
    { id: "title", label: "Page Title", type: "text", placeholder: "e.g., Sarah's 21st Birthday", required: true },
    { id: "email", label: "Your Email", type: "text", placeholder: "you@email.com", required: true },
];

export const DESIGN_PREFERENCES = {
    themes: [
        { value: "minimal", label: "Minimal" },
        { value: "modern", label: "Modern" },
        { value: "elegant", label: "Elegant" },
        { value: "traditional", label: "Traditional" },
        { value: "fun", label: "Fun / Colorful" },
    ],
    fonts: [
        { value: "serif", label: "Serif (Classic)" },
        { value: "sans", label: "Sans (Clean)" },
        { value: "handwritten", label: "Handwritten (Playful)" },
    ],
    languages: [
        { value: "english", label: "English" },
        { value: "telugu", label: "Telugu" },
        { value: "mixed", label: "Mixed (English + Telugu)" },
    ],
};

export const OCCASION_FIELDS: Record<string, FieldDefinition[]> = {
    birthday_wishes: [
        { id: "birthday_person", label: "Who is the Birthday for?", type: "text", required: true },
        { id: "gender", label: "Gender of the Birthday Person?", type: "radio", options: ["Male", "Female", "Neutral"], required: true },
        { id: "age", label: "Age / Turning (Optional)", type: "text", placeholder: "e.g., 21st, Sweet 16" },
        { id: "relationship", label: "Your relationship with them", type: "radio", options: RELATIONSHIP_OPTIONS, required: true },
        { id: "message", label: "Birthday Message", type: "textarea", placeholder: "Write a few lines from your heart...", required: true },
        { id: "from_name", label: "From Name(s)", type: "text", placeholder: "Who is sending this?", required: true },
        { id: "wishes_theme", label: "Look & Feel", type: "radio", options: WISHES_THEMES, required: true },
        { id: "description", label: "Extra Details / Description", type: "textarea", placeholder: "Any other details..." },
    ],
    birthday_invitation: [
        { id: "birthday_person", label: "Whose Birthday?", type: "text", required: true },
        { id: "age", label: "Age Turning (Optional)", type: "text", placeholder: "e.g., 21st" },
        { id: "date", label: "Event Date", type: "date", required: true },
        { id: "time", label: "Event Time", type: "time", required: true },
        { id: "location", label: "Venue Name or Address", type: "text", placeholder: "Where's the party?", required: true },
        { id: "invitation_message", label: "Short Invitation Message", type: "textarea", placeholder: "Join us to celebrate...", required: true },
        { id: "theme", label: "Theme", type: "radio", options: ["Modern", "Elegant", "Fun", "Minimal"], required: true },
        { id: "font", label: "Font Style", type: "radio", options: ["Serif (Classic)", "Sans (Clean)", "Handwritten"], required: true },
    ],
};
