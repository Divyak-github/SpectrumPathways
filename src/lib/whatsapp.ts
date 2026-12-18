export const waLinkFor = (number: string, msg = 'Hi, I would like to enquire about support for my child.') =>
  `https://wa.me/${number}?text=${encodeURIComponent(msg)}`
