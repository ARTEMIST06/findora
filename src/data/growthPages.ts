export interface GuideSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface GuidePage {
  slug: string;
  title: string;
  description: string;
  eyebrow: string;
  intro: string;
  sections: GuideSection[];
  faqs: Array<{ question: string; answer: string }>;
  relatedCollections: string[];
  relatedLinks: Array<{ label: string; path: string }>;
}

export interface CollectionPage {
  slug: string;
  title: string;
  description: string;
  eyebrow: string;
  intro: string;
  maxPrice: number;
  categories: string[];
  keywords: string[];
  excludeKeywords: string[];
  buyingTips: string[];
  relatedGuides: string[];
}

export const guidePages: GuidePage[] = [
  {
    slug: 'college-desk-setup-under-1000',
    title: 'College Desk Setup Under ₹1,000: What to Buy First',
    description:
      'A practical college desk setup checklist under ₹1,000, covering laptop height, mouse comfort, lighting, cables and storage without wasting money on decoration first.',
    eyebrow: 'College desk setup',
    intro:
      'A useful desk setup is not about buying everything at once. Start with the problems you feel every day: a laptop screen that sits too low, a cramped study surface, poor light and cables that keep disappearing. This order keeps a small budget focused on comfort and daily use.',
    sections: [
      {
        heading: '1. Raise the laptop before buying decoration',
        body:
          'A foldable laptop stand is usually the highest-value first purchase because it improves screen height and frees space below the laptop. Check the supported laptop size, whether the height is adjustable, and whether it folds flat enough for a hostel bag.',
        bullets: [
          'Choose aluminium or another rigid material if you carry it often.',
          'Avoid a stand that blocks the laptop vents.',
          'If you type for long hours, pair the stand with a separate mouse or keyboard.',
        ],
      },
      {
        heading: '2. Fix the mouse and cable situation',
        body:
          'A comfortable wireless mouse matters more than RGB lighting. For charging, match the cable wattage to your charger and prefer a braided cable if it will live in a college bag. A short cable looks tidy on a desk, but a longer one is safer when the plug point is far away.',
      },
      {
        heading: '3. Add light where you actually study',
        body:
          'A desk lamp should light the notebook without shining directly into your eyes. Adjustable angle and brightness are more useful than colour-changing modes. In a shared room, a focused lamp also disturbs roommates less than the main room light.',
      },
      {
        heading: '4. Use storage to protect the working area',
        body:
          'One pen stand, cable organiser or small desk tray can stop chargers, pens and earbuds from covering the study surface. Buy storage after you know what is cluttering the desk; otherwise the organiser becomes one more object to move around.',
      },
      {
        heading: 'A sensible buying order',
        body:
          'Buy the laptop stand first, then the mouse, then lighting, then cable and storage upgrades. Skip decorative items until the basics are comfortable. Prices change often, so use the collection as a shortlist and confirm the current price and variant on Amazon before ordering.',
      },
    ],
    faqs: [
      {
        question: 'Can a complete desk setup really stay under ₹1,000?',
        answer:
          'A basic setup can, if you buy only the highest-impact items and already own a laptop charger. It will not include every accessory, and prices can move above the budget during non-sale periods.',
      },
      {
        question: 'What should I buy first for a hostel desk?',
        answer:
          'Start with a foldable laptop stand or a comfortable mouse. Choose whichever solves the discomfort you notice most during a normal study session.',
      },
    ],
    relatedCollections: ['college-desk-setup-under-1000', 'hostel-essentials-under-499'],
    relatedLinks: [
      { label: 'Browse computer accessories', path: '/category/computer-accessories' },
      { label: 'See current deals', path: '/deals' },
    ],
  },
  {
    slug: 'hostel-essentials-checklist-under-499',
    title: 'Hostel Essentials Checklist: Useful Picks Under ₹499',
    description:
      'A hostel essentials checklist for Indian students, focused on storage, charging, lighting, laundry and everyday room problems, with budget picks under ₹499.',
    eyebrow: 'Hostel essentials',
    intro:
      'Hostel rooms reward small, multi-purpose products. The goal is not to recreate home; it is to make charging, storage, laundry, sleep and late-night study easier in a shared space. Check your hostel rules before buying electrical items such as kettles or extension boards.',
    sections: [
      {
        heading: 'Charging and study basics',
        body:
          'A durable charging cable, a compact desk lamp and a small organiser solve daily friction. Keep one cable in your bag and one at the desk if you frequently forget chargers before class.',
        bullets: [
          'Match cable wattage with your charger.',
          'Choose a lamp with adjustable angle for shared rooms.',
          'Avoid overloaded extension boards and damaged plugs.',
        ],
      },
      {
        heading: 'Storage that works in a small room',
        body:
          'Storage boxes, hanging organisers and laundry bags help only when they match the space you actually have. Measure the shelf or cupboard first. Transparent or labelled storage is easier to maintain during busy weeks.',
      },
      {
        heading: 'Sleep, laundry and daily comfort',
        body:
          'A pillow cover, laundry bag, towel, water bottle and basic bedding accessories are easy to overlook until the first week. Prefer washable materials and avoid bulky items if you travel home often.',
      },
      {
        heading: 'What not to buy immediately',
        body:
          'Do not buy a kettle, heater, iron or large organiser before checking hostel rules and room space. Also avoid buying a full matching set just because it looks good online; replace weak items one at a time after you know your routine.',
      },
    ],
    faqs: [
      {
        question: 'What are the most useful hostel items under ₹499?',
        answer:
          'A charging cable, desk lamp, storage organiser, laundry bag, water bottle and basic bedding accessory usually give more daily value than decorative products.',
      },
      {
        question: 'Should I buy a kettle for my hostel room?',
        answer:
          'Only if your hostel explicitly allows it and the electrical setup is safe. Rules vary, and confiscation or a safety issue makes a cheap kettle expensive.',
      },
    ],
    relatedCollections: ['hostel-essentials-under-499', 'college-desk-setup-under-1000'],
    relatedLinks: [
      { label: 'Browse home and kitchen', path: '/category/home-kitchen' },
      { label: 'Browse study and stationery', path: '/category/study-stationery' },
    ],
  },
  {
    slug: 'budget-earbuds-buying-guide-india',
    title: 'Budget Earbuds Buying Guide: Calls, Battery and Fit',
    description:
      'How to choose budget earbuds in India without being misled by discount percentages, focusing on call quality, fit, battery, controls and warranty.',
    eyebrow: 'Earbuds guide',
    intro:
      'Budget earbuds are easy to compare badly. A huge MRP discount does not tell you whether the microphone is clear, the buds stay in your ears, or the case battery lasts through a college day. Start with how you will use them.',
    sections: [
      {
        heading: 'Calls matter more than box claims',
        body:
          'If you attend online classes or take calls outdoors, microphone quality and wind handling matter more than extra bass. ENC usually refers to reducing background noise from your voice during calls. ANC is different: it reduces surrounding sound for the listener. Read the exact feature name instead of assuming both are included.',
      },
      {
        heading: 'Fit decides whether you keep using them',
        body:
          'Stem-style and in-ear designs feel different. If standard ear tips hurt, look for multiple tip sizes or a lighter design. A secure fit also improves bass because the ear tip seals properly.',
        bullets: [
          'Check whether extra ear tips are included.',
          'Look at the weight of each bud if you wear them for long sessions.',
          'Touch controls are useful only if they do not trigger accidentally.',
        ],
      },
      {
        heading: 'Battery claims need context',
        body:
          'Separate bud playback time from total case playback. A claim of 40 hours usually includes several case recharges. Fast charging is useful for students, but check how many minutes of playback a short charge actually provides.',
      },
      {
        heading: 'Warranty and replacement support',
        body:
          'At budget prices, service access can matter as much as sound. Prefer brands with clear warranty terms and keep the invoice. Before ordering, confirm the colour, model generation and seller details on the Amazon page.',
      },
    ],
    faqs: [
      {
        question: 'Is ANC necessary in budget earbuds?',
        answer:
          'Not for everyone. If you mostly study in a quiet room, fit and call quality may matter more. ANC is more useful during travel or in noisy shared spaces.',
      },
      {
        question: 'What is the difference between ENC and ANC?',
        answer:
          'ENC focuses on making your voice clearer to the other person on a call. ANC reduces ambient sound that you hear while listening.',
      },
    ],
    relatedCollections: ['budget-earbuds-under-999', 'gifts-under-499'],
    relatedLinks: [
      { label: 'Browse earbuds', path: '/category/earbuds' },
      { label: 'Browse audio products', path: '/category/audio' },
    ],
  },
  {
    slug: 'power-bank-buying-guide-india',
    title: 'Power Bank Buying Guide: Capacity, Watts and Safety',
    description:
      'Choose a power bank by usable capacity, charging watts, cable needs, safety certification and travel use, not by the biggest number on the box.',
    eyebrow: 'Power bank guide',
    intro:
      'A power bank is a safety product as much as a convenience product. Capacity, output watts, cable quality and certification should be checked before the discount. The right size depends on whether you need one emergency charge or a full travel day.',
    sections: [
      {
        heading: 'Capacity is not the same as phone charges',
        body:
          'A 10,000mAh power bank does not deliver a full 10,000mAh to your phone because voltage conversion and heat create losses. It is still a practical size for most students. Larger models add weight and take longer to recharge.',
      },
      {
        heading: 'Match watts to your phone and charger',
        body:
          'Check both input and output wattage. Fast output helps only if your phone and cable support it. Fast input matters too; otherwise a large power bank can take many hours to refill.',
        bullets: [
          'Confirm USB-C or USB-A ports match your cables.',
          'Built-in cables are convenient but can be harder to replace.',
          'Pass-through charging is useful only if the brand explicitly supports it safely.',
        ],
      },
      {
        heading: 'Safety checks before price checks',
        body:
          'Look for BIS/ISI certification where applicable, overcharge and short-circuit protection, and a recognisable brand with warranty support. Avoid swollen, damaged or no-name batteries. Do not leave a power bank charging unattended overnight.',
      },
      {
        heading: 'Travel and college use',
        body:
          'For daily college use, a slim 10,000mAh model is easier to carry. For travel, capacity matters more, but airline rules and bag weight still apply. Confirm the exact variant because similar-looking models can have different wattage.',
      },
    ],
    faqs: [
      {
        question: 'Is 10,000mAh enough for a student?',
        answer:
          'For most daily use, yes. It is easier to carry than a larger model and usually covers emergency charging through a college day, depending on phone battery size and usage.',
      },
      {
        question: 'Why does my power bank charge my phone fewer times than expected?',
        answer:
          'Conversion losses, cable quality, phone usage while charging and battery health all reduce usable output compared with the printed capacity.',
      },
    ],
    relatedCollections: ['hostel-essentials-under-499', 'gifts-under-499'],
    relatedLinks: [
      { label: 'Browse power banks', path: '/category/power-banks' },
      { label: 'Browse chargers and cables', path: '/category/chargers-cables' },
    ],
  },
  {
    slug: 'laptop-stand-vs-cooling-pad',
    title: 'Laptop Stand vs Cooling Pad: Which One Do You Need?',
    description:
      'A laptop stand improves height and airflow, while a cooling pad adds fans. Learn which problem each product solves before spending on either.',
    eyebrow: 'Laptop comfort',
    intro:
      'A laptop stand and a cooling pad look similar in product photos, but they solve different problems. Buying the wrong one can leave you with better posture and the same heat, or extra fan noise and the same neck pain.',
    sections: [
      {
        heading: 'Choose a stand for posture and desk space',
        body:
          'A stand raises the screen, improves typing angle when paired with external input devices, and can free space underneath. Foldable stands are better for hostel and library use. Check stability with your laptop size before buying.',
      },
      {
        heading: 'Choose a cooling pad for sustained heat',
        body:
          'A cooling pad adds fans and can help when the laptop runs hot during gaming, rendering or long video calls. It usually needs USB power and may add noise. It will not fix blocked vents, dried thermal paste or a failing internal fan.',
      },
      {
        heading: 'Clean the laptop first',
        body:
          'Dust around vents is a common cause of heat and fan noise. Keep the rear and side vents unobstructed, avoid using the laptop on a bed for heavy work, and check whether one app is causing constant CPU load.',
        bullets: [
          'Do not block intake vents with a soft surface.',
          'Update drivers and BIOS only from the laptop manufacturer.',
          'Seek service if the laptop shuts down, smells burnt or the fan rattles.',
        ],
      },
      {
        heading: 'The simple decision',
        body:
          'Buy a stand if your neck, wrists or desk space are the problem. Buy a cooling pad if heat remains the problem after cleaning and airflow checks. Some students need both, but buying one first makes the result easier to judge.',
      },
    ],
    faqs: [
      {
        question: 'Does a laptop stand reduce heating?',
        answer:
          'It can improve airflow by lifting the base, but it is not a substitute for cleaning vents or repairing a cooling problem.',
      },
      {
        question: 'Are cooling pads noisy?',
        answer:
          'They can be. Fan size, speed settings and build quality vary, so check whether the model has adjustable speed if you study in a shared room.',
      },
    ],
    relatedCollections: ['college-desk-setup-under-1000', 'hostel-essentials-under-499'],
    relatedLinks: [
      { label: 'Browse laptop accessories', path: '/category/laptop-accessories' },
      { label: 'Browse computer accessories', path: '/category/computer-accessories' },
    ],
  },
  {
    slug: 'how-to-spot-fake-amazon-discounts',
    title: 'How to Spot a Fake Amazon Discount Before You Buy',
    description:
      'Learn how MRP, sale price, coupons, variants and price history can make an Amazon deal look bigger than it is, and what to verify before checkout.',
    eyebrow: 'Smart shopping',
    intro:
      'A large percentage off is not proof of a good deal. MRP can be inflated, the cheapest variant may be different from the photo, and a coupon may apply only to a specific bank or quantity. The final payable price and exact variant matter more than the badge.',
    sections: [
      {
        heading: 'Compare the payable price, not the MRP',
        body:
          'Start with the price you will actually pay after delivery charges and applicable coupons. Then ask whether the product is worth that amount without the crossed-out MRP. If the answer depends only on the discount percentage, pause.',
      },
      {
        heading: 'Check the exact variant',
        body:
          'Colour, size, pack quantity, storage, wattage and model generation can all change the price. Confirm the selected variant matches the title and image. This is especially important for cables, storage boxes, clothing, earbuds and personal-care packs.',
        bullets: [
          'Check pack quantity and unit size.',
          'Check seller and delivery date.',
          'Check return or replacement terms.',
          'Check whether a coupon has conditions.',
        ],
      },
      {
        heading: 'Use price history as context',
        body:
          'Price history can show whether a sale price is genuinely low or simply returning to its normal level. It is context, not a guarantee that the price will rise or fall. Findora prices are snapshots and can change; always confirm the current Amazon price before buying.',
      },
      {
        heading: 'Watch for pressure tactics',
        body:
          'Countdowns, low-stock messages and deal labels are common during sales. They do not replace basic checks. If you did not need the product before seeing the discount, the cheapest option is usually not buying it.',
      },
    ],
    faqs: [
      {
        question: 'Does a high MRP mean the product is premium?',
        answer:
          'No. MRP is a printed maximum price, not a quality score. Compare specifications, warranty, reviews and the actual payable price.',
      },
      {
        question: 'Why can Findora and Amazon show different prices?',
        answer:
          'Amazon prices, coupons and availability can change after a product is listed. Treat the Findora price as a shortlist snapshot and verify the live price on Amazon.',
      },
    ],
    relatedCollections: ['gifts-under-499', 'kitchen-organisation-under-499'],
    relatedLinks: [
      { label: 'See current deals', path: '/deals' },
      { label: 'Read the affiliate disclosure', path: '/affiliate-disclosure' },
    ],
  },
  {
    slug: 'usb-c-cable-buying-guide',
    title: 'USB-C Cable Buying Guide: Watts, Length and Braiding',
    description:
      'Choose a USB-C cable by wattage, data needs, length and durability, and avoid cheap cables that charge slowly or fail in a college bag.',
    eyebrow: 'Charging guide',
    intro:
      'USB-C describes the connector, not the capability. Two cables that look identical can support very different charging watts and data speeds. The right choice depends on your charger, phone or laptop, and where the cable will be used.',
    sections: [
      {
        heading: 'Match the wattage',
        body:
          'A cable rated below your charger can limit charging speed. For phones, the required wattage is usually lower than for laptops. Check the cable rating and the device requirement instead of assuming every USB-C cable supports fast charging.',
      },
      {
        heading: 'Charging cable or data cable?',
        body:
          'Many budget cables focus on charging and offer basic data transfer. If you move large files, check the data-speed specification separately. A cable that charges quickly is not automatically a fast data cable.',
      },
      {
        heading: 'Length and durability',
        body:
          'A short cable is tidy for a power bank. A longer cable is better when the plug point is behind furniture. Braided outer material and reinforced connectors usually survive bags better, but stiffness can make a cable harder to coil.',
        bullets: [
          'Avoid sharply bending the connector ends.',
          'Keep one spare cable in your college bag.',
          'Replace cables with exposed wires or loose connectors.',
        ],
      },
      {
        heading: 'Before you order',
        body:
          'Confirm both connector ends, length, wattage and pack quantity. Product photos sometimes show a different variant. If the cable becomes unusually hot or charging repeatedly disconnects, stop using it.',
      },
    ],
    faqs: [
      {
        question: 'Can a higher-watt cable damage my phone?',
        answer:
          'A properly made cable does not force extra power into the phone; the phone and charger negotiate charging. Poor-quality or damaged cables are the bigger risk.',
      },
      {
        question: 'Is a braided cable always better?',
        answer:
          'Braiding can improve abrasion resistance, but connector quality and internal construction still matter. A stiff braided cable may also be less convenient in a small bag.',
      },
    ],
    relatedCollections: ['hostel-essentials-under-499', 'college-desk-setup-under-1000'],
    relatedLinks: [
      { label: 'Browse chargers and cables', path: '/category/chargers-cables' },
      { label: 'Browse cables and adapters', path: '/category/cables-adapters' },
    ],
  },
  {
    slug: 'christmas-secret-santa-gifts-under-499',
    title: 'Christmas & Secret Santa Gifts Under ₹499 That People Actually Use',
    description:
      'Christmas and Secret Santa gift ideas under ₹499 for college, hostel and office exchanges in India: useful desk, room and self-care picks, plus delivery-date checks before you order.',
    eyebrow: 'Christmas gifts',
    intro:
      'Secret Santa budgets are usually fixed, and the exchange date is not flexible. The safest gift under ₹499 is something the person will use weekly — a desk or room upgrade, a mug they will actually drink from, or a small self-care item — rather than a novelty that gets regifted by January. Order early enough that delivery, not the discount, decides whether the gift arrives.',
    sections: [
      {
        heading: '1. Match the gift to their daily routine',
        body:
          'Think about where the person spends time. A desk lamp, notebook or organiser suits a student or colleague who studies or works at a desk. A photo frame, candle or small plant suits someone who decorates their room. A mug, water bottle or lunch accessory works for almost anyone, which is why it is the reliable fallback when you barely know your Secret Santa pick.',
        bullets: [
          'Desk person: lamp, notebook, pen stand or cable organiser.',
          'Room person: photo frame, candle, mini plant or fairy lights.',
          'Unknown pick: a good mug or bottle beats a random novelty.',
        ],
      },
      {
        heading: '2. Check the delivery date before the price',
        body:
          'A gift that arrives after the exchange is not a gift. On the Amazon product page, confirm the delivery estimate for the exact variant and pincode before ordering, and keep a buffer of a few days in December when delivery networks are busiest. If the estimate is tight, choose a different item from the shortlist instead of paying more for the same thing.',
      },
      {
        heading: '3. Avoid gifts that need personal information',
        body:
          'Perfume, skincare and jewellery can be lovely, but they depend on allergies, skin type and taste. Unless you know the person well, prefer neutral useful items. If you do buy personal care, choose widely used basics and check the size — a tiny pack can look like a bigger gift in photos than it is in hand.',
      },
      {
        heading: '4. Make a small gift feel complete',
        body:
          'Presentation carries a budget gift: remove price stickers, add a short handwritten note, and wrap it simply. For hostel and office exchanges, a useful item plus a note about why you picked it feels more personal than a costlier generic item. Keep the total — gift plus wrapping — inside the agreed budget so nobody feels short-changed.',
      },
      {
        heading: 'A sensible shortlist order',
        body:
          'Start with the gifts-under-₹499 collection below, filter by the person’s routine, then check size, pack quantity and delivery date on Amazon. Prices on Findora are stored snapshots and can change, so confirm the current price and variant before ordering. If your exchange is in a hostel or classroom, the Christmas decor collection has small festive items that double as gifts.',
      },
    ],
    faqs: [
      {
        question: 'What is a good Secret Santa gift under ₹499 in India?',
        answer:
          'Something used weekly: a desk lamp, notebook, mug, water bottle, photo frame or small organiser. Useful gifts survive the exchange; novelty items usually do not.',
      },
      {
        question: 'When should I order a Christmas gift online?',
        answer:
          'As early as you can in December, and always check the delivery estimate for your pincode on the product page. Keep a few days of buffer before the exchange date.',
      },
      {
        question: 'Is perfume a safe Secret Santa gift?',
        answer:
          'Only if you know the person’s taste and that they have no fragrance sensitivity. For someone you barely know, a neutral useful item is safer.',
      },
    ],
    relatedCollections: ['gifts-under-499', 'christmas-decor-under-499'],
    relatedLinks: [
      { label: 'See current deals', path: '/deals' },
      { label: 'How to spot a fake Amazon discount', path: '/guides/how-to-spot-fake-amazon-discounts' },
    ],
  },
  {
    slug: 'winter-essentials-under-499-india',
    title: 'Winter Essentials Under ₹499: Stay Warm Without Overspending',
    description:
      'A practical winter essentials checklist under ₹499 for Indian homes and hostels: lip care, moisturiser, hot water bags, socks, blankets and room comfort, in the order worth buying.',
    eyebrow: 'Winter essentials',
    intro:
      'Winter discomfort is mostly small and fixable: cracked lips, dry skin, cold feet and a bed that never quite warms up. None of that needs a big spend. This checklist orders the under-₹499 basics by how much daily comfort each one actually buys, so a hostel room or a first flat feels warmer without a pile of impulse purchases.',
    sections: [
      {
        heading: '1. Fix skin first — it is the cheapest comfort',
        body:
          'Dry, cracked skin is the winter problem you feel all day. A lip balm you will actually carry, a body lotion or cold cream for after showers, and a hand cream near the sink cover most of it. Check the pack size before comparing prices: a small tube at a low price can cost more per gram than a bigger pack, and a pump bottle usually gets used more consistently than a jar.',
        bullets: [
          'Lip balm: keep one in your bag and one at your desk, or it will not get used.',
          'Body lotion or cold cream: apply right after bathing for best effect.',
          'Sensitive skin: patch-test new products and prefer fragrance-light options.',
        ],
      },
      {
        heading: '2. Warm the bed, not the whole room',
        body:
          'Heating a whole room is expensive; warming where you sleep is not. A hot water bag at the feet, an extra blanket layer, and warm socks do most of the work in a hostel or rented room. With hot water bags, follow the filling instructions, check for leaks before first use, and never use boiling water — most burns come from overfilling, not from the bag itself.',
      },
      {
        heading: '3. Layers you will wear daily beat one heavy purchase',
        body:
          'Thermal inners, woollen socks and gloves get worn every day, which makes them better value than a single statement jacket. Check the size chart rather than guessing — winter layers that are too tight feel colder, not warmer. If you commute early or ride a two-wheeler, gloves and a neck warmer matter more than anything else on this list.',
      },
      {
        heading: '4. Small room comforts for evenings',
        body:
          'A mug for hot drinks, a small room heater only if your hostel or landlord allows one, and sealing the gap under the door with a draft stopper all help more than they cost. Check hostel rules before buying any heating appliance — many hostels ban them, and a confiscated heater is the worst-value purchase on this page.',
      },
      {
        heading: 'A sensible buying order',
        body:
          'Start with lip care and moisturiser, then a hot water bag and warm socks, then layers, then room comforts. Skip anything you will only use twice a season. Prices on Findora are stored snapshots and can change, so use the winter collection below as a shortlist and confirm the current price, size and variant on Amazon before ordering.',
      },
    ],
    faqs: [
      {
        question: 'What are the most useful winter essentials under ₹499?',
        answer:
          'Lip balm, body lotion or cold cream, a hot water bag, woollen socks and gloves. These solve the daily winter discomforts — dry skin, cold feet and a cold bed — for the least money.',
      },
      {
        question: 'Is a hot water bag safe to use every night?',
        answer:
          'Yes, if you follow the instructions: fill with hot (not boiling) water, expel excess air, check the stopper and seams for leaks, and use a cover so it is not against bare skin all night. Replace it if the rubber cracks or smells strongly.',
      },
      {
        question: 'Can I use a room heater in a hostel?',
        answer:
          'Many hostels ban personal heaters for fire-safety and load reasons, so check your hostel rules first. A hot water bag, extra blanket and warm layers usually solve the problem without breaking any rule.',
      },
    ],
    relatedCollections: ['winter-self-care-under-499', 'hostel-essentials-under-499'],
    relatedLinks: [
      { label: 'See current deals', path: '/deals' },
      { label: 'How to spot a fake Amazon discount', path: '/guides/how-to-spot-fake-amazon-discounts' },
    ],
  },
  {
    slug: 'small-room-decor-under-499-india',
    title: 'Small Room Decor Under ₹499: Photo Frames, Lights and Wall Picks',
    description:
      'Budget home decor ideas under ₹499 for small Indian rooms, hostels and rented flats: photo frame sets, fairy lights, wall hangings and cushion covers, with size and hanging checks before you order.',
    eyebrow: 'Home decor',
    intro:
      'A small room does not need a makeover; it needs two or three pieces that change how the wall and the light feel. Photo frames, warm fairy lights and one textile — a cushion cover or curtain — do most of the work for under ₹499 each, and all of them move with you when the room changes. The mistakes to avoid are sizing mistakes: frames too small for the wall, lights too short for the span, and hangings that need drilling in a rented room.',
    sections: [
      {
        heading: '1. Photo frames: buy the set, plan the wall',
        body:
          'A set of frames looks intentional where a single small frame looks lost. Before ordering, check the frame sizes in inches, whether the front is glass or acrylic (acrylic is safer in hostels and kids’ rooms), and whether prints are included or you need your own photos printed. Lay the arrangement on the bed first, then hang — most crooked galleries were never planned on a flat surface.',
        bullets: [
          'Check each frame size, not only the number of frames in the set.',
          'Acrylic fronts survive hostel moves better than glass.',
          'Adhesive hooks suit rented walls; check the weight limit per hook.',
        ],
      },
      {
        heading: '2. Fairy lights: length and power source decide everything',
        body:
          'Warm-white string lights change a room more per rupee than almost anything else, but only if they reach. Measure the span you want to cover and add slack for draping. USB-powered lights work from a power bank or laptop in a hostel; battery ones need cells you will forget to replace; plug-in ones need a socket near the wall. Check whether the listing is indoor-only before using lights on a balcony.',
      },
      {
        heading: '3. One textile beats five small knick-knacks',
        body:
          'Cushion covers, a bedsheet in a calmer colour, or a light curtain changes the largest visible surface in the room. Check cushion size (16×16 and 18×18 inches are both common and not interchangeable) and curtain length against your window before ordering. Washable cotton blends are easier to live with than delicate fabrics in a shared room.',
      },
      {
        heading: '4. Wall hangings without drilling',
        body:
          'Tapestries, dream catchers, wall stickers and hanging planters add height to bare walls. In rented rooms and hostels, prefer adhesive hooks and removable stickers, and test a small patch first — cheap stickers can peel paint on removal. Keep hangings away from kitchen steam and bathroom humidity, which warp paper-based decor quickly.',
      },
      {
        heading: 'A sensible buying order',
        body:
          'Start with lights for the evening feel, then a frame set for the main wall, then one textile. Skip themed decor you will tire of in a month. Prices on Findora are stored snapshots and can change, so use the home decor collection below as a shortlist and confirm the current price, size and pack quantity on Amazon before ordering.',
      },
    ],
    faqs: [
      {
        question: 'What home decor makes the biggest difference under ₹499?',
        answer:
          'Warm fairy lights and a photo frame set. Lights change how the room feels at night, and a planned frame arrangement makes a bare wall look finished. Both move easily between rooms.',
      },
      {
        question: 'How do I hang decor in a rented room without drilling?',
        answer:
          'Use adhesive hooks rated for the item’s weight and removable wall stickers. Test stickers on a hidden patch first, and keep heavy frames on hooks, not tape.',
      },
      {
        question: 'Are photo frame sets sold with photos included?',
        answer:
          'It varies. Some sets include sample prints, others are frames only. Check the listing details for what is in the box and the exact frame sizes before ordering.',
      },
    ],
    relatedCollections: ['home-decor-under-499', 'gifts-under-499'],
    relatedLinks: [
      { label: 'Browse home decor', path: '/category/home-decor' },
      { label: 'How to spot a fake Amazon discount', path: '/guides/how-to-spot-fake-amazon-discounts' },
    ],
  },
  {
    slug: 'wedding-jewellery-under-499-india',
    title: 'Wedding Jewellery Under ₹499: Kundan, Jhumkas and Sets That Photograph Well',
    description:
      'Budget wedding-guest jewellery under ₹499 for Indian outfits: kundan and pearl necklace sets, jhumkas, chokers and bangles, with finish, weight and skin-sensitivity checks before you order.',
    eyebrow: 'Wedding jewellery',
    intro:
      'Wedding season does not need real gold to look finished. A kundan or pearl set, one pair of statement jhumkas, or a choker matched to your neckline does most of the work in photos — and imitation sets under ₹499 let you match a different outfit at every function. The catches are finish and comfort: plating that looks yellow in daylight, earrings too heavy for a four-hour function, and clasps that give up during the baraat.',
    sections: [
      {
        heading: '1. Match the set to the neckline first',
        body:
          'A choker suits deep or wide necklines and blouses with heavy embroidery at the border. A longer necklace set works with high-neck blouses, kurtis and anarkalis where a choker would crowd the collar. If your outfit already has heavy work near the neck, skip the necklace and spend the budget on bigger earrings instead — one focal piece photographs better than three competing ones.',
        bullets: [
          'Deep neckline: choker or short kundan set.',
          'High neck or heavy border: jhumkas and bangles, no necklace.',
          'Saree with plain blouse: a full necklace-and-earrings set carries the look.',
        ],
      },
      {
        heading: '2. Kundan, pearl, oxidised or AD: pick by outfit colour',
        body:
          'Kundan and polki-style sets pair with red, maroon, green and other deep festive colours. Pearl sets soften pastel and ivory outfits and suit daytime functions. Oxidised silver suits cotton sarees, kurtis and indo-western looks, but can look dull against heavy silk. American-diamond (AD) sets read as evening sparkle and work best under reception lighting. Check whether the listing photos show the set on a model — flat-lay photos hide how large the pendant actually is.',
      },
      {
        heading: '3. Weight and hooks decide whether you last the function',
        body:
          'Heavy jhumkas are the most common regret. Look for weight in the listing details, prefer push-back or screw-back closures over thin hooks for large earrings, and keep a pair of small studs in your bag as a backup. If your ears are sensitive, look for listings that mention nickel-free or hypoallergenic posts, and avoid wearing a brand-new set for the first time at the main function.',
      },
      {
        heading: '4. Plating, storage and what \u201cgold-plated\u201d really means',
        body:
          'Budget sets are alloy with a plated finish, so the colour will change with sweat, perfume and storage. Spray perfume before wearing jewellery, not after. Store each set in its own pouch or zip bag, away from bathroom humidity, and wipe it dry after the function. Treat the discount percentage as decoration: compare the final price, the number of pieces in the set, and whether bangles or a maang tikka are actually included.',
      },
      {
        heading: 'A sensible buying order',
        body:
          'Start with one versatile kundan or pearl set that matches two outfits, then add statement jhumkas, then bangles in a finish you already own. Order early enough to exchange a broken clasp before the function date. Prices on Findora are stored snapshots and can change, so use the wedding jewellery collection below as a shortlist and confirm the current price, set contents and delivery date on Amazon before ordering.',
      },
    ],
    faqs: [
      {
        question: 'Can wedding jewellery under ₹499 look good in photos?',
        answer:
          'Yes, if the finish matches your outfit and the piece is sized right. Kundan and pearl sets photograph well under warm function lighting. Check model photos for pendant and earring size before ordering.',
      },
      {
        question: 'How do I stop imitation jewellery from turning black?',
        answer:
          'Keep it away from perfume, sweat and humidity. Wear it after makeup and perfume, wipe it dry after use, and store each set separately in a pouch or zip bag.',
      },
      {
        question: 'What should I check before ordering a jewellery set online?',
        answer:
          'The number of pieces included, earring closure type and weight, plating colour in daylight photos, and the delivery date against your function date.',
      },
    ],
    relatedCollections: ['wedding-jewellery-under-499', 'ethnic-fashion-under-499'],
    relatedLinks: [
      { label: 'Browse jewellery', path: '/category/jewellery' },
      { label: 'How to spot a fake Amazon discount', path: '/guides/how-to-spot-fake-amazon-discounts' },
    ],
  },
  {
    slug: 'new-year-room-and-desk-reset-under-499',
    title: 'New Year Room & Desk Reset Under ₹499: Small Changes That Stick',
    description:
      'A January room and desk reset under ₹499 for Indian students and first-job budgets: a planner you will actually open, desk storage, warm light and one decor change per corner.',
    eyebrow: 'New Year reset',
    intro:
      'Most January resets fail because they try to redo everything at once. A reset that sticks is smaller: one place to plan the day, a desk surface you can see, light that makes the room feel calm, and a single decor change where your eyes land first. Each piece below stays under ₹499, so you can start with one corner instead of a full makeover.',
    sections: [
      {
        heading: '1. Start with the planner, not the decor',
        body:
          'A dated planner, desk calendar or plain journal only works if it lives where you sit every morning. Choose the format you already open: a desk calendar if you glance at dates, a planner if you write task lists, a journal if you think on paper. Check the page count, whether pages are dated or undated, and the paper thickness if you use gel or fountain pens.',
        bullets: [
          'Undated planners survive a skipped week; dated ones suit fixed routines.',
          'A5 is the hostel-desk sweet spot; A4 needs real desk depth.',
          'Buy one pen you like holding — it decides whether the planner gets used.',
        ],
      },
      {
        heading: '2. Clear the desk surface before organising it',
        body:
          'Storage only helps after the surface is visible. One pen stand, one cable organiser and one small tray or storage box cover most student desks. Measure the desk depth before ordering, and prefer organisers with a flat back that sit against the wall instead of eating the middle of the desk.',
      },
      {
        heading: '3. Warm light changes the room more than new furniture',
        body:
          'A warm desk lamp, fairy lights or a scented candle shifts how a small room feels in the evening, which is when most students and working professionals actually see it. In hostels, check the rules on candles and plug-in lights first; battery fairy lights are usually the safe option. For candles, look for burn-time in hours, not just jar size.',
      },
      {
        heading: '4. One decor change per corner, not five',
        body:
          'A photo frame, wall hanging, small plant or fresh bedsheet in one corner reads as a reset; five new objects read as clutter. Pick the corner you face from your bed or desk chair. If you rent or live in a hostel, choose decor that needs no drilling — adhesive hooks, leaning frames and tabletop pieces move with you.',
      },
      {
        heading: 'A sensible buying order',
        body:
          'Planner first, then desk storage, then light, then one decor piece. Spread it across January instead of buying everything in the first week — you will know by week two what the room actually needs. Prices on Findora are stored snapshots and can change, so use the New Year reset collection below as a shortlist and confirm the current price and variant on Amazon before ordering.',
      },
    ],
    faqs: [
      {
        question: 'What is the cheapest way to reset a room for the New Year?',
        answer:
          'Start with a planner or desk calendar and one storage piece that clears your desk surface. Both together usually stay under ₹499 and change how the room works every day, which decor alone does not.',
      },
      {
        question: 'What can I change in a hostel room without breaking rules?',
        answer:
          'Battery fairy lights, a desk lamp, adhesive-hook decor, photo frames and storage boxes are usually allowed. Check your hostel rules on candles, plug-in lights and wall stickers before ordering.',
      },
      {
        question: 'Dated or undated planner for a January start?',
        answer:
          'Dated if you plan every day and want calendar structure; undated if your schedule is irregular or you often skip days, since no pages go to waste.',
      },
    ],
    relatedCollections: ['new-year-reset-under-499', 'college-desk-setup-under-1000', 'home-decor-under-499'],
    relatedLinks: [
      { label: 'Browse study & stationery', path: '/category/study-stationery' },
      { label: 'How to spot a fake Amazon discount', path: '/guides/how-to-spot-fake-amazon-discounts' },
    ],
  },
];

export const collectionPages: CollectionPage[] = [
  {
    slug: 'hostel-essentials-under-499',
    title: 'Hostel Essentials Under ₹499',
    description:
      'Useful hostel essentials under ₹499 for Indian students: storage, charging, lighting, laundry, bottles and small room upgrades. Prices can change on Amazon.',
    eyebrow: 'Student living',
    intro:
      'Small products that solve shared-room problems: charging, storage, laundry, lighting and daily comfort. Use this as a shortlist, check hostel rules for electrical items, and confirm the current price and variant on Amazon.',
    maxPrice: 499,
    categories: [
      'Home & Kitchen',
      'Bedding & Storage',
      'Study & Stationery',
      'Office Products',
      'Chargers & Cables',
      'Cables & Adapters',
      'Health & Personal Care',
      'Appliances',
    ],
    keywords: [
      'hostel',
      'storage box',
      'organizer',
      'organiser',
      'laundry',
      'desk lamp',
      'extension board',
      'water bottle',
      'lunch box',
      'pillow',
      'bedsheet',
      'blanket',
      'towel',
      'hanger',
      'charging cable',
      'usb cable',
      'kettle',
      'bucket',
      'mug',
    ],
    excludeKeywords: ['car ', 'pet', 'dog', 'cat ', 'baby', 'toy', 'gaming', 'makeup', 'lipstick'],
    buyingTips: [
      'Measure shelf and cupboard space before buying storage.',
      'Check hostel rules before buying kettles, heaters or extension boards.',
      'Prefer washable, foldable and multi-purpose items.',
    ],
    relatedGuides: ['hostel-essentials-checklist-under-499', 'college-desk-setup-under-1000'],
  },
  {
    slug: 'college-desk-setup-under-1000',
    title: 'College Desk Setup Picks Under ₹1,000',
    description:
      'College desk setup products under ₹1,000: laptop stands, mice, keyboards, lamps, organisers, notebooks and cables for hostel and study desks.',
    eyebrow: 'Desk setup',
    intro:
      'Start with comfort, not decoration. These picks focus on laptop height, input devices, lighting, cables and desk organisation for students and work-from-home corners.',
    maxPrice: 1000,
    categories: [
      'Computer Accessories',
      'Laptop Accessories',
      'Office Products',
      'Study & Stationery',
      'Chargers & Cables',
      'Cables & Adapters',
      'Gaming Accessories',
      'Mobile Accessories',
    ],
    keywords: [
      'laptop stand',
      'wireless mouse',
      'keyboard',
      'desk lamp',
      'desk organizer',
      'desk organiser',
      'pen stand',
      'notebook',
      'desk mat',
      'monitor stand',
      'headphone stand',
      'webcam',
      'usb cable',
      'charging cable',
      'cable organizer',
      'cable organiser',
    ],
    excludeKeywords: ['car ', 'pet', 'dog', 'cat ', 'baby', 'toy', 'phone holder for car'],
    buyingTips: [
      'Buy the item that fixes your biggest daily discomfort first.',
      'Check laptop size and desk depth before ordering a stand.',
      'Match cable wattage with your charger.',
    ],
    relatedGuides: ['college-desk-setup-under-1000', 'laptop-stand-vs-cooling-pad'],
  },
  {
    slug: 'kitchen-organisation-under-499',
    title: 'Kitchen Organisation Picks Under ₹499',
    description:
      'Kitchen organisation products under ₹499: storage jars, containers, racks, baskets and pantry helpers for small Indian kitchens and hostel cooking corners.',
    eyebrow: 'Kitchen organisation',
    intro:
      'A tidy kitchen starts with containers and storage that match how you cook. Measure shelf height, check capacity and lid type, and avoid buying a large set before you know what needs storing.',
    maxPrice: 499,
    categories: ['Home & Kitchen', 'Appliances', 'Bedding & Storage'],
    keywords: [
      'kitchen storage',
      'storage jar',
      'storage container',
      'airtight container',
      'pantry',
      'spice box',
      'masala box',
      'organizer',
      'organiser',
      'rack',
      'basket',
      'lunch box',
      'water bottle',
      'fridge storage',
      'vegetable storage',
    ],
    excludeKeywords: ['pet', 'dog', 'cat ', 'baby', 'toy', 'makeup', 'desk organizer', 'desk organiser'],
    buyingTips: [
      'Check capacity in litres or millilitres, not only pack count.',
      'Measure shelf height before buying tall jars.',
      'Confirm whether lids are airtight or only dust covers.',
    ],
    relatedGuides: ['how-to-spot-fake-amazon-discounts'],
  },
  {
    slug: 'christmas-decor-under-499',
    title: 'Christmas Decor Under ₹499',
    description:
      'Christmas decor under ₹499 for homes, hostels and small rooms: ornaments, fairy lights, wreaths, torans and festive accents. Check current Amazon prices.',
    eyebrow: 'Festive decor',
    intro:
      'Festive decor does not need a full room makeover. Ornaments, warm lights and one focal piece can change a hostel desk, balcony or living-room corner without taking much storage space after the season.',
    maxPrice: 499,
    categories: ['Home Decor', 'Home & Kitchen', 'Smart Home', 'Toys & Games'],
    keywords: [
      'christmas',
      'xmas',
      'tree ornament',
      'ornaments',
      'fairy lights',
      'string lights',
      'wreath',
      'toran',
      'santa',
      'star light',
      'festive decor',
      'hanging balls',
    ],
    excludeKeywords: [
      'pet',
      'dog',
      'cat ',
      'baby clothes',
      'costume',
      'toy',
      'toddler',
      'montessori',
      'educational block',
    ],
    buyingTips: [
      'Check light length, power source and indoor/outdoor rating.',
      'Count ornaments in the pack before comparing prices.',
      'Choose reusable decor if storage space is limited.',
    ],
    relatedGuides: ['christmas-secret-santa-gifts-under-499', 'how-to-spot-fake-amazon-discounts'],
  },
  {
    slug: 'winter-self-care-under-499',
    title: 'Winter Self-Care Picks Under ₹499',
    description:
      'Winter self-care products under ₹499: lip care, moisturisers, lotions, hot water bags, blankets and everyday cold-weather comfort picks.',
    eyebrow: 'Winter self-care',
    intro:
      'Cold weather makes small comforts matter: lip care, moisturiser, warm layers and a hot water bag for tired evenings. Check ingredients, size and usage instructions, especially for sensitive skin.',
    maxPrice: 499,
    categories: [
      'Beauty',
      'Beauty & Personal Care',
      'Health & Personal Care',
      'Grooming',
      'Home & Kitchen',
      'Bedding & Storage',
      'Fashion',
    ],
    keywords: [
      'lip balm',
      'lip scrub',
      'moisturizer',
      'moisturiser',
      'body lotion',
      'hand cream',
      'body butter',
      'hot water bag',
      'heating pad',
      'blanket',
      'socks',
      'gloves',
      'face cream',
      'cold cream',
      'winter',
    ],
    excludeKeywords: ['pet', 'dog', 'cat ', 'baby', 'toy', 'car '],
    buyingTips: [
      'Check product size; small packs can look cheaper than they are.',
      'Patch-test new skincare if your skin is sensitive.',
      'Follow hot-water-bag safety instructions and inspect for leaks.',
    ],
    relatedGuides: ['winter-essentials-under-499-india', 'how-to-spot-fake-amazon-discounts'],
  },
  {
    slug: 'gifts-under-499',
    title: 'Gifts Under ₹499 That Feel Useful',
    description:
      'Gift ideas under ₹499: mugs, lamps, jewellery, puzzles, photo frames, wallets and small useful products for students, friends and family.',
    eyebrow: 'Budget gifts',
    intro:
      'A good budget gift is specific and useful, not merely discounted. Choose based on the person’s routine: desk, room, travel, reading, games or self-care. Confirm delivery date before ordering for an occasion.',
    maxPrice: 499,
    categories: [
      'Jewellery',
      'Home Decor',
      'Toys & Games',
      'Beauty',
      'Health & Personal Care',
      'Bags & Luggage',
      'Watches',
      'Office Products',
      'Study & Stationery',
    ],
    keywords: [
      'gift',
      'mug',
      'lamp',
      'necklace',
      'jewellery set',
      'puzzle',
      'board game',
      'photo frame',
      'keychain',
      'wallet',
      'perfume',
      'candle',
      'teddy',
      'watch',
      'notebook',
      'water bottle',
    ],
    excludeKeywords: ['pet', 'dog', 'cat ', 'baby', 'car ', 'replacement', 'refill'],
    buyingTips: [
      'Check delivery date before buying for a birthday or festival.',
      'Avoid personal-care gifts if you do not know allergies or preferences.',
      'Pack quantity and size matter more than the discount badge.',
    ],
    relatedGuides: [
      'christmas-secret-santa-gifts-under-499',
      'small-room-decor-under-499-india',
      'how-to-spot-fake-amazon-discounts',
      'budget-earbuds-buying-guide-india',
      'wedding-jewellery-under-499-india',
    ],
  },
  {
    slug: 'home-decor-under-499',
    title: 'Home Decor Under ₹499: Photo Frames, Lights & Wall Decor',
    description:
      'Home decor picks under ₹499 for small rooms, hostels and rented flats in India: photo frame sets, fairy lights, wall hangings, cushion covers and candles. Prices can change on Amazon.',
    eyebrow: 'Home decor',
    intro:
      'Small-room decor that earns its wall space: photo frame sets, warm fairy lights, wall hangings and cushion covers under ₹499. Check sizes, pack quantity and how each piece hangs — especially in rented rooms where drilling is not an option — and confirm the current price and variant on Amazon.',
    maxPrice: 499,
    categories: ['Home Decor', 'Home & Kitchen', 'Bedding & Storage'],
    keywords: [
      'photo frame',
      'wall decor',
      'wall hanging',
      'fairy lights',
      'string lights',
      'cushion cover',
      'dream catcher',
      'wall sticker',
      'tapestry',
      'candle',
      'vase',
      'artificial plant',
      'curtain',
      'wall clock',
      'showpiece',
      'home decor',
      'planter',
      'plant stand',
      'planter stand',
      'flower pot',
    ],
    excludeKeywords: ['pet', 'dog', 'cat ', 'baby', 'toy', 'car ', 'christmas', 'xmas', 'santa'],
    buyingTips: [
      'Check frame and cushion sizes in inches before comparing prices.',
      'Measure the span before buying fairy lights; check the power source.',
      'In rented rooms, prefer adhesive hooks over drilling.',
    ],
    relatedGuides: ['small-room-decor-under-499-india', 'how-to-spot-fake-amazon-discounts'],
  },
  {
    slug: 'wedding-jewellery-under-499',
    title: 'Wedding Jewellery Under ₹499: Kundan Sets, Jhumkas & Chokers',
    description:
      'Wedding-guest jewellery under ₹499 for Indian outfits: kundan and pearl necklace sets, jhumkas, chokers, bangles and maang tikkas. Prices can change on Amazon.',
    eyebrow: 'Wedding jewellery',
    intro:
      'Imitation sets that finish a wedding outfit without the gold bill: kundan and pearl necklace sets, statement jhumkas, chokers and bangles under ₹499. Check set contents, earring weight and closure type, and confirm the delivery date against your function before ordering.',
    maxPrice: 499,
    categories: ['Jewellery', 'Fashion'],
    keywords: [
      'kundan',
      'necklace set',
      'jewellery set',
      'jhumka',
      'choker',
      'earrings',
      'bangle',
      'maang tikka',
      'pearl necklace',
      'oxidised',
      'bridal',
      'wedding jewellery',
      'anklet',
      'nose ring',
      'necklace',
      'jhumki',
      'earring',
      'bracelet',
      'pendant',
      'mangalsutra',
    ],
    excludeKeywords: ['pet', 'dog', 'cat ', 'baby', 'toy', 'car ', 'men ', 'wallet', 'watch', 'christmas', 'xmas', 'wreath', 'santa', 'ornament'],
    buyingTips: [
      'Check how many pieces the set actually includes before comparing prices.',
      'Heavy jhumkas need push-back or screw-back closures for long functions.',
      'Order early enough to exchange a broken clasp before the function date.',
    ],
    relatedGuides: ['wedding-jewellery-under-499-india', 'how-to-spot-fake-amazon-discounts'],
  },
  {
    slug: 'budget-earbuds-under-999',
    title: 'Budget Earbuds Under ₹999: TWS & Neckbands for Calls and Music',
    description:
      'Budget true-wireless earbuds and neckbands under ₹999 in India for calls, classes and daily music. Compare battery claims, fit and charging before you buy. Prices can change on Amazon.',
    eyebrow: 'Budget earbuds',
    intro:
      'Under ₹999, earbuds live or die on three things: call clarity, fit that stays put, and honest battery life. This shortlist keeps to true-wireless buds and neckbands in that budget — check total playtime with the case (not just the buds), the Bluetooth version, and whether fast charging is included before ordering.',
    maxPrice: 999,
    categories: ['Headphones & TWS', 'Earbuds', 'Audio', 'Mobile Accessories'],
    keywords: [
      'earbuds',
      'tws',
      'airdopes',
      'true wireless',
      'neckband',
      'wireless earphones',
      'bluetooth earphones',
      'buds',
      'in ear earbuds',
      'gaming earbuds',
    ],
    excludeKeywords: ['case cover', 'cover for', 'pouch', 'stand', 'holder', 'speaker', 'smartwatch', 'wired', 'replacement', 'ear tips', 'cleaning', 'cleaner'],
    buyingTips: [
      'Compare total playtime with the charging case, not buds-only hours.',
      'For calls in noisy places, look for quad mics or ENC in the listing.',
      'Check the warranty period and service network before choosing a lesser-known brand.',
    ],
    relatedGuides: ['budget-earbuds-buying-guide-india', 'how-to-spot-fake-amazon-discounts'],
  },
  {
    slug: 'ethnic-fashion-under-499',
    title: 'Ethnic Fashion Under ₹499: Kurtis, Sarees & Temple Jewellery',
    description:
      'Everyday ethnic fashion under ₹499 for Indian wardrobes: cotton kurtis, sarees, dupattas and temple jewellery sets for college, office and small functions. Prices can change on Amazon.',
    eyebrow: 'Ethnic fashion',
    intro:
      'Ethnic staples that work on a student or first-job budget: breathable cotton kurtis, easy-drape sarees, dupattas and temple jewellery under ₹499. Check fabric composition (cotton vs rayon changes comfort a lot in Indian summers), the size chart in inches, and whether a blouse piece is included before ordering.',
    maxPrice: 499,
    categories: ['Ethnic Wear', 'Fashion', 'Apparels', 'Jewellery'],
    keywords: [
      'kurti',
      'kurta',
      'saree',
      'dupatta',
      'ethnic',
      'temple jewellery',
      'anarkali',
      'lehenga',
      'palazzo',
      'salwar',
      'churidar',
      'banarasi',
      'jhumka',
      'jhumki',
      'earrings',
      'shawl',
      'stole',
      'payal',
      'blouse',
      'sharara',
      'tunic',
    ],
    excludeKeywords: ['pet', 'dog', 'cat ', 'baby', 'toy', 'car ', 'christmas', 'xmas', 'santa', 'kids', 'boys', 'girls dress', 'bed sheet', 'bedsheet', 'hanger', 'pillow cover', 'curtain'],
    buyingTips: [
      'Check the fabric: cotton and cotton-blend breathe better than pure rayon or polyester.',
      'Use the size chart in inches, not S/M/L labels, which vary by seller.',
      'For sarees, confirm whether the blouse piece is included or sold separately.',
    ],
    relatedGuides: ['wedding-jewellery-under-499-india', 'how-to-spot-fake-amazon-discounts'],
  },
  {
    slug: 'new-year-reset-under-499',
    title: 'New Year Reset Under ₹499: Planners, Desk Storage & Cosy Corners',
    description:
      'New Year room and desk reset picks under ₹499 in India: 2027 planners and desk calendars, desk organisers, scented candles, fairy lights, photo frames and small storage. Prices can change on Amazon.',
    eyebrow: 'New Year reset',
    intro:
      'A January reset that fits a student or first-job budget: a planner or desk calendar you will actually open, storage that clears the desk surface, warm light for evenings, and one decor change per corner. Check planner size and page count, organiser dimensions against your desk, and hostel rules on candles before ordering.',
    maxPrice: 499,
    categories: [
      'Study & Stationery',
      'Office Products',
      'Home Decor',
      'Bedding & Storage',
      'Home & Kitchen',
    ],
    keywords: [
      'planner',
      'desk calendar',
      'calendar 2027',
      'journal',
      'diary',
      'desk organizer',
      'desk organiser',
      'pen stand',
      'storage box',
      'scented candle',
      'fairy lights',
      'photo frame',
      'wall hanging',
      'cable organizer',
      'cable organiser',
      'desk mat',
      'notebook',
      'artificial plant',
      'table lamp',
      'desk lamp',
    ],
    excludeKeywords: ['christmas', 'xmas', 'santa', 'pet', 'dog', 'cat ', 'baby', 'toy', 'car ', 'makeup', 'lipstick', 'kitchen', 'unicorn', 'toran', 'innerwear', 'kids'],
    buyingTips: [
      'Undated planners survive skipped weeks; check page count and paper thickness.',
      'Measure desk depth before buying organisers — flat-back designs save space.',
      'In hostels, prefer battery fairy lights and check candle rules first.',
    ],
    relatedGuides: ['new-year-room-and-desk-reset-under-499', 'college-desk-setup-under-1000', 'small-room-decor-under-499-india'],
  },
];

export const guideBySlug = new Map(guidePages.map((guide) => [guide.slug, guide]));
export const collectionBySlug = new Map(
  collectionPages.map((collection) => [collection.slug, collection])
);
