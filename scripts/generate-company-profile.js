const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const OUTPUT_FILE = path.join(__dirname, '..', 'KonkanArabia_Company_Profile.pdf');

// Color Palette matching KonkanArabia_Profile_PDF.pdf
const COLORS = {
  navyDark: '#0B1E36',     // Primary Corporate Dark Navy
  navyBar: '#0D233A',      // Top & Bottom Bar Deep Navy
  navyAccent: '#132F54',   // Division Header Navy
  gold: '#C8912E',         // Warm Golden Ochre
  goldLight: '#E5A93C',    // Bright Gold for Highlights
  goldBg: '#FBF8F2',       // Warm Cream/Linen Background
  goldBorder: '#D8B365',   // Refined Card Border Gold
  slateDark: '#1E293B',    // Primary Body Text
  slateMed: '#4A5568',     // Secondary Muted Body Text
  slateLight: '#718096',   // Table Headers & Subtle Metadata
  border: '#CBD5E1',       // Clean Border
  bgLight: '#F7FAFC',      // Zebra Table Fill
  white: '#FFFFFF'
};

const PAGE_W = 612;
const PAGE_H = 792;
const MARGIN = 36;
const CONTENT_W = PAGE_W - (MARGIN * 2); // 540 pt
const TOTAL_PAGES = 4;

function drawPillHeading(doc, x, y, title) {
  doc.save();
  doc.font('Helvetica-Bold').fontSize(8.5);
  const textW = doc.widthOfString(title);
  const padX = 14;      // distance from pill edge to dot center
  const dotGap = 9;     // distance from dot center to text edge
  const pillW = textW + ((padX + dotGap) * 2);
  const pillX = x;
  const pillH = 19;

  // Navy Pill
  doc.roundedRect(pillX, y, pillW, pillH, pillH / 2).fill(COLORS.navyDark);

  // Left & Right Gold Dots (centered vertically with capital text)
  const dotY = y + (pillH / 2);
  const dotR = 2.5;
  doc.circle(pillX + padX, dotY, dotR).fill(COLORS.gold);
  doc.circle(pillX + pillW - padX, dotY, dotR).fill(COLORS.gold);

  // Title Text - optical vertical center for Helvetica-Bold 8.5pt at y + 6.35
  doc.fillColor(COLORS.white).fontSize(8.5).font('Helvetica-Bold')
     .text(title, pillX, y + 6.35, { width: pillW, align: 'center', lineBreak: false });

  doc.restore();
  return y + pillH + 8;
}

function drawDivisionHeader(doc, x, y, w, h, iconType, title) {
  doc.save();
  // 1. Navy background
  doc.roundedRect(x, y, w, h, 4).fill(COLORS.navyDark);

  // 2. Left gold accent bar
  doc.roundedRect(x, y, 4, h, 2).fill(COLORS.gold);

  // 3. White icon badge circle
  const circleX = x + 16;
  const circleY = y + (h / 2);
  const radius = (h / 2) - 3.5;
  doc.circle(circleX, circleY, radius).fill('#FFFFFF');
  doc.circle(circleX, circleY, radius).lineWidth(1).stroke(COLORS.gold);

  // 4. Vector Icon inside the circle
  doc.save();
  doc.strokeColor(COLORS.gold).fillColor(COLORS.gold).lineWidth(1).lineCap('round').lineJoin('round');
  if (iconType === 'hotel') {
    const bx = circleX - 4.5, by = circleY - 4.5;
    doc.rect(bx, by, 9, 9).stroke();
    doc.rect(bx + 1.5, by + 1.5, 2, 2).fill();
    doc.rect(bx + 5.5, by + 1.5, 2, 2).fill();
    doc.rect(bx + 1.5, by + 5.5, 2, 2).fill();
    doc.rect(bx + 5.5, by + 5.5, 2, 2).fill();
  } else if (iconType === 'dining') {
    const cx = circleX, cy = circleY;
    doc.moveTo(cx - 5.5, cy + 2).lineTo(cx + 5.5, cy + 2).stroke();
    doc.path(`M ${cx - 4.5} ${cy + 1} A 4.5 4 0 0 1 ${cx + 4.5} ${cy + 1} Z`).stroke();
    doc.circle(cx, cy - 3.5, 1).fill();
  } else if (iconType === 'fleet') {
    const cx = circleX, cy = circleY;
    doc.moveTo(cx - 5.5, cy + 1).lineTo(cx - 3.5, cy - 2.5).lineTo(cx + 3.5, cy - 2.5).lineTo(cx + 5.5, cy + 1).closePath().stroke();
    doc.circle(cx - 3, cy + 3, 1.2).fill();
    doc.circle(cx + 3, cy + 3, 1.2).fill();
  } else if (iconType === 'globe') {
    const cx = circleX, cy = circleY;
    doc.circle(cx, cy, 5).stroke();
    doc.ellipse(cx, cy, 2.2, 5).stroke();
    doc.moveTo(cx - 5, cy).lineTo(cx + 5, cy).stroke();
  }
  doc.restore();

  // 5. Title text (optical center aligned with circle badge at y + (h/2))
  doc.fillColor(COLORS.white).fontSize(9.5).font('Helvetica-Bold')
     .text(title, circleX + radius + 10, y + (h / 2) - 3.4, { lineBreak: false });

  doc.restore();
}

function drawCheckmark(doc, cx, cy) {
  doc.save();
  doc.circle(cx, cy, 5.5).fill(COLORS.gold);
  doc.strokeColor('#FFFFFF').lineWidth(1.3).lineCap('round').lineJoin('round');
  doc.moveTo(cx - 2.8, cy - 0.2).lineTo(cx - 0.8, cy + 2.2).lineTo(cx + 2.8, cy - 2.2).stroke();
  doc.restore();
}

function drawTagPill(doc, x, y, text) {
  doc.save();
  doc.font('Helvetica').fontSize(6.8);
  const textW = doc.widthOfString(text);
  const padX = 8;
  const pillW = textW + (padX * 2);
  const pillH = 14;

  // Gold bordered rounded pill
  doc.roundedRect(x, y, pillW, pillH, pillH / 2).stroke(COLORS.goldBorder);

  // Text horizontally and vertically centered inside pill
  doc.fillColor(COLORS.slateDark).fontSize(6.8).font('Helvetica')
     .text(text, x, y + 3.8, { width: pillW, align: 'center', lineBreak: false });

  doc.restore();
  return pillW + 5;
}

function loadFileBuffer(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath);
    }
  } catch (e) {
    console.warn(`Could not read file ${filePath}:`, e.message);
  }
  return null;
}

async function generatePDF() {
  const publicDir = path.join(__dirname, '..', 'public');

  // Load crystal-clear, high-DPI assets directly without quality loss
  const watermarkBgBuffer = loadFileBuffer(path.join(publicDir, 'page_bg_watermark.jpg'));
  const logoBuffer = loadFileBuffer(path.join(publicDir, 'logo', 'konkanarabia-hospitality-logo.png'));
  const showcaseResortBuffer = loadFileBuffer(path.join(publicDir, 'showcase_resort.jpg'));
  const showcaseFoodBuffer = loadFileBuffer(path.join(publicDir, 'showcase_food.jpg'));
  const resortPalaceBuffer = loadFileBuffer(path.join(publicDir, 'resort_suvarnkonkan_palace.jpg'));
  const amboliValleyBuffer = loadFileBuffer(path.join(publicDir, 'amboli_valley_clear.jpg'));
  const clearIndiaDubaiBannerBuffer = loadFileBuffer(path.join(publicDir, 'clear_india_dubai_banner.jpg'));

  const doc = new PDFDocument({
    size: 'Letter', // 612 x 792 pt
    margins: { top: 0, bottom: 0, left: 0, right: 0 },
    autoFirstPage: false,
    bufferPages: true
  });

  const writeStream = fs.createWriteStream(OUTPUT_FILE);
  doc.pipe(writeStream);

  // =========================================================================
  // PAGE 1: BESPOKE EXECUTIVE COVER (Unique Hospitality Showcase & Official Identity)
  // =========================================================================
  doc.addPage();

  // 1. Top Navy Bar
  doc.rect(0, 0, PAGE_W, 26).fill(COLORS.navyDark);
  doc.fillColor(COLORS.goldLight).fontSize(8.5).font('Helvetica-Bold')
     .text('www.konkanarabiahospitalitygroup.com', 0, 8, { width: PAGE_W, align: 'center' });
  doc.rect(0, 26, PAGE_W, 1).fill(COLORS.gold);

  // 2. Tagline on crisp white header
  doc.fillColor(COLORS.navyDark).fontSize(9.5).font('Helvetica-Oblique')
     .text('Hospitality Is our Passion & Culture!', 0, 34, { width: PAGE_W, align: 'center' });
  doc.rect((PAGE_W - 80) / 2, 46, 80, 0.75).fill(COLORS.gold);

  // 3. Legal Entity Corporate Name (ABOVE LOGO - High-Impact Executive Brand)
  doc.fillColor(COLORS.navyDark).fontSize(12.5).font('Helvetica-Bold')
     .text('KonkanArabia Hospitality & Holiday Management Private Limited', 0, 52, { width: PAGE_W, align: 'center' });

  // 4. Executive Positioning & Service Subtitle (Replaces generic giant title)
  doc.fillColor(COLORS.gold).fontSize(8.2).font('Helvetica-Bold')
     .text('Hotels  *  Resorts  *  Restaurant Operations  *  Food & Beverage  *  Caterings & Food Supply', 0, 68, { width: PAGE_W, align: 'center' });

  // 5. Gold Separator Line
  doc.rect(80, 81, PAGE_W - 160, 1).fill(COLORS.gold);

  // 6. Official 3D Master Emblem Logo (Aligned Prominently Below Company Name)
  if (logoBuffer) {
    const lW = 155;
    const lH = 124;
    doc.image(logoBuffer, (PAGE_W - lW) / 2, 90, { width: lW, height: lH });
  }

  // 7. Gold Accent Line Below Logo
  doc.rect(100, 222, PAGE_W - 200, 0.75).fill(COLORS.gold);

  // 8. Centerpiece: Unique 3-Card Real Hospitality Showcase
  let p1Y = 232;
  p1Y = drawPillHeading(doc, MARGIN, p1Y, 'CORE HOSPITALITY, GASTRONOMY & FOOD SUPPLY ASSETS');

  const pCardW = (CONTENT_W - 16) / 3; // 174.6 pt
  const pCardH = 152;
  const pImgH = 94;
  const pImgW = pCardW - 8;

  // Panel 1: Flagship Resort SuvarnKonkan Palace
  const c1X = MARGIN;
  doc.roundedRect(c1X, p1Y, pCardW, pCardH, 4).fill(COLORS.bgLight).lineWidth(1).stroke(COLORS.goldBorder);
  if (resortPalaceBuffer) {
    doc.save();
    doc.roundedRect(c1X + 4, p1Y + 4, pImgW, pImgH, 3).clip();
    doc.image(resortPalaceBuffer, c1X + 4, p1Y + 4, { width: pImgW, height: pImgH });
    doc.restore();
    doc.roundedRect(c1X + 4, p1Y + 4, pImgW, pImgH, 3).lineWidth(1).stroke(COLORS.goldBorder);
  }
  doc.fillColor(COLORS.navyDark).fontSize(7.5).font('Helvetica-Bold')
     .text('Resort SuvarnKonkan Palace', c1X + 6, p1Y + 101);
  doc.fillColor(COLORS.gold).fontSize(6.5).font('Helvetica-Bold')
     .text('4-Star Flagship Eco-Resort', c1X + 6, p1Y + 112);
  doc.fillColor(COLORS.slateMed).fontSize(5.8).font('Helvetica')
     .text('Amboli Ghat Valley • Laterite Architecture', c1X + 6, p1Y + 122);
  drawTagPill(doc, c1X + 6, p1Y + 131, 'Upcoming 2027 • 40 Villas');

  // Panel 2: Suvarna's Konkan Swad Gastronomy, Catering & Food Supply
  const c2X = MARGIN + pCardW + 8;
  doc.roundedRect(c2X, p1Y, pCardW, pCardH, 4).fill(COLORS.bgLight).lineWidth(1).stroke(COLORS.goldBorder);
  if (showcaseFoodBuffer) {
    doc.save();
    doc.roundedRect(c2X + 4, p1Y + 4, pImgW, pImgH, 3).clip();
    doc.image(showcaseFoodBuffer, c2X + 4, p1Y + 4, { width: pImgW, height: pImgH });
    doc.restore();
    doc.roundedRect(c2X + 4, p1Y + 4, pImgW, pImgH, 3).lineWidth(1).stroke(COLORS.goldBorder);
  }
  doc.fillColor(COLORS.navyDark).fontSize(7.5).font('Helvetica-Bold')
     .text('Suvarna\'s Konkan Swad', c2X + 6, p1Y + 101);
  doc.fillColor(COLORS.gold).fontSize(6.5).font('Helvetica-Bold')
     .text('Caterings & Food Supply Service', c2X + 6, p1Y + 112);
  doc.fillColor(COLORS.slateMed).fontSize(5.8).font('Helvetica')
     .text('Fresh Seafood Thali • Food Supply', c2X + 6, p1Y + 122);
  drawTagPill(doc, c2X + 6, p1Y + 131, 'FSSAI Certified • Food Supply');

  // Panel 3: Operating Beach Resort Devbag
  const c3X = MARGIN + 2 * (pCardW + 8);
  doc.roundedRect(c3X, p1Y, pCardW, pCardH, 4).fill(COLORS.bgLight).lineWidth(1).stroke(COLORS.goldBorder);
  if (showcaseResortBuffer) {
    doc.save();
    doc.roundedRect(c3X + 4, p1Y + 4, pImgW, pImgH, 3).clip();
    doc.image(showcaseResortBuffer, c3X + 4, p1Y + 4, { width: pImgW, height: pImgH });
    doc.restore();
    doc.roundedRect(c3X + 4, p1Y + 4, pImgW, pImgH, 3).lineWidth(1).stroke(COLORS.goldBorder);
  }
  doc.fillColor(COLORS.navyDark).fontSize(7.5).font('Helvetica-Bold')
     .text('Siddhivinayak Beach Resort', c3X + 6, p1Y + 101);
  doc.fillColor(COLORS.gold).fontSize(6.5).font('Helvetica-Bold')
     .text('Operating Beachfront Resort', c3X + 6, p1Y + 112);
  doc.fillColor(COLORS.slateMed).fontSize(5.8).font('Helvetica')
     .text('Devbag Coast, Malvan • Seafront Suites', c3X + 6, p1Y + 122);
  drawTagPill(doc, c3X + 6, p1Y + 131, 'Active Stays • 100% Rated');

  p1Y += pCardH + 10;

  // 9. Core Business Pillars Strip Card
  const pilH = 46;
  doc.roundedRect(MARGIN, p1Y, CONTENT_W, pilH, 4).fill(COLORS.goldBg).lineWidth(1).stroke(COLORS.goldBorder);
  
  const pillars = [
    { title: 'Hotels & Resorts', sub: 'Operating Stays & Wellness' },
    { title: 'Restaurant Operations', sub: 'Coastal Dining & Kitchens' },
    { title: 'Food & Beverage', sub: 'Suvarna\'s Konkan Swad' },
    { title: 'Caterings & Food Supply', sub: 'Event Catering & Food Supply' }
  ];
  const pilW = CONTENT_W / 4;
  pillars.forEach((p, i) => {
    const px = MARGIN + (i * pilW);
    if (i > 0) {
      doc.rect(px, p1Y + 5, 0.75, 36).fill(COLORS.goldBorder);
    }
    doc.fillColor(COLORS.navyDark).fontSize(7.5).font('Helvetica-Bold')
       .text(p.title, px, p1Y + 11, { width: pilW, align: 'center' });
    doc.fillColor(COLORS.slateMed).fontSize(6.2).font('Helvetica')
       .text(p.sub, px, p1Y + 25, { width: pilW, align: 'center' });
  });

  p1Y += pilH + 10;

  // 10. Statutory Credentials Table Card
  const crdH = 78;
  doc.roundedRect(MARGIN, p1Y, CONTENT_W, crdH, 4).fill(COLORS.bgLight).lineWidth(1).stroke(COLORS.goldBorder);
  const p1Creds = [
    ['Corporate Identity (CIN)', 'U55101PN2023PTC225460 (Ministry of Corporate Affairs, Gov of India)'],
    ['PAN / TAN / MSME', 'PAN: AAKCK6182G | TAN: KLPK03907B | MSME Udyam: UDYAM-MH-31-0026392'],
    ['GSTIN (GST Number)', '27AAKCK6182G1Z7 (Goods & Services Tax Authority, Gov of India)'],
    ['Government Licenses', 'GeM Active Seller | DoT MH: Reg 21005 | Goa Tourism: TRAN011678 | NIDHI: EGA000031'],
    ['Bank Details (Invoicing / EMD)', 'State Bank of India (SBI) | Current A/c: 42435556824 | IFSC: SBIN0000420']
  ];
  let cY = p1Y + 5;
  p1Creds.forEach(([lbl, val]) => {
    doc.fillColor(COLORS.navyDark).fontSize(6.8).font('Helvetica-Bold').text(lbl + ':', MARGIN + 8, cY, { width: 120 });
    doc.fillColor(COLORS.slateDark).fontSize(6.8).font('Helvetica').text(val, MARGIN + 130, cY, { width: CONTENT_W - 138 });
    cY += 14;
  });

  p1Y += crdH + 10;

  // 11. Global Presence & Operational Desks Strip (Registered Office above Malvan)
  const offH = 68;
  doc.roundedRect(MARGIN, p1Y, CONTENT_W, offH, 4).fill(COLORS.goldBg).lineWidth(1).stroke(COLORS.goldBorder);
  const oW = (CONTENT_W - 12) / 2;

  // Left: Registered Office & India Hubs
  doc.fillColor(COLORS.navyDark).fontSize(7.2).font('Helvetica-Bold')
     .text('REGISTERED OFFICE & INDIA HUBS', MARGIN + 8, p1Y + 6);
  doc.fillColor(COLORS.gold).fontSize(6.5).font('Helvetica-Bold')
     .text('Registered Office (Malvan) & Corporate HQ (Navi Mumbai)', MARGIN + 8, p1Y + 16);
  doc.fillColor(COLORS.slateDark).fontSize(6).font('Helvetica').lineGap(1.2)
     .text('Registered Office:\n1272-B, Hotel Malvan Kinara, Malvan-1, Malvan, Sindhudurg, Maharashtra 416606\nCorporate HQ: Office S-144, 2nd Fl, Haware Fantasia Business Park, Vashi, Navi Mumbai 400703 | Goa Fleet Desk', MARGIN + 8, p1Y + 25, { width: oW - 12 });

  // Divider
  doc.rect(MARGIN + oW + 6, p1Y + 6, 0.75, 56).fill(COLORS.goldBorder);

  // Right: UAE & European Desks
  const oX2 = MARGIN + oW + 14;
  doc.fillColor(COLORS.navyDark).fontSize(7.2).font('Helvetica-Bold')
     .text('UAE & INTERNATIONAL DESKS', oX2, p1Y + 6);
  doc.fillColor(COLORS.gold).fontSize(6.5).font('Helvetica-Bold')
     .text('Dubai Gulf Office & European Joint Venture', oX2, p1Y + 16);
  doc.fillColor(COLORS.slateDark).fontSize(6).font('Helvetica').lineGap(1.2)
     .text('Dubai Entity: KonkanArabia Tourism LLC, 507 Binshama 2, Al Barsha 1, Dubai, UAE (+971 55 733 7618)\nEuropean JV Desk: Travel Studio (Eva Perez), Madrid, Spain & Warsaw, Poland', oX2, p1Y + 25, { width: oW - 18 });

  p1Y += offH + 12;

  // 12. Call to Action & Website Card (Deep Navy)
  const p1CtaH = 46;
  doc.roundedRect(MARGIN, p1Y, CONTENT_W, p1CtaH, 4).fill(COLORS.navyDark).lineWidth(1).stroke(COLORS.goldBorder);
  doc.fillColor(COLORS.white).fontSize(8.8).font('Helvetica-Bold')
     .text('Empaneled Hospitality, Resort Management, Caterings & Food Supply Partner', MARGIN, p1Y + 8, { width: CONTENT_W, align: 'center' });
  doc.fillColor(COLORS.goldLight).fontSize(7.8).font('Helvetica-Bold')
     .text('www.konkanarabiahospitalitygroup.com  •  bookings@konkanarabiahospitalitygroup.com', MARGIN, p1Y + 24, { width: CONTENT_W, align: 'center' });

  // 14. Bottom Navy Bar (Y = 762 to 792)
  doc.rect(0, 762, PAGE_W, 30).fill(COLORS.navyDark);
  doc.fillColor(COLORS.white).fontSize(8.5).font('Helvetica')
     .text('One Brand. Many Experiences. Endless Memories.', 0, 772, { width: PAGE_W, align: 'center' });


  // =========================================================================
  // PAGE 2: ABOUT US, REPOSITIONING, DIVISIONS & CULINARY SHOWCASE
  // =========================================================================
  doc.addPage();

  // Background Watermark & Top Navy Bar
  if (watermarkBgBuffer) {
    doc.image(watermarkBgBuffer, 0, 0, { width: PAGE_W, height: PAGE_H });
  }

  let curY = 56;

  // Section Pill: ABOUT US
  curY = drawPillHeading(doc, MARGIN, curY, 'ABOUT US & CORPORATE REPOSITIONING');

  // About Us Paragraph
  doc.fillColor(COLORS.slateDark).fontSize(8).font('Helvetica').lineGap(2.5)
     .text('KonkanArabia Hospitality & Holiday Management Private Limited — operating under the corporate brand KonkanArabia Hospitality Group — is a premier hospitality, resorts, restaurant operations, food & beverage, and catering management enterprise. We bring together comprehensive hospitality capabilities under one trusted corporate umbrella: hotels & luxury resorts, multi-format dining & cloud kitchens, large-scale caterings and food supply service, and professional property management operations.', MARGIN, curY, { width: CONTENT_W, align: 'justify' });

  curY = doc.y + 5;

  doc.fillColor(COLORS.slateDark).fontSize(8).font('Helvetica').lineGap(2.5)
     .text('Operating across Western India and the UAE, our mission is to deliver exceptional, memorable guest experiences with strict FSSAI food-safety standards, transparent pricing, and world-class service benchmarks — acting as an integrated single point of contact for every hospitality, dining, catering, and food supply requirement.', MARGIN, curY, { width: CONTENT_W, align: 'justify' });

  curY = doc.y + 9;

  // 4 Metric Counters Strip
  doc.roundedRect(MARGIN, curY, CONTENT_W, 40, 4).fill(COLORS.bgLight).lineWidth(1).stroke(COLORS.goldBorder);
  const metrics = [
    { num: '5', lbl: 'Primary Divisions' },
    { num: '4-Star', lbl: 'Resort Pipeline' },
    { num: '14+ Yrs', lbl: 'Operations (Since 2010)' },
    { num: '100%', lbl: 'Statutory Compliant' }
  ];
  const metW = CONTENT_W / 4;
  metrics.forEach((m, i) => {
    const mX = MARGIN + (i * metW);
    if (i > 0) {
      doc.rect(mX, curY + 5, 0.75, 30).fill(COLORS.goldBorder);
    }
    doc.fillColor(COLORS.navyDark).fontSize(12).font('Helvetica-Bold')
       .text(m.num, mX, curY + 6, { width: metW, align: 'center' });
    doc.fillColor(COLORS.slateMed).fontSize(6.8).font('Helvetica')
       .text(m.lbl, mX, curY + 23, { width: metW, align: 'center' });
  });

  curY += 49;

  // Section Pill: PRIMARY HOSPITALITY DIVISIONS
  curY = drawPillHeading(doc, MARGIN, curY, 'PRIMARY HOSPITALITY DIVISIONS');

  // Division 1: Hotels & Resorts Management
  drawDivisionHeader(doc, MARGIN, curY, CONTENT_W, 24, 'hotel', 'Hotels, Resorts & Property Management Operations');

  curY += 28;
  doc.fillColor(COLORS.gold).fontSize(7.5).font('Helvetica-Oblique')
     .text('Curated luxury stays, turnkey property operations, and high-yield asset management.', MARGIN, curY);

  curY += 12;
  const d1Points = [
    'End-to-end resort management covering front-office hospitality, housekeeping, concierge, and engineering.',
    'Active operating portfolio: Siddhivinayak Beach Resort (Devbag, Malvan) and Paradise De Goa / Prem Niwas (Calangute).',
    'Pre-opening advisory: Site feasibility, architectural review, brand identity, interior styling, and statutory licensing.',
    'Dynamic room inventory distribution, corporate tie-ups, and OTA channel management driving above-market yields.'
  ];

  d1Points.forEach(pt => {
    drawCheckmark(doc, MARGIN + 7, curY + 4);
    doc.fillColor(COLORS.slateDark).fontSize(7).font('Helvetica').text(pt, MARGIN + 18, curY + 0.5, { width: CONTENT_W - 20 });
    curY = doc.y + 2.5;
  });

  // Sub-card: Our Operating Properties
  curY += 2;
  doc.roundedRect(MARGIN, curY, CONTENT_W, 32, 4).fill(COLORS.goldBg).lineWidth(1).stroke(COLORS.goldBorder);
  doc.fillColor(COLORS.gold).fontSize(6.5).font('Helvetica-Bold').text('OUR OPERATING PROPERTIES & PIPELINE', MARGIN + 10, curY + 4);

  doc.fillColor(COLORS.navyDark).fontSize(7.8).font('Helvetica-Bold').text('Siddhivinayak Devbag', MARGIN + 10, curY + 14);
  doc.fillColor(COLORS.slateMed).fontSize(6.2).font('Helvetica').text('Beach Resort (Malvan Coast)', MARGIN + 10, curY + 22);

  doc.fillColor(COLORS.navyDark).fontSize(7.8).font('Helvetica-Bold').text('Paradise De Goa / Prem Niwas', MARGIN + 185, curY + 14);
  doc.fillColor(COLORS.slateMed).fontSize(6.2).font('Helvetica').text('Calangute Beach, North Goa', MARGIN + 185, curY + 22);

  doc.fillColor(COLORS.navyDark).fontSize(7.8).font('Helvetica-Bold').text('Resort SuvarnKonkan Palace', MARGIN + 370, curY + 14);
  doc.fillColor(COLORS.slateMed).fontSize(6.2).font('Helvetica').text('4-Star Flagship Resort (Amboli Valley)', MARGIN + 370, curY + 22);

  // Booking & Channel Partners
  curY += 37;
  doc.fillColor(COLORS.slateDark).fontSize(6.8).font('Helvetica-Bold').text('Distribution Channels:', MARGIN, curY + 2);
  let pX = MARGIN + 90;
  ['Go-MMT', 'Agoda', 'Booking.com', 'Trip.com', 'Expedia', 'Airbnb'].forEach(bp => {
    pX += drawTagPill(doc, pX, curY - 1, bp);
  });

  curY += 19;

  // Division 2: Restaurant Operations, F&B, Caterings & Food Supply Service
  drawDivisionHeader(doc, MARGIN, curY, CONTENT_W, 24, 'dining', 'Restaurant Operations, Food & Beverage, Caterings & Food Supply Service');

  curY += 28;
  doc.fillColor(COLORS.gold).fontSize(7.5).font('Helvetica-Oblique')
     .text('Multi-format coastal dining, authentic Malvani cuisine, turnkey event catering, and bulk food supply logistics.', MARGIN, curY);

  curY += 12;
  const d2Points = [
    'Multi-format dining: Fine-dining coastal restaurants, casual family bistros, cliffside cafes, and cloud kitchens.',
    'Proprietary brands: "Suvarna\'s Konkan Swad" and "The Mumbai to Malabar Food Express" across Western India and UAE.',
    'Caterings & Food Supply Service: Turnkey event catering, bulk packed meal logistics, and food supply contracts.',
    'High-capacity banquet & bulk service: Serving 500+ guests simultaneously with live coastal seafood, thali spreads, and meal logistics.',
    'Strict food safety compliance: Certified FSSAI standards, cold-chain temperature control, and 100% biodegradable tableware.'
  ];

  d2Points.forEach(pt => {
    drawCheckmark(doc, MARGIN + 7, curY + 4);
    doc.fillColor(COLORS.slateDark).fontSize(7).font('Helvetica').text(pt, MARGIN + 18, curY + 0.5, { width: CONTENT_W - 20 });
    curY = doc.y + 2.5;
  });

  // Brand Tags
  curY += 2;
  doc.fillColor(COLORS.slateDark).fontSize(6.8).font('Helvetica-Bold').text('Culinary Brands & Standards:', MARGIN, curY + 2);
  let bX = MARGIN + 115;
  ["Suvarna's Konkan Swad", 'Mumbai to Malabar Express', 'Caterings & Food Supply', 'FSSAI Certified'].forEach(cb => {
    bX += drawTagPill(doc, bX, curY - 1, cb);
  });

  curY += 22;

  // Visual Property & Culinary Showcase Card (Fills page perfectly, 0 whitespace)
  const scH = 176;
  doc.roundedRect(MARGIN, curY, CONTENT_W, scH, 4).fill(COLORS.bgLight).lineWidth(1).stroke(COLORS.goldBorder);

  // Navy Top Header Bar for Showcase
  doc.save();
  doc.roundedRect(MARGIN, curY, CONTENT_W, scH, 4).clip();
  doc.rect(MARGIN, curY, CONTENT_W, 20).fill(COLORS.navyDark);
  doc.restore();

  doc.fillColor(COLORS.goldLight).fontSize(7.8).font('Helvetica-Bold')
     .text('OPERATIONAL HOSPITALITY & CULINARY SHOWCASE', MARGIN + 10, curY + 5.5);
  doc.fillColor(COLORS.white).fontSize(6.5).font('Helvetica-Oblique')
     .text('Verified Active Beachfront Property & Regional Cuisine Infrastructure', MARGIN, curY + 6.5, { width: CONTENT_W - 10, align: 'right' });

  const cardColW = (CONTENT_W - 24) / 2; // 258 pt

  // Left Showcase: Siddhivinayak Beach Resort
  const col1X = MARGIN + 8;
  const col1Y = curY + 26;
  if (showcaseResortBuffer) {
    const imgH = 96;
    doc.save();
    doc.roundedRect(col1X, col1Y, cardColW, imgH, 3).clip();
    doc.image(showcaseResortBuffer, col1X, col1Y, { width: cardColW, height: imgH });
    doc.restore();
    doc.roundedRect(col1X, col1Y, cardColW, imgH, 3).lineWidth(1).stroke(COLORS.goldBorder);
  }
  doc.fillColor(COLORS.navyDark).fontSize(7.8).font('Helvetica-Bold')
     .text('Siddhivinayak Beach Resort — Devbag, Malvan', col1X, col1Y + 101);
  doc.fillColor(COLORS.slateMed).fontSize(6.2).font('Helvetica')
     .text('Operational Beachfront Resort * Direct Arabian Sea Access * AC Suites * Water Sports Desk', col1X, col1Y + 112, { width: cardColW });
  let s1X = col1X;
  ['Beachfront Suites', 'Malvan Coast', 'Direct Booking Desk'].forEach(tag => {
    s1X += drawTagPill(doc, s1X, col1Y + 128, tag);
  });

  // Right Showcase: Suvarna's Konkan Swad
  const col2X = MARGIN + cardColW + 16;
  const col2Y = curY + 26;
  if (showcaseFoodBuffer) {
    const imgH = 96;
    doc.save();
    doc.roundedRect(col2X, col2Y, cardColW, imgH, 3).clip();
    doc.image(showcaseFoodBuffer, col2X, col2Y, { width: cardColW, height: imgH });
    doc.restore();
    doc.roundedRect(col2X, col2Y, cardColW, imgH, 3).lineWidth(1).stroke(COLORS.goldBorder);
  }
  doc.fillColor(COLORS.navyDark).fontSize(7.8).font('Helvetica-Bold')
     .text('Suvarna\'s Konkan Swad — Authentic Coastal Thali & Food Supply', col2X, col2Y + 101);
  doc.fillColor(COLORS.slateMed).fontSize(6.2).font('Helvetica')
     .text('Fresh Pomfret & Surmai * Sol Kadhi * Handcrafted Ukadiche Modak * Caterings & Food Supply', col2X, col2Y + 112, { width: cardColW });
  let s2X = col2X;
  ['FSSAI Certified', 'Authentic Recipes', 'Caterings & Food Supply'].forEach(tag => {
    s2X += drawTagPill(doc, s2X, col2Y + 128, tag);
  });

  // Footer Tagline
  doc.rect(MARGIN, 760, CONTENT_W, 0.5).fill(COLORS.border);
  doc.fillColor(COLORS.slateLight).fontSize(7.5).font('Helvetica-Oblique')
     .text('One Brand. Many Experiences. Endless Memories.', 0, 766, { width: PAGE_W, align: 'center' });


  // =========================================================================
  // PAGE 3: UPCOMING FLAGSHIP PROJECT — 4-STAR ECO-LUXURY RESORT
  // =========================================================================
  doc.addPage();

  if (watermarkBgBuffer) {
    doc.image(watermarkBgBuffer, 0, 0, { width: PAGE_W, height: PAGE_H });
  }

  curY = 56;

  // Section Pill: UPCOMING FLAGSHIP PROJECT
  curY = drawPillHeading(doc, MARGIN, curY, 'UPCOMING FLAGSHIP HOSPITALITY PROJECT');

  // Title Banner
  doc.fillColor(COLORS.navyDark).fontSize(11).font('Helvetica-Bold')
     .text('Resort SuvarnKonkan Palace — 4-Star Eco-Luxury Flagship Project', MARGIN, curY);
  doc.fillColor(COLORS.gold).fontSize(7.5).font('Helvetica-Oblique')
     .text('Amboli Ghat Valley, Sawantwadi, Maharashtra — Unit of KonkanArabia Hospitality Group', MARGIN, curY + 14);

  curY += 28;

  // Hero Card with Grand Entrance Photo (Height: 104)
  const heroCardH = 104;
  doc.roundedRect(MARGIN, curY, CONTENT_W, heroCardH, 4).fill(COLORS.bgLight).lineWidth(1).stroke(COLORS.goldBorder);

  if (resortPalaceBuffer) {
    const rW = 166;
    const rH = 92;
    doc.save();
    doc.roundedRect(MARGIN + 6, curY + 6, rW, rH, 3).clip();
    doc.image(resortPalaceBuffer, MARGIN + 6, curY + 6, { width: rW, height: rH });
    doc.restore();
    doc.roundedRect(MARGIN + 6, curY + 6, rW, rH, 3).lineWidth(1).stroke(COLORS.goldBorder);
  }

  const heroDescX = resortPalaceBuffer ? MARGIN + 180 : MARGIN + 12;
  const heroDescW = resortPalaceBuffer ? CONTENT_W - 188 : CONTENT_W - 24;

  doc.fillColor(COLORS.slateDark).fontSize(7.2).font('Helvetica').lineGap(2.2)
     .text('KonkanArabia Hospitality proudly presents its upcoming flagship hospitality destination: Resort SuvarnKonkan Palace, a 4-Star Eco-Luxury Resort situated in the breathtaking Amboli Ghat Valley, Sawantwadi (Sindhudurg, Maharashtra). Perched at the scenic confluence of the Western Ghats and coastal Konkan, this property combines authentic Konkan laterite stone architecture, holistic wellness retreats, and authentic regional gastronomy with world-class hospitality.', heroDescX, curY + 8, { width: heroDescW, align: 'justify' });

  doc.fillColor(COLORS.navyDark).fontSize(6.8).font('Helvetica-Bold')
     .text('Key Highlights: 4-Star Standard * Laterite Stone Architecture * Western Ghats Mist Valley * Year-Round Eco-Tourism', heroDescX, curY + 80, { width: heroDescW });

  curY += heroCardH + 8;

  // The 6 Core Features in a 2-Column Grid (3 Rows x 2 Cols)
  const featW = (CONTENT_W - 12) / 2;
  const featH = 110;

  const features = [
    {
      title: 'Yoga & Meditation Pavilions',
      sub: 'Tranquil Mind-Body Harmony Overlooking Mist Gorges',
      pts: [
        'Open-air wooden shalas positioned for sunrise mountain views.',
        'Certified resident practitioners conducting daily Hatha & Pranayama.',
        'Silent meditation amphitheater immersed in natural biodiversity.'
      ]
    },
    {
      title: 'Spa & Wellness Sanctuary',
      sub: 'Holistic Ayurvedic Therapies & Rejuvenation',
      pts: [
        'Luxury spa offering authentic traditional Ayurvedic wellness treatments.',
        'Guided detox retreats, Panchakarma, and herbal poultice therapies.',
        'Hydrotherapy steam rooms, cold plunge pools, and herbal baths.'
      ]
    },
    {
      title: 'Meditation & Retreat Experiences',
      sub: 'Corporate Mindfulness & Executive Rejuvenation',
      pts: [
        'Custom corporate executive retreats for burnout reset and focus.',
        'Sound-healing sessions, guided breathwork, and silent mindfulness trails.',
        'Bespoke group retreat packages tailored for corporate leadership.'
      ]
    },
    {
      title: 'Authentic Malvani Seafood Restaurant',
      sub: 'Coastal Gastronomy Celebrating Ocean-Fresh Catch',
      pts: [
        'Signature ocean-to-table dining: fresh surmai, pomfret, prawns, and crab.',
        'Authentic recipes cooked with stone-ground spices & coconut milk.',
        'Open coastal kitchen theater and outdoor cliffside valley terraces.'
      ]
    },
    {
      title: "Suvarna's Konkan Swad — Signature Cuisine",
      sub: 'Heirloom Ancestral Konkan Recipes & Vegetarian Delights',
      pts: [
        'Proprietary signature dining brand honoring ancestral traditions.',
        'Authentic Ukadiche Modak, Sol Kadhi, Kombdi Vade, and Ghavane.',
        'Artisanal hand-pounded spices, pure masalas, and heirloom pickles.'
      ]
    },
    {
      title: 'Nature-Based Holidays & Local Tourism',
      sub: 'Eco-Adventures & Rich Cultural Sightseeing',
      pts: [
        'Guided nature walks to Amboli Waterfalls and Kavlesad Valley Point.',
        'Rainforest biodiversity trails, birdwatching, and night firefly walks.',
        'Cultural day-tours to Sawantwadi Royal Palace and wooden toy artisans.'
      ]
    }
  ];

  features.forEach((f, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const fx = MARGIN + (col * (featW + 12));
    const fy = curY + (row * (featH + 8));

    // Card background with rounded clipping so header conforms perfectly
    doc.save();
    doc.roundedRect(fx, fy, featW, featH, 4).clip();
    doc.rect(fx, fy, featW, featH).fill('#FFFFFF');
    doc.rect(fx, fy, featW, 20).fill(COLORS.navyDark);
    doc.restore();

    // Crisp gold-accented card border
    doc.roundedRect(fx, fy, featW, featH, 4).lineWidth(1).stroke(COLORS.goldBorder);

    // Header Title
    doc.fillColor(COLORS.goldLight).fontSize(7.6).font('Helvetica-Bold').text(f.title, fx + 8, fy + 5.5);
    doc.fillColor(COLORS.slateMed).fontSize(6.3).font('Helvetica-Oblique').text(f.sub, fx + 8, fy + 24, { width: featW - 16 });

    let py = fy + 36;
    f.pts.forEach(p => {
      drawCheckmark(doc, fx + 12, py + 4);
      doc.fillColor(COLORS.slateDark).fontSize(6.8).font('Helvetica').text(p, fx + 22, py + 1, { width: featW - 28 });
      py = doc.y + 3;
    });
  });

  curY += (3 * (featH + 8)) + 4;

  // Infrastructure & Capacities Card (Height: 48)
  doc.roundedRect(MARGIN, curY, CONTENT_W, 48, 4).fill(COLORS.bgLight).lineWidth(1).stroke(COLORS.goldBorder);
  const infraItems = [
    { t: 'Luxury Eco-Cottages', d: 'Valley-facing villas & plunge pool suites with laterite stone.' },
    { t: '500+ MICE Lawns', d: 'Cliffside banquet lawn for weddings & corporate summits.' },
    { t: 'Eco-Conscious SOPs', d: 'Zero-plastic pledge, solar water heating & farm composting.' },
    { t: 'Direct Connectivity', d: 'MOPA Airport (GOX - 65 km), Chipi Airport & Sawantwadi Stn.' }
  ];
  const inW = CONTENT_W / 4;
  infraItems.forEach((inf, i) => {
    const ix = MARGIN + (i * inW);
    if (i > 0) doc.rect(ix, curY + 6, 0.75, 36).fill(COLORS.goldBorder);
    doc.fillColor(COLORS.navyDark).fontSize(7.2).font('Helvetica-Bold').text(inf.t, ix + 6, curY + 8, { width: inW - 12 });
    doc.fillColor(COLORS.slateMed).fontSize(6).font('Helvetica').lineGap(1).text(inf.d, ix + 6, curY + 21, { width: inW - 12 });
  });

  curY += 56;

  // Project Development Phasing & Valley Eco-Tourism Card (Height: 64)
  const devH = 64;
  doc.roundedRect(MARGIN, curY, CONTENT_W, devH, 4).fill(COLORS.goldBg).lineWidth(1).stroke(COLORS.goldBorder);

  if (amboliValleyBuffer) {
    const vW = 104;
    const vH = 52;
    doc.save();
    doc.roundedRect(MARGIN + 6, curY + 6, vW, vH, 3).clip();
    doc.image(amboliValleyBuffer, MARGIN + 6, curY + 6, { width: vW, height: vH });
    doc.restore();
    doc.roundedRect(MARGIN + 6, curY + 6, vW, vH, 3).lineWidth(1).stroke(COLORS.goldBorder);
  }

  const devTextX = amboliValleyBuffer ? MARGIN + 118 : MARGIN + 10;
  const devTextW = amboliValleyBuffer ? CONTENT_W - 126 : CONTENT_W - 20;

  doc.fillColor(COLORS.navyDark).fontSize(7.5).font('Helvetica-Bold')
     .text('PROJECT DEVELOPMENT PHASING & VALLEY ECO-TOURISM NOTICE', devTextX, curY + 6);
  doc.fillColor(COLORS.slateDark).fontSize(6.4).font('Helvetica').lineGap(1.6)
     .text('Resort SuvarnKonkan Palace is executed across two structured phases in the Amboli mist valley: Phase 1 includes 40 valley-view eco-cottages, Ayurvedic spa pavilions, and Suvarna\'s Konkan Swad signature dining (launching 2027); Phase 2 expands to a 500-guest MICE convention amphitheater and adventure nature circuits. The project complies with Ministry of Tourism eco-resort standards and is open for public-private partnerships, government tourism empanelment, and corporate retreat concessions.', devTextX, curY + 18, { width: devTextW, align: 'justify' });

  // Footer Tagline
  doc.rect(MARGIN, 760, CONTENT_W, 0.5).fill(COLORS.border);
  doc.fillColor(COLORS.slateLight).fontSize(7.5).font('Helvetica-Oblique')
     .text('One Brand. Many Experiences. Endless Memories.', 0, 766, { width: PAGE_W, align: 'center' });


  // =========================================================================
  // PAGE 4: SUPPORTING DIVISIONS, CREDENTIALS & GLOBAL DESKS
  // =========================================================================
  doc.addPage();

  if (watermarkBgBuffer) {
    doc.image(watermarkBgBuffer, 0, 0, { width: PAGE_W, height: PAGE_H });
  }

  curY = 56;

  // Landscape Photo Banner at Top (Taj Mahal + Dubai reflection - Exact 3:1 ratio, 360 DPI print quality)
  if (clearIndiaDubaiBannerBuffer) {
    const bW = 360;
    const bH = 120;
    const bX = (PAGE_W - bW) / 2;
    doc.save();
    doc.roundedRect(bX, curY, bW, bH, 4).clip();
    doc.image(clearIndiaDubaiBannerBuffer, bX, curY, { width: bW, height: bH });
    doc.restore();
    doc.roundedRect(bX, curY, bW, bH, 4).lineWidth(1).stroke(COLORS.goldBorder);
    curY += bH + 11;
  } else {
    curY += 12;
  }

  // Section Pill: SUPPORTING DIVISIONS
  curY = drawPillHeading(doc, MARGIN, curY, 'SUPPORTING BUSINESS DIVISIONS: FLEET & TRAVEL LOGISTICS');

  // Two Division Columns (Left: Transport, Right: DMC)
  const suppW = (CONTENT_W - 12) / 2;

  // Left: Transport & Vehicle Division (PedneCar)
  drawDivisionHeader(doc, MARGIN, curY, suppW, 22, 'fleet', 'Passenger Fleet Logistics (PedneCar)');

  let flY = curY + 28;
  const flPts = [
    '100% Commercial Fleet: Toyota Rumion 7-seaters, Force Tempo Travelers (12-26 seats), executive sedans.',
    '24/7 Airport Coverage: Dedicated transit desks at Goa MOPA (GOX), Dabolim (GOI), and Mumbai CSMIA.',
    'Statutory Safety: AIS-140 GPS telematics, speed governors (80 km/h), yellow-plate permits, and insurance.'
  ];
  flPts.forEach(pt => {
    drawCheckmark(doc, MARGIN + 7, flY + 3);
    doc.fillColor(COLORS.slateDark).fontSize(6.5).font('Helvetica').text(pt, MARGIN + 16, flY, { width: suppW - 20 });
    flY = doc.y + 2.5;
  });

  // Right: Destination Management (DMC) & Global Hubs
  drawDivisionHeader(doc, MARGIN + suppW + 12, curY, suppW, 22, 'globe', 'Destination Management (DMC) & Hubs');

  let dmY = curY + 28;
  const dmPts = [
    'Curated domestic circuits: Coastal Konkan circuits, Goa heritage trails, Kerala backwaters, Golden Triangle.',
    'Dubai & Gulf Operations: Registered entity KonkanArabia Tourism LLC in Dubai handling UAE delegations.',
    'European Joint Venture: Strategic collaboration with Eva Perez (Travel Studio, Madrid & Warsaw).'
  ];
  dmPts.forEach(pt => {
    drawCheckmark(doc, MARGIN + suppW + 19, dmY + 3);
    doc.fillColor(COLORS.slateDark).fontSize(6.5).font('Helvetica').text(pt, MARGIN + suppW + 28, dmY, { width: suppW - 32 });
    dmY = doc.y + 2.5;
  });

  curY = Math.max(flY, dmY) + 5;

  // Section Pill: STATUTORY CORPORATE CREDENTIALS
  curY = drawPillHeading(doc, MARGIN, curY, 'STATUTORY CREDENTIALS & TENDER ELIGIBILITY');

  // Statutory Credentials Table Card
  const crdTableH = 88;
  doc.roundedRect(MARGIN, curY, CONTENT_W, crdTableH, 4).fill(COLORS.bgLight).lineWidth(1).stroke(COLORS.goldBorder);
  const creds = [
    ['Corporate Name', 'KONKANARABIA HOSPITALITY AND HOLIDAY MANAGEMENT PRIVATE LIMITED'],
    ['Corporate Identity No (CIN)', 'U55101PN2023PTC225460 (Ministry of Corporate Affairs, Gov of India)'],
    ['PAN / TAN / MSME', 'PAN: AAKCK6182G | TAN: KLPK03907B | MSME Udyam: UDYAM-MH-31-0026392'],
    ['GSTIN (GST Number)', '27AAKCK6182G1Z7 (Goods & Services Tax Authority, Gov of India)'],
    ['Government Licenses', 'GeM Active Seller | DoT MH: Reg 21005 | Goa Tourism: TRAN011678 | NIDHI: EGA000031'],
    ['Bank Details (EMD / Invoicing)', 'State Bank of India (SBI) | Current A/c: 42435556824 | IFSC: SBIN0000420']
  ];
  let crY = curY + 4;
  creds.forEach(([lbl, val]) => {
    doc.fillColor(COLORS.navyDark).fontSize(6.8).font('Helvetica-Bold').text(lbl + ':', MARGIN + 8, crY, { width: 120 });
    doc.fillColor(COLORS.slateDark).fontSize(6.8).font('Helvetica').text(val, MARGIN + 130, crY, { width: CONTENT_W - 138 });
    crY += 13.5;
  });

  curY += crdTableH + 7;

  // Section Pill: GLOBAL PRESENCE & OFFICES
  curY = drawPillHeading(doc, MARGIN, curY, 'GLOBAL OFFICES & OPERATIONAL DESKS');

  // Offices Box (Matching Reference Card Style)
  const ofH = 100;
  doc.roundedRect(MARGIN, curY, CONTENT_W, ofH, 4).fill(COLORS.goldBg).lineWidth(1).stroke(COLORS.goldBorder);
  const ofColW = (CONTENT_W - 20) / 2;

  // Left Column: INDIA REGISTERED OFFICE & CORPORATE HQ
  doc.fillColor(COLORS.navyDark).fontSize(7.8).font('Helvetica-Bold').text('INDIA OFFICES & REGIONAL HUBS', MARGIN + 10, curY + 6);
  doc.fillColor(COLORS.gold).fontSize(6.8).font('Helvetica-Bold').text('Registered Office (Malvan) & Corporate HQ (Navi Mumbai)', MARGIN + 10, curY + 16);
  doc.fillColor(COLORS.slateDark).fontSize(6.3).font('Helvetica').lineGap(1.2)
     .text('Registered Office:\n1272-B, Hotel Malvan Kinara, Malvan-1, Malvan, Sindhudurg, Maharashtra 416606\nCorporate HQ: Office S-144, 2nd Fl, Haware Fantasia Business Park, Sec 30A, Vashi, Navi Mumbai 400703\nGoa Fleet Desk: Flat 203 Magic Marvel, Peddem, Mapusa & Calangute Desk, Goa 403507\nPhone: +91 9326380922 / +91 9370528517 | Email: bookings@konkanarabiahospitalitygroup.com', MARGIN + 10, curY + 25, { width: ofColW - 10 });

  // Divider Line
  doc.rect(MARGIN + ofColW + 10, curY + 6, 0.75, 88).fill(COLORS.goldBorder);

  // Right Column: UAE & EUROPEAN DESKS
  const rOfX = MARGIN + ofColW + 20;
  doc.fillColor(COLORS.navyDark).fontSize(7.8).font('Helvetica-Bold').text('UAE & INTERNATIONAL DESKS', rOfX, curY + 6);
  doc.fillColor(COLORS.gold).fontSize(6.8).font('Helvetica-Bold').text('Dubai Gulf Office & European Joint Venture', rOfX, curY + 16);
  doc.fillColor(COLORS.slateDark).fontSize(6.3).font('Helvetica').lineGap(1.2)
     .text('Dubai Entity: KonkanArabia Tourism LLC\nAddress: 507, Binshama 2, Al Barsha 1, Opp. Armada Residence, Dubai, UAE\nPhone: +971 55 733 7618\nEuropean JV Desk: Travel Studio (Eva Perez), Madrid, Spain & Warsaw, Poland\nGlobal Inbound: Luxury wellness delegations, Ayurveda retreats & corporate summits', rOfX, curY + 26, { width: ofColW - 15 });

  curY += ofH + 8;

  // Call to Action Card (Deep Navy with Gold Border)
  const ctaH = 50;
  doc.roundedRect(MARGIN, curY, CONTENT_W, ctaH, 4).fill(COLORS.navyDark).lineWidth(1).stroke(COLORS.goldBorder);

  doc.fillColor(COLORS.white).fontSize(9.5).font('Helvetica-Bold')
     .text('Let\'s Partner for World-Class Hospitality & Travel Solutions', MARGIN, curY + 7, { width: CONTENT_W, align: 'center' });

  doc.fillColor(COLORS.border).fontSize(6.8).font('Helvetica')
     .text('Reach out to our India or UAE desks for resort empanelment, catering & food supply contracts, corporate retreats & stays.', MARGIN, curY + 20, { width: CONTENT_W, align: 'center' });

  // Gold Divider Line
  doc.rect(PAGE_W / 2 - 25, curY + 31, 50, 0.75).fill(COLORS.gold);

  doc.fillColor(COLORS.goldLight).fontSize(8).font('Helvetica-Bold')
     .text('www.konkanarabiahospitalitygroup.com', MARGIN, curY + 35, { width: CONTENT_W, align: 'center' });

  curY += ctaH + 6;

  // Authorized Signatory & Compliance Undertaking Card (Eliminates bottom void on Page 4)
  const undH = 46;
  doc.roundedRect(MARGIN, curY, CONTENT_W, undH, 4).fill(COLORS.bgLight).lineWidth(1).stroke(COLORS.goldBorder);

  doc.fillColor(COLORS.navyDark).fontSize(7.2).font('Helvetica-Bold')
     .text('AUTHORIZED TENDER COMPLIANCE & STATUTORY UNDERTAKING', MARGIN + 8, curY + 5);

  doc.fillColor(COLORS.slateDark).fontSize(6.2).font('Helvetica').lineGap(1.2)
     .text('This document represents the formal positioning and tender profile of KonkanArabia Hospitality & Holiday Management Private Limited. All registrations, licensing numbers, and corporate credentials stated herein are active, authentic, and verifiable on official Government of India portals (MCA, MSME, GeM, and State Tourism Authorities).', MARGIN + 8, curY + 16, { width: CONTENT_W - 120 });

  // Signature Block
  const sigX = MARGIN + CONTENT_W - 105;
  doc.roundedRect(sigX, curY + 5, 98, 36, 2).lineWidth(0.5).stroke(COLORS.border);
  doc.fillColor(COLORS.slateMed).fontSize(5.5).font('Helvetica')
     .text('For KonkanArabia Hospitality Group', sigX + 4, curY + 8, { width: 90, align: 'center' });
  doc.fillColor(COLORS.navyDark).fontSize(6).font('Helvetica-Bold')
     .text('Authorized Signatory', sigX + 4, curY + 28, { width: 90, align: 'center' });

  // Bottom Navy Bar
  doc.rect(0, 762, PAGE_W, 30).fill(COLORS.navyDark);
  doc.fillColor(COLORS.white).fontSize(8.5).font('Helvetica')
     .text('One Brand. Many Experiences. Endless Memories.', 0, 772, { width: PAGE_W, align: 'center' });

  doc.end();

  await new Promise(resolve => writeStream.on('finish', resolve));

  console.log('Company Profile Generated Successfully!');
  console.log('Saved to:', OUTPUT_FILE);
}

generatePDF().catch(err => {
  console.error('Error generating PDF:', err);
  process.exit(1);
});
