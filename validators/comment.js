const Validator = require("fastest-validator")

const v = new Validator();

const schema = {
  body: { type: "string", max: 255 },
  course: { type: "string" },
  score: { type: "string" },
  $$strict: true
};

const check = v.compile(schema);

module.exports = check;