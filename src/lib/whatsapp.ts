export const DEFAULT_WHATSAPP_MESSAGE = "Hi, I would like to enquire about support for my child.\n\nChild's Name:\nAge:\n\n_Please do not include health information, medical details or reports in this message._"

export const waLinkFor = (number: string, msg = DEFAULT_WHATSAPP_MESSAGE) =>
  `https://wa.me/${number}?text=${encodeURIComponent(msg)}`
