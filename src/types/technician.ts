import type { ServiceCategory } from ".";

export interface ApiAddress {
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface ApiCompany {
  name: string;
  department: string;
  title: string;
}

export interface DummyUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  image: string;
  address: ApiAddress;
  company: ApiCompany;
}

export interface ApiUsersResponse {
  users: DummyUser[];
  total: number;
  skip: number;
  limit: number;
}

export interface Technician {
  id: number;
  name: string;
  email: string;
  phone: string;
  image: string;
  company: string;
  city: string;
  country: string;
  specialization: ServiceCategory;
  rating: number;
  completedJobs: number;
  experienceYears: number;
  available: boolean;
}

export interface TechnicianStats {
  total: number;
  available: number;
  favorites: number;
}
