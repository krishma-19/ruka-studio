import { randomUUID } from "node:crypto";
import type { Character, CreateShowInput, Episode, Show } from "@nebula/shared";
const shows = new Map<string, Show>();
const now = () => new Date().toISOString();
export const listShows = () => [...shows.values()].sort((a,b) => b.updatedAt.localeCompare(a.updatedAt));
export const getShow = (id: string) => shows.get(id);
export function createShow(input: CreateShowInput): Show {
  const stamp = now();
  const show: Show = { id: randomUUID(), title: input.title.trim(), logline: input.logline ?? "", synopsis: input.synopsis ?? "", genre: input.genre ?? "fantasy", visualStyle: input.visualStyle ?? "Cinematic 3D anime", language: input.language ?? "English", status: "draft", characters: [], episodes: [], createdAt: stamp, updatedAt: stamp };
  shows.set(show.id, show); return show;
}
export function addCharacter(showId: string, input: Omit<Character,"id"|"createdAt">): Character {
  const show = shows.get(showId); if (!show) throw new Error("Show not found");
  const character: Character = { ...input, id: randomUUID(), createdAt: now() }; show.characters.push(character); show.updatedAt = now(); return character;
}
export function createEpisode(showId: string, input: Pick<Episode,"season"|"number"|"title"|"synopsis">): Episode {
  const show = shows.get(showId); if (!show) throw new Error("Show not found");
  if (show.episodes.some(e => e.season === input.season && e.number === input.number)) throw new Error("Episode number already exists in this season");
  const episode: Episode = { ...input, id: randomUUID(), script: "", status: "outline", createdAt: now() }; show.episodes.push(episode); show.updatedAt = now(); return episode;
}
