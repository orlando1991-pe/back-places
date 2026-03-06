import * as placeService from "../services/place.service.js";

export const getPlaces = async (req, res) => {
  try {
    const result = await placeService.getPlaces(req.query);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getPlaceById = async (req, res) => {
  try {
    const place = await placeService.getPlaceById(req.params.id);
    res.json(place);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
};

export const getTrendingPlaces = async (req, res) => {
  try {

    const places = await placeService.getTrendingPlaces();

    res.json({
      data: places
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};