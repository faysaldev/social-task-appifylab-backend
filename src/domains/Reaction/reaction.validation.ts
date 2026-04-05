import Joi from "joi";

const toggleReactionValidation = Joi.object({
  targetType: Joi.string().valid("post", "comment").required(),
  targetId: Joi.string().required(),
  type: Joi.string()
    .valid("thumbs_up", "love", "care", "haha", "angry")
    .required(),
});

const reactionValidator = {
  toggleReactionValidation,
};

export default reactionValidator;
