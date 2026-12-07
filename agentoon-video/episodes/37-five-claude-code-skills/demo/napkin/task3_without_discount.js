/** Returns price after applying a percentage discount, e.g. applyDiscount(100, 15) -> 85. */
function applyDiscount(price, percent) {
  return price * (1 - percent / 100);
}

module.exports = { applyDiscount };
