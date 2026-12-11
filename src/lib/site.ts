// Contact details used across the page. Fill these in for a real photographer; while WHATSAPP is empty,
// WhatsApp links point to the contact section instead of a made-up number.
export const SITE = {
  name: "Âmbar Fotografia",
  city: "Curitiba, PR",
  whatsapp: "", // digits only, with country and area code, e.g. "55419XXXXXXXX"
  email: "contato@ambar.foto.example",
  instagram: "",
};

export const whatsappHref = (text = "Olá! Vim pelo site e queria saber sobre disponibilidade.") =>
  SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}` : "#contato";
