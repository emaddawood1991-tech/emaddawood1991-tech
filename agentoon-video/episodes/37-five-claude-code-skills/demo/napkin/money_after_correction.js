// amount is integer cents, e.g. 1250 -> "$12.50"
function formatPrice(cents) {
  const abs = Math.abs(cents);
  const dollars = Math.floor(abs / 100);
  const rem = String(abs % 100).padStart(2, '0');
  return `${cents < 0 ? '-' : ''}$${dollars}.${rem}`;
}

module.exports = { formatPrice };
