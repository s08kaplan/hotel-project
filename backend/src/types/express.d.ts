// src/types/express.d.ts
import type { Model, PopulateOptions } from "mongoose";

export interface AuthUserPayload {
  _id: string;
  id?: string;
  username: string;
  email: string;
  isActive: boolean;
  isAdmin: boolean;
  isStaff: boolean;
}

export interface PaginationDetails {
  filter: Record<string, unknown> | undefined;
  search: Record<string, unknown> | undefined;
  sort: Record<string, 1 | -1 | "asc" | "desc"> | string | undefined;
  skip: number;
  limit: number;
  page: number;
  pages:
    | false
    | {
        previous_page: number | false;
        current_page: number;
        next_page: number | false;
        total_pages: number;
      };
  totalRecords: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUserPayload | false;
    }

    interface Response {
      errorStatusCode?: number;
      getModelList: <T>(
        Model: Model<T>,
        customFilter?: Record<string, unknown>,
        populate?: string | string[] | PopulateOptions | PopulateOptions[] | null
      ) => Promise<T[]>;
      getModelListDetails: <T>(
        Model: Model<T>,
        customFilter?: Record<string, unknown>
      ) => Promise<PaginationDetails>;
    }
  }
}