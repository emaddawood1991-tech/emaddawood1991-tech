import moonlight from "./moonlight/preset.json";
import rain from "./rain/preset.json";
import fajr from "./fajr/preset.json";
import sunset from "./sunset/preset.json";
import cordobaP from "./cordoba/preset.json";
import gardens from "./gardens/preset.json";
import libraryP from "./library/preset.json";
import balconyP from "./balcony/preset.json";
import marketP from "./market/preset.json";
import { courtyard } from "./courtyard";
import { market } from "./market";
import { cordoba } from "./cordoba";
import { library } from "./library";
import { balcony } from "./balcony";
import type { Built, EnvSpec, Lighting } from "./types";

export const environments = { moonlight, rain, fajr, sunset, cordoba: cordobaP, gardens, library: libraryP, balcony: balconyP, market: marketP } as unknown as Record<string, EnvSpec>;
export const builders: Record<string, (s: EnvSpec, l: Lighting) => Built> = { courtyard, cordoba, library, balcony, market };
