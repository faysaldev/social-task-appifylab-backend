import Joi from "joi";

const updateProfileValidation = Joi.object({
  firstName: Joi.string().min(2).max(50),
  lastName: Joi.string().min(2).max(50),
  bio: Joi.string().max(500).allow(""),
  workAt: Joi.string().max(100).allow(""),
  position: Joi.string().max(100).allow(""),
  currentCity: Joi.string().max(100).allow(""),
  hometown: Joi.string().max(100).allow(""),
  relationshipStatus: Joi.string().valid(
    "",
    "single",
    "in_a_relationship",
    "engaged",
    "married",
    "divorced",
    "widowed",
    "complicated"
  ),
});

const userValidator = {
  updateProfileValidation,
};

export default userValidator;
