// The service contains business logic and calls the repository.


import * as companyRepository from "../repositories/company.repository";
import { ICompany } from "../models/company.model";

export const getCompanies = () => {
  return companyRepository.findAll();
};

export const getCompany = async (id: string) => {
  return companyRepository.findById(id);
};

export const createCompany = (data: Partial<ICompany>) => {
  return companyRepository.create(data);
};

export const updateCompany = (
  id: string,
  data: Partial<ICompany>
) => {
  return companyRepository.updateById(id, data);
};

export const deleteCompany = (id: string) => {
  return companyRepository.deleteById(id);
};
 