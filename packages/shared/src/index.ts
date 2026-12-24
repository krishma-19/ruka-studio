export type Genre = "fantasy" | "romance" | "mystery" | "sci-fi" | "horror" | "action" | "comedy" | "drama" | "anime";
export type ShowStatus = "draft" | "in-production" | "completed" | "published" | "archived";
export interface Character { id: string; name: string; role: string; description: string; visualPrompt: string; voiceNotes: string; createdAt: string; }
export interface Episode { id: string; season: number; number: number; title: string; synopsis: string; script: string; status: "outline" | "scripted" | "produced"; createdAt: string; }
export interface Show { id: string; title: string; logline: string; synopsis: string; genre: Genre; visualStyle: string; language: string; status: ShowStatus; characters: Character[]; episodes: Episode[]; createdAt: string; updatedAt: string; }
export interface CreateShowInput { title: string; logline?: string; synopsis?: string; genre?: Genre; visualStyle?: string; language?: string; }
