import Joi from "joi";

const createPostValidation = Joi.object({
  text: Joi.string().max(5000).allow(""),
  visibility: Joi.string().valid("public", "private").default("public"),
});

const sharePostValidation = Joi.object({
  text: Joi.string().max(5000).allow(""),
});

const postValidator = {
  createPostValidation,
  sharePostValidation,
};

export default postValidator;
