
// The repository is responsible for database operations.
import Company, { ICompany } from "../models/company.model";

export const findAll = () => {
    return Company.find().sort({ createdAt: -1});
};

export const findById = (id: string) => {
  return Company.findById(id);
};

export const create = (data: Partial<ICompany>) => {
  return Company.create(data);
};

export const updateById = (
  id: string,
  data: Partial<ICompany>
) => {
  return Company.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true
  });
};

export const deleteById = (id: string) => {
  return Company.findByIdAndDelete(id);
};
