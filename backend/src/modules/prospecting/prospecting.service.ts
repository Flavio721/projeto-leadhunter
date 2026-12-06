import { randomUUID } from "node:crypto";
import { env } from "../../config/env";
import { AppError } from "../../utils/AppError";
import type { SearchInput } from "./prospecting.schema";

const GOOGLE_PLACES_URL = "https://places.googleapis.com/v1/places:searchText";
const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.primaryTypeDisplayName",
  "places.formattedAddress",
  "places.addressComponents",
  "places.websiteUri",
  "places.nationalPhoneNumber",
  "places.googleMapsUri",
  "nextPageToken",
].join(",");

interface GooglePlace {
  id?: string;
  displayName?: { text?: string };
  primaryTypeDisplayName?: { text?: string };
  formattedAddress?: string;
  addressComponents?: Array<{ longText?: string; shortText?: string; types?: string[] }>;
  websiteUri?: string;
  nationalPhoneNumber?: string;
  googleMapsUri?: string;
}

interface GoogleTextSearchResponse {
  places?: GooglePlace[];
  nextPageToken?: string;
  error?: { message?: string; status?: string };
}

interface FoundPlace {
  name: string;
  segment: string;
  city: string;
  state: string;
  website: string | null;
  phone?: string;
  mapsUrl?: string;
  placeId?: string;
}

const searchHistory: Array<{
  id: string;
  date: string;
  query: SearchInput;
  status: "completed" | "empty";
  found: number;
  imported: number;
}> = [];

function normalize(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function component(place: GooglePlace, type: string): string | undefined {
  const part = place.addressComponents?.find((item) => item.types?.includes(type));
  return part?.longText ?? part?.shortText;
}

function mapPlace(place: GooglePlace, query: SearchInput): FoundPlace | null {
  const name = place.displayName?.text?.trim();
  if (!name) return null;

  const city = component(place, "locality")
    ?? component(place, "postal_town")
    ?? component(place, "administrative_area_level_2")
    ?? query.city?.trim()
    ?? "";
  const state = component(place, "administrative_area_level_1")?.toUpperCase() ?? query.state.toUpperCase();

  // Text Search pode retornar lugares próximos ou com endereço incompleto.
  // Descarta resultados fora dos filtros solicitados quando o Google informa a localização.
  if (state !== query.state.toUpperCase()) return null;
  if (query.city && !normalize(city).includes(normalize(query.city))) return null;

  return {
    name,
    segment: place.primaryTypeDisplayName?.text ?? query.segment,
    city,
    state,
    website: place.websiteUri ?? null,
    ...(place.nationalPhoneNumber ? { phone: place.nationalPhoneNumber } : {}),
    ...(place.googleMapsUri ? { mapsUrl: place.googleMapsUri } : {}),
    ...(place.id ? { placeId: place.id } : {}),
  };
}

async function searchGooglePlaces(query: SearchInput, limit: number): Promise<FoundPlace[]> {
  if (!env.GOOGLE_MAPS_API_KEY) {
    throw new AppError("Configure GOOGLE_MAPS_API_KEY no backend para usar a pesquisa do Google Maps.", 503);
  }

  const location = query.city?.trim()
    ? `${query.city.trim()}, ${query.state}, Brasil`
    : `${query.state}, Brasil`;
  const textQuery = `${query.segment.trim()} em ${location}`;
  const results: FoundPlace[] = [];
  const seen = new Set<string>();
  let pageToken: string | undefined;

  // Text Search (New) retorna no máximo 60 resultados em até três páginas.
  while (results.length < Math.min(limit, 60)) {
    const pageSize = Math.min(20, Math.min(limit, 60) - results.length);
    let response: Response;
    let payload: GoogleTextSearchResponse;
    try {
      response = await fetch(GOOGLE_PLACES_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": env.GOOGLE_MAPS_API_KEY,
          "X-Goog-FieldMask": FIELD_MASK,
        },
        body: JSON.stringify({
          textQuery,
          pageSize,
          regionCode: "BR",
          languageCode: "pt-BR",
          ...(pageToken ? { pageToken } : {}),
        }),
        signal: AbortSignal.timeout(15_000),
      });
      payload = await response.json() as GoogleTextSearchResponse;
    } catch (error) {
      console.error("Google Places Text Search request failed:", error);
      throw new AppError("Falha ao conectar com o Google Maps. Tente novamente em instantes.", 502);
    }
    if (!response.ok) {
      console.error("Google Places Text Search failed:", payload.error?.status ?? response.status, payload.error?.message);
      throw new AppError("Não foi possível pesquisar no Google Maps. Verifique a chave, o Places API (New) e o faturamento do projeto Google Cloud.", 502);
    }

    for (const place of payload.places ?? []) {
      const mapped = mapPlace(place, query);
      const uniqueKey = mapped?.placeId ?? mapped?.name;
      if (mapped && uniqueKey && !seen.has(uniqueKey)) {
        seen.add(uniqueKey);
        results.push(mapped);
      }
    }

    pageToken = payload.nextPageToken;
    if (!pageToken || !payload.places?.length) break;
  }

  return results;
}

export const prospectingService = {
  async search(query: SearchInput) {
    const requestedLimit = Number(query.limit);
    const limit = Math.min(Number.isInteger(requestedLimit) ? requestedLimit : 50, 60);
    const companies = await searchGooglePlaces(query, limit);
    const searchId = randomUUID();

    searchHistory.unshift({
      id: searchId,
      date: new Date().toISOString(),
      query,
      status: companies.length ? "completed" : "empty",
      found: companies.length,
      imported: 0,
    });

    return { searchId, found: companies.length, companies };
  },

  history() {
    return searchHistory.map((record) => ({ ...record, query: { ...record.query } }));
  },

  recordImport(searchId: string, imported: number) {
    const record = searchHistory.find((item) => item.id === searchId);
    if (record) record.imported += imported;
  },
};
