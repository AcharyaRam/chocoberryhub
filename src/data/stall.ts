/**
 * Where, when and who. From the printed menus, confirmed by the owner on
 * 27 December 2026. The only place these details live.
 */
export const stall = {
  address: "Trident Complex, Racecourse, Vadodara",
  hours: "Open 10 PM to 3 AM",
  instagram: "chocoberry_hub",
  /** The 14 digits on the certificate. The footer shows it once filled in. */
  fssai: "",
  makers: [
    { name: "Krupa Desai", phone: "7567982057" },
    { name: "Divyesh Thakkar", phone: "6354109267" },
  ],
};

export const instagramUrl = `https://www.instagram.com/${stall.instagram}/`;

/** Opens a map search for the address, in the visitor's own maps app. */
export const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(stall.address)}`;

export const callUrl = (phone: string) => `tel:+91${phone}`;

/** 75679 82057, the way Indian mobile numbers are read out. */
export const spokenPhone = (phone: string) => `${phone.slice(0, 5)} ${phone.slice(5)}`;

/** Krupa takes the website's orders. Chosen by the owner, 27 December 2026. */
export const orders = { name: "Krupa", phone: stall.makers[0].phone };

/** Opens a chat with the message already typed. The customer still presses send. */
export const whatsappUrl = (message: string) =>
  `https://wa.me/91${orders.phone}?text=${encodeURIComponent(message)}`;
