import * as placeRepository from "../repository/place.repository.js";

export const getPlaces = async (filters) => {
  return await placeRepository.findPlaces(filters);
};

export const getPlaceById = async (id) => {
  const place = await placeRepository.findPlaceById(id);

  if (!place) {
    throw new Error("Place not found");
  }

  return place;
};