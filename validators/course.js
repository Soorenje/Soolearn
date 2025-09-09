const Validator = require("fastest-validator");

const v = new Validator();

const schema = {
  name: { type: "string", min: 3, max: 255 },
  description: { type: "string" },
  support: { type: "string" },
  href: { type: "string" },
  price: { type: "number" },
  status: { type: "string" },
  discount: { type: "number" },
  categoryID: { type: "string" },
  $$strict: true
};

const check = v.compile(schema);

module.exports = check;