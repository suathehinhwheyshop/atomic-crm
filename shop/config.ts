// Numeric id of the WheyShop Zalo Official Account, used for the "back to the
// chat" link (https://zalo.me/<id>). Empty until the shop owner provides it;
// the device check then says that this link cannot be tried yet. The id is
// deliberately not read from the page address: anyone could then hand out a
// WheyShop link whose chat button opens another account.
export const ZALO_OA_ID = "2976595427428579246";

// VIP pricing stays temporarily disabled until the real VIP customer phone list
// is imported; bank transfer QR stays disabled until bank details are provided.
export const ENABLE_VIP_PRICING = false;
export const ENABLE_BANK_TRANSFER_QR = false;

export const zaloOaChatUrl = (oaId: string): string =>
  `https://zalo.me/${oaId}`;
