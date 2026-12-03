import type { NextFunction, Request, Response } from "express";
import type { Model, PopulateOptions } from "mongoose";
import type { PaginationDetails } from "../types/express.js";

export const queryHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const filter = req.query.filter as Record<string, unknown> | undefined;
  const search = req.query.search as Record<string, unknown> | undefined;
  const sort = req.query.sort as
    | Record<string, 1 | -1 | "asc" | "desc">
    | string
    | undefined;

  let limit = Number(req.query.limit);
  limit = limit > 0 ? limit : Number(process.env.PAGE_SIZE) || 10;

  let page = Number(req.query.page);
  page = page > 0 ? page - 1 : 0;

  let skip = Number(req.query.skip);
  skip = skip > 0 ? skip : page * limit;

  res.getModelList = async <T>(
    ModelCtor: Model<T>,
    customFilter: Record<string, unknown> = {},
    populate:
      | string
      | string[]
      | PopulateOptions
      | PopulateOptions[]
      | null = null,
  ): Promise<T[]> => {
    let query = ModelCtor.find({
      ...(filter ?? {}),
      ...(search ?? {}),
      ...customFilter,
    });

    if (sort) {
      query = query.sort(sort as never);
    }
    query = query.skip(skip).limit(limit);
    if (populate) {
      query = query.populate(populate as never);
    }
    return await query;
  };

  res.getModelListDetails = async <T>(
    ModelCtor: Model<T>,
    customFilter: Record<string, unknown> = {},
  ): Promise<PaginationDetails> => {
    const data = await ModelCtor.find({
      ...(filter ?? {}),
      ...(search ?? {}),
      ...customFilter,
    });

    const totalPages = Math.ceil(data.length / limit);
    const details: PaginationDetails = {
      filter,
      search,
      sort,
      skip,
      limit,
      page,
      pages: {
        previous_page: page > 0 ? page : false,
        current_page: page + 1,
        next_page: page + 2,
        total_pages: totalPages,
      },
      totalRecords: data.length,
    };

    if (details.pages) {
      const nextPage = details.pages.next_page;
      details.pages.next_page =
        typeof nextPage === "number" && nextPage > details.pages.total_pages
          ? false
          : nextPage;
    }
    if (details.totalRecords <= limit) {
      details.pages = false;
    }
    return details;
  };

  next();
};
