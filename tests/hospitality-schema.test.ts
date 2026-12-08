import { describe, expect, it } from 'vitest';
import { getItemDetailSchema } from '@/lib/structured-data';
import { sanitizeRichHtml } from '@/lib/sanitize';

describe('hospitality schema and rich details', () => {
  it('builds LodgingBusiness JSON-LD with gallery, address, phone, map, and coordinates', () => {
    const schema = getItemDetailSchema({
      id: 2,
      name: 'La Casa Royale',
      description: 'Boutique Swimming Pool Resort near Devbag Beach & Tarkarli, Malvan',
      image: 'https://res.cloudinary.com/demo/image/upload/v1/exterior.webp',
      images: [
        'https://res.cloudinary.com/demo/image/upload/v1/exterior.webp',
        'https://res.cloudinary.com/demo/image/upload/v1/pool.webp',
      ],
      address: '587 & 588, Chopadekar Wadi, Devbag Sangam Rd, Devbag, Malvan, Maharashtra 416606',
      phone: '+91 77769 58476',
      mapUrl: 'https://maps.app.goo.gl/ztHVQfBbX3bwhdLD7',
      coordinates: { lat: 15.9749586, lng: 73.4986954 },
      category: 'hospitality',
    });

    expect(schema['@type']).toBe('LodgingBusiness');
    expect(schema.url).toBe('https://konkanarabiahospitalitygroup.com/hospitality/2');
    expect(schema.image).toEqual([
      'https://res.cloudinary.com/demo/image/upload/v1/exterior.webp',
      'https://res.cloudinary.com/demo/image/upload/v1/pool.webp',
    ]);
    expect(schema.telephone).toBe('+91 77769 58476');
    expect(schema.hasMap).toBe('https://maps.app.goo.gl/ztHVQfBbX3bwhdLD7');
    expect(schema.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: '587 & 588, Chopadekar Wadi, Devbag Sangam Rd, Devbag, Malvan, Maharashtra 416606',
      addressCountry: 'IN',
    });
    expect(schema.geo).toEqual({
      '@type': 'GeoCoordinates',
      latitude: 15.9749586,
      longitude: 73.4986954,
    });
  });

  it('preserves semantic hospitality HTML and safe target=_blank links', () => {
    const html =
      '<h3>Coastal Comfort</h3><p><strong>La Casa Royale</strong> — <a href="https://maps.app.goo.gl/ztHVQfBbX3bwhdLD7" target="_blank">Google Maps</a></p>';
    const sanitized = sanitizeRichHtml(html);
    expect(sanitized).toContain('<h3>Coastal Comfort</h3>');
    expect(sanitized).toContain('<strong>La Casa Royale</strong>');
    expect(sanitized).toContain('rel="noopener noreferrer"');
  });
});
