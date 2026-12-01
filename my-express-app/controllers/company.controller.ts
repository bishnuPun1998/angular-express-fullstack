// The controller reads the request, calls the service, and returns the HTTP response.

import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import * as companyService from "../services/company.service";

export const getCompanies = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const companies = await companyService.getCompanies();
    res.json(companies);
  } catch (error) {
    next(error);
  }
};

export const getCompanyById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid company ID" });
    }

    const company = await companyService.getCompany(req.params.id);

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    return res.json(company);
  } catch (error) {
    next(error);
  }
};

export const createCompany = async (
  req: Request,
  res: Response,
  next: NextFunction, 
) => {
  try {
    const { name, email, phone, website, industry, address, status } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({
        message: "A valid company name and email are required",
      });
    }

    if (status !== undefined && !["active", "inactive"].includes(status)) {
      return res.status(400).json({
        message: "Status must be active or inactive",
      });
    }

    const company = await companyService.createCompany({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone,
      website,
      industry,
      address,
      status,
    });

    return res.status(201).json({
      message: "Company created successfully",
      data: company,
    });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return res.status(409).json({
        message: "A company with this email already exists",
      });
    }

    next(error);
  }
};

export const updateCompany = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid company ID" });
    }

    const allowedFields = [
      "name",
      "email",
      "phone",
      "website",
      "industry",
      "address",
      "status",
    ];

    const updates: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (
      "name" in updates &&
      (typeof updates.name !== "string" || !updates.name.trim())
    ) {
      return res.status(400).json({ message: "Invalid company name" });
    }

    if (
      "email" in updates &&
      (typeof updates.email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email))
    ) {
      return res.status(400).json({ message: "Invalid email" });
    }

    if (
      "status" in updates &&
      !["active", "inactive"].includes(String(updates.status))
    ) {
      return res.status(400).json({ message: "Invalid status" });
    }

    if ("name" in updates) {
      updates.name = (updates.name as string).trim();
    }

    if ("email" in updates) {
      updates.email = (updates.email as string).trim().toLowerCase();
    }

    const company = await companyService.updateCompany(req.params.id, updates);

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    return res.json({
      message: "Company updated successfully",
      data: company,
    });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return res.status(409).json({
        message: "A company with this email already exists",
      });
    }

    next(error);
  }
};

export const deleteCompany = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid company ID" });
    }

    const company = await companyService.deleteCompany(req.params.id);

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    return res.json({ message: "Company deleted successfully" });
  } catch (error) {
    next(error);
  }
};
