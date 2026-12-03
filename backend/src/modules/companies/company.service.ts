import { companyRepository } from "./company.repository";

export const companyService = {
  list: () => companyRepository.list(),
  create: (data: { name: string; website?: string; domain?: string; industry?: string }) => companyRepository.create(data),
};

