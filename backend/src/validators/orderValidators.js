import { body } from "express-validator";

const locationRules = (field) => [
  body(`${field}.address`).trim().notEmpty().withMessage(`${field} address is required`),
  body(`${field}.lat`).isNumeric().withMessage(`${field} latitude is required`),
  body(`${field}.lng`).isNumeric().withMessage(`${field} longitude is required`)
];

export const orderRules = [
  ...locationRules("pickupLocation"),
  ...locationRules("dropLocation"),
  body("packageDetails.description").trim().notEmpty().withMessage("Package description is required"),
  body("priority").optional().isIn(["Low", "Normal", "High", "Urgent"])
];
