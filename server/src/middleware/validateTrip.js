/**
 * validateTrip middleware
 * Runs basic field presence checks before the controller handles a POST /api/trips request.
 * Returns 400 immediately if required fields are missing.
 */
export function validateTrip(req, res, next) {
  const { source, destination, vehicle_id, driver_id, cargo_weight, planned_distance } = req.body;

  const errors = [];
  if (!source || source.trim() === '') errors.push('source is required');
  if (!destination || destination.trim() === '') errors.push('destination is required');
  if (!vehicle_id) errors.push('vehicle_id is required');
  if (!driver_id) errors.push('driver_id is required');
  if (cargo_weight === undefined || cargo_weight === null || cargo_weight === '') {
    errors.push('cargo_weight is required');
  } else if (Number(cargo_weight) <= 0) {
    errors.push('cargo_weight must be a positive number');
  }
  if (planned_distance === undefined || planned_distance === null || planned_distance === '') {
    errors.push('planned_distance is required');
  } else if (Number(planned_distance) <= 0) {
    errors.push('planned_distance must be a positive number');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
}
