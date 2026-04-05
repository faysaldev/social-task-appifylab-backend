import Joi from "joi";

const addCommentValidation = Joi.object({
  text: Joi.string().min(1).max(2000).required(),
});

const commentValidator = {
  addCommentValidation,
};

export default commentValidator;
