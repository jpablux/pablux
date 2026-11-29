// Pablux — site settings. Empty values hide the matching link or feature.
window.SITE = {
  nome: "Pablux",

  whatsapp: {
    numero: "50256954246", // digits only, with country code
    mensagem: "Hi Pablo! I came across your portfolio and would love to connect with you about a potential opportunity.",
  },

  contato: {
    email: "mail@jpabloestrada.com",
    // Optional: Web3Forms access key (https://web3forms.com). If empty, FormSubmit is used.
    web3formsChave: "",
    assunto: "New contact from the Pablux portfolio",
  },

  // Fill these in when ready. Empty = the link/button stays hidden.
  links: {
    linkedin: "",   // e.g. "https://www.linkedin.com/in/your-profile/"
    github: "",     // e.g. "https://github.com/your-user"
    curriculo: "",  // e.g. "assets/pablo-estrada-resume.pdf"
    foto: "",       // e.g. "assets/img/pablo.webp" (professional photo for About)
  },

  // Real project screenshots shown on the floating devices in "Selected Missions".
  // Empty = the screen says "Screenshot coming soon". Never use invented interfaces here.
  // desktop: ~1600x1000 (16:10) · mobile: ~780x1640 (9:19)
  capturas: {
    "ecommerce-ux-analytics":  { desktop: "", mobile: "" }, // e.g. "assets/shots/ecommerce-desktop.webp"
    "multibrand-ecosystem":    { desktop: "", mobile: "" },
    "pdp-optimization":        { desktop: "", mobile: "" },
    "segmentation-automation": { desktop: "", mobile: "" },
    "design-resource-hub":     { desktop: "", mobile: "" },
  },

  // Analytics only load after the visitor accepts the privacy notice.
  analytics: {
    ga4: "",     // e.g. "G-XXXXXXXXXX"
    clarity: "", // e.g. "abcd1234ef"
  },

  frames: {
    total: 160, // value printed by fatiar_frames.sh
    desktop: "assets/hero/cinematic-sequence/desktop/f_{n}.webp",
    mobile: "assets/hero/cinematic-sequence/mobile/f_{n}.webp",
  },
};
