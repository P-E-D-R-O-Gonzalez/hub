import settings from '../data/advertising.json' with { type: 'json' };

export function readAdvertising(data: Partial<typeof settings>, production: boolean) {
  const publisher = data.publisher_id?.trim() || '';
  const slot = data.fontana_slot?.trim() || '';
  if (publisher && !/^ca-pub-\d{16}$/.test(publisher)) {
    throw new Error('Advertising: enter ca-pub- followed by 16 digits or leave it blank.');
  }
  if (slot && !/^\d+$/.test(slot)) throw new Error('Advertising: use a numeric slot ID.');

  let sponsor;
  if (data.sponsor_enabled) {
    const name = data.sponsor_name?.trim();
    const url = data.sponsor_url?.trim();
    const image = data.sponsor_image?.trim() || '';
    if (!name || !url || !URL.canParse(url) || new URL(url).protocol !== 'https:') {
      throw new Error('Advertising: a sponsor requires a name and HTTPS link.');
    }
    if (image && (!/^\/uploads\/[^\\?#%]+\.(png|jpe?g|webp)$/i.test(image) || image.split('/').includes('..'))) {
      throw new Error('Advertising: select an uploaded PNG, JPEG or WebP banner.');
    }
    sponsor = { name, url, image };
  }
  return {
    publisher: production ? publisher : '',
    adsTxt: production && publisher ? `google.com, ${publisher.slice(3)}, DIRECT, f08c47fec0942fa0\n` : '',
    fontana: sponsor ? { sponsor } : production && publisher && slot ? { publisher, slot } : null,
  };
}

export const advertising = readAdvertising(settings, import.meta.env?.PROD ?? false);
export type Placement = NonNullable<typeof advertising.fontana>;
