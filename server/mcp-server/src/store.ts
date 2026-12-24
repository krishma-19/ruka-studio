import dotenv from "dotenv";
import { randomUUID } from "node:crypto";
import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { Character, CreateShowInput, Episode, Show } from "@nebula/shared";

dotenv.config({ path: process.env.DOTENV_CONFIG_PATH ?? resolve(process.cwd(), "../../.env") });
const dbFile = resolve(process.env.NEBULA_DB_PATH ?? "../../data/nebula.sqlite");
mkdirSync(dirname(dbFile), { recursive: true });
const db = new Database(dbFile);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.exec(`
CREATE TABLE IF NOT EXISTS shows (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, logline TEXT NOT NULL DEFAULT '', synopsis TEXT NOT NULL DEFAULT '',
 genre TEXT NOT NULL, visual_style TEXT NOT NULL, language TEXT NOT NULL, status TEXT NOT NULL,
 created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS characters (
 id TEXT PRIMARY KEY, show_id TEXT NOT NULL REFERENCES shows(id) ON DELETE CASCADE,
 name TEXT NOT NULL, role TEXT NOT NULL, description TEXT NOT NULL, visual_prompt TEXT NOT NULL,
 voice_notes TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS episodes (
 id TEXT PRIMARY KEY, show_id TEXT NOT NULL REFERENCES shows(id) ON DELETE CASCADE,
 season INTEGER NOT NULL, number INTEGER NOT NULL, title TEXT NOT NULL, synopsis TEXT NOT NULL DEFAULT '',
 script TEXT NOT NULL DEFAULT '', status TEXT NOT NULL, created_at TEXT NOT NULL,
 UNIQUE(show_id, season, number)
);
CREATE INDEX IF NOT EXISTS idx_shows_updated ON shows(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_characters_show ON characters(show_id);
CREATE INDEX IF NOT EXISTS idx_episodes_show ON episodes(show_id, season, number);
CREATE TABLE IF NOT EXISTS skills (id TEXT PRIMARY KEY,name TEXT NOT NULL UNIQUE,description TEXT NOT NULL,category TEXT NOT NULL,instructions TEXT NOT NULL,source_file TEXT NOT NULL,enabled INTEGER NOT NULL DEFAULT 1,installed_at TEXT NOT NULL);
`);
const now = () => new Date().toISOString();
const showRows = db.prepare("SELECT * FROM shows ORDER BY updated_at DESC");
const characterRows = db.prepare("SELECT * FROM characters WHERE show_id = ? ORDER BY created_at");
const episodeRows = db.prepare("SELECT * FROM episodes WHERE show_id = ? ORDER BY season, number");
function mapCharacter(r: any): Character { return { id:r.id, name:r.name, role:r.role, description:r.description, visualPrompt:r.visual_prompt, voiceNotes:r.voice_notes, createdAt:r.created_at }; }
function mapEpisode(r: any): Episode { return { id:r.id, season:r.season, number:r.number, title:r.title, synopsis:r.synopsis, script:r.script, status:r.status, createdAt:r.created_at }; }
function hydrate(r: any): Show { return { id:r.id, title:r.title, logline:r.logline, synopsis:r.synopsis, genre:r.genre, visualStyle:r.visual_style, language:r.language, status:r.status, createdAt:r.created_at, updatedAt:r.updated_at, characters:(characterRows.all(r.id) as any[]).map(mapCharacter), episodes:(episodeRows.all(r.id) as any[]).map(mapEpisode) }; }
export const listShows = (): Show[] => (showRows.all() as any[]).map(hydrate);
export const getShow = (id: string): Show | undefined => { const row=db.prepare("SELECT * FROM shows WHERE id=?").get(id) as any; return row ? hydrate(row) : undefined; };
export function createShow(input: CreateShowInput): Show {
 const stamp=now(), id=randomUUID();
 db.prepare("INSERT INTO shows(id,title,logline,synopsis,genre,visual_style,language,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)").run(id,input.title.trim(),input.logline??"",input.synopsis??"",input.genre??"fantasy",input.visualStyle??"Cinematic 3D anime",input.language??"English","draft",stamp,stamp);
 return getShow(id)!;
}
export function addCharacter(showId:string,input:Omit<Character,"id"|"createdAt">):Character {
 if(!getShow(showId)) throw new Error("Show not found"); const character:Character={...input,id:randomUUID(),createdAt:now()};
 db.prepare("INSERT INTO characters(id,show_id,name,role,description,visual_prompt,voice_notes,created_at) VALUES(?,?,?,?,?,?,?,?)").run(character.id,showId,character.name,character.role,character.description,character.visualPrompt,character.voiceNotes,character.createdAt);
 db.prepare("UPDATE shows SET updated_at=? WHERE id=?").run(now(),showId); return character;
}
export function createEpisode(showId:string,input:Pick<Episode,"season"|"number"|"title"|"synopsis">):Episode {
 if(!getShow(showId)) throw new Error("Show not found"); const episode:Episode={...input,id:randomUUID(),script:"",status:"outline",createdAt:now()};
 try { db.prepare("INSERT INTO episodes(id,show_id,season,number,title,synopsis,script,status,created_at) VALUES(?,?,?,?,?,?,?,?,?)").run(episode.id,showId,episode.season,episode.number,episode.title,episode.synopsis,episode.script,episode.status,episode.createdAt); }
 catch(e) { if(String(e).includes("UNIQUE")) throw new Error("Episode number already exists in this season"); throw e; }
 db.prepare("UPDATE shows SET updated_at=? WHERE id=?").run(now(),showId); return episode;
}
export function closeStore(){ db.close(); }

export function listSkills(){return db.prepare("SELECT id,name,description,category,source_file AS sourceFile,enabled,installed_at AS installedAt FROM skills ORDER BY category,name").all().map((r:any)=>({...r,enabled:Boolean(r.enabled)}));}
export function installSkill(s:{name:string;description:string;category:string;instructions:string;sourceFile:string}){const id=randomUUID(),stamp=now();db.prepare("INSERT INTO skills(id,name,description,category,instructions,source_file,enabled,installed_at) VALUES(?,?,?,?,?,?,1,?) ON CONFLICT(name) DO UPDATE SET description=excluded.description,category=excluded.category,instructions=excluded.instructions,source_file=excluded.source_file,enabled=1,installed_at=excluded.installed_at").run(id,s.name,s.description,s.category,s.instructions,s.sourceFile,stamp);return db.prepare("SELECT id,name,description,category,source_file AS sourceFile,enabled,installed_at AS installedAt FROM skills WHERE name=?").get(s.name);}
export function setSkillEnabled(id:string,enabled:boolean){db.prepare("UPDATE skills SET enabled=? WHERE id=?").run(enabled?1:0,id);return db.prepare("SELECT id,name,description,category,source_file AS sourceFile,enabled,installed_at AS installedAt FROM skills WHERE id=?").get(id);}
export function deleteSkill(id:string){return db.prepare("DELETE FROM skills WHERE id=?").run(id).changes>0;}
