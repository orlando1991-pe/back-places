import * as placeRepository from "../repository/place.repository.js";

export const getPlaces = async (filters) => {
  const page = Number(filters.page) || 1;
  const limit = Number(filters.limit) || 8;

  return await placeRepository.findPlaces({
    search: filters.search,
    category: filters.category,
    page,
    limit
  });
};

export const getPlaceById = async (id) => {
  const place = await placeRepository.findPlaceById(id);

  if (!place) {
    throw new Error("Place not found");
  }

  return place;
};

export const getTrendingPlaces = async () => {

  return await placeRepository.findTrendingPlaces();

};