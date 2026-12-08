// Numeric id of the WheyShop Zalo Official Account, used for the "back to the
// chat" link (https://zalo.me/<id>). Empty until the shop owner provides it;
// the device check then says that this link cannot be tried yet. The id is
// deliberately not read from the page address: anyone could then hand out a
// WheyShop link whose chat button opens another account.
export const ZALO_OA_ID = "2976595427428579246";

// Real VIP prices are loaded from gia-vip.csv; bank transfer QR stays hidden
// until the receiving bank account details are provided.
export const ENABLE_VIP_PRICING = true;
export const ENABLE_BANK_TRANSFER_QR = false;

export const zaloOaChatUrl = (oaId: string): string =>
  `https://zalo.me/${oaId}`;
