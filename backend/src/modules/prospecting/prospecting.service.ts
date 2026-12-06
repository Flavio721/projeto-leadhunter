import { randomUUID } from "node:crypto";
import type { SearchInput } from "./prospecting.schema";

interface DemoCompany {
  name: string;
  cnpj: string;
  segment: string;
  city: string;
  state: string;
  cnae: string;
  website: string | null;
}

/**
 * Catálogo local para testar a API sem pagar nem depender de um provedor externo.
 * Os dados abaixo são inventados e não representam empresas reais.
 */
const demoCompanies: DemoCompany[] = [
  { name: "Café Aurora (demo)", cnpj: "00.000.001/0001-00", segment: "Restaurante", city: "Campinas", state: "SP", cnae: "5611-2/01", website: "https://cafe-aurora.example" },
  { name: "Sabor da Praça (demo)", cnpj: "00.000.002/0001-00", segment: "Restaurante", city: "São Paulo", state: "SP", cnae: "5611-2/01", website: null },
  { name: "Bistrô Horizonte (demo)", cnpj: "00.000.003/0001-00", segment: "Restaurante", city: "Curitiba", state: "PR", cnae: "5611-2/01", website: "https://bistro-horizonte.example" },
  { name: "Clínica Bem Viver (demo)", cnpj: "00.000.004/0001-00", segment: "Clínica odontológica", city: "Campinas", state: "SP", cnae: "8630-5/04", website: "https://bem-viver.example" },
  { name: "Odonto Central (demo)", cnpj: "00.000.005/0001-00", segment: "Clínica odontológica", city: "Recife", state: "PE", cnae: "8630-5/04", website: null },
  { name: "Pet Amigo (demo)", cnpj: "00.000.006/0001-00", segment: "Pet shop", city: "Belo Horizonte", state: "MG", cnae: "4789-0/04", website: "https://pet-amigo.example" },
  { name: "Mundo Animal (demo)", cnpj: "00.000.007/0001-00", segment: "Pet shop", city: "São Paulo", state: "SP", cnae: "4789-0/04", website: null },
  { name: "Estação Fitness (demo)", cnpj: "00.000.008/0001-00", segment: "Academia", city: "Rio de Janeiro", state: "RJ", cnae: "9313-1/00", website: "https://estacao-fitness.example" },
  { name: "Movimento Academia (demo)", cnpj: "00.000.009/0001-00", segment: "Academia", city: "Curitiba", state: "PR", cnae: "9313-1/00", website: null },
  { name: "Oficina Rota 10 (demo)", cnpj: "00.000.010/0001-00", segment: "Oficina mecânica", city: "Porto Alegre", state: "RS", cnae: "4520-0/01", website: "https://rota10.example" },
  { name: "Auto Center Sul (demo)", cnpj: "00.000.011/0001-00", segment: "Oficina mecânica", city: "Curitiba", state: "PR", cnae: "4520-0/01", website: null },
  { name: "Escritório Legal (demo)", cnpj: "00.000.012/0001-00", segment: "Escritório de advocacia", city: "Salvador", state: "BA", cnae: "6911-7/01", website: "https://escritorio-legal.example" },
];

/** Histórico em memória: será limpo quando o servidor reiniciar. */
const searchHistory: Array<{
  id: string;
  date: string;
  query: SearchInput;
  status: "completed" | "empty";
  found: number;
  imported: number;
}> = [];

/** Ignora maiúsculas e acentos para deixar os filtros da demo mais fáceis de testar. */
function normalize(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export const prospectingService = {
  search(query: SearchInput) {
    // O middleware valida com Zod, mas não substitui req.body pelo valor transformado.
    // Por isso, aplicamos aqui o uppercase e o limite padrão também.
    const state = query.state.trim().toUpperCase();
    const requestedLimit = Number(query.limit);
    const limit = Number.isInteger(requestedLimit) ? requestedLimit : 50;
    const cnaeFilter = query.cnae?.trim();
    const matches = demoCompanies.filter((company) => {
      const matchesSegment = normalize(company.segment).includes(normalize(query.segment));
      const matchesState = company.state === state;
      const matchesCity = !query.city || normalize(company.city).includes(normalize(query.city));
      const matchesCnae = !cnaeFilter || company.cnae.includes(cnaeFilter);
      return matchesSegment && matchesState && matchesCity && matchesCnae;
    }).slice(0, limit);

    const searchId = randomUUID();
    searchHistory.unshift({
      id: searchId,
      date: new Date().toISOString(),
      query,
      status: matches.length ? "completed" : "empty",
      found: matches.length,
      imported: 0,
    });

    // O CNAE serve para filtrar, mas não faz parte do contrato de resposta do frontend.
    const companies = matches.map(({ cnae: _cnae, ...company }) => company);
    return { searchId, found: companies.length, companies };
  },

  history() {
    // Devolve cópias para impedir que uma alteração no chamador mude o histórico interno.
    return searchHistory.map((record) => ({ ...record, query: { ...record.query } }));
  },

  recordImport(searchId: string, imported: number) {
    const record = searchHistory.find((item) => item.id === searchId);
    if (record) record.imported += imported;
  },
};
