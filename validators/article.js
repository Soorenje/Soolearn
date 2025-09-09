const Validator = require("fastest-validator");

const v = new Validator();

const schema = {
  title: { type: "string", min: 3, max: 100 },
  description: { type: "string", min: 3, max: 255 },
  body: { type: "string", min: 3 },
  href: { type: "string", min: 3 },
  categoryID: { type: "string" },
  $$strict: true,
};

const check = v.compile(schema)

module.exports = check