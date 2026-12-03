import { companyRepository } from "./company.repository";

export const companyService = {
  list: () => companyRepository.list(),
  get: (id: string) => companyRepository.get(id),
  create: (data: { name: string; website?: string; domain?: string; industry?: string }) => companyRepository.create(data),
  importMany: (companies: Array<{ name: string; website: string | null; segment: string }>) => companyRepository.importMany(companies),
};

