const Validator = require("fastest-validator");

const v = new Validator();

const schema = {
  price: { type: "number" },
  $$strict: true,
};

const check = v.compile(schema);

module.exports = check;
