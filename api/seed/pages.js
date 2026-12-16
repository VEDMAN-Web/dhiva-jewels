// Starting content for every page. After the first seed, everything here is edited in the admin panel.
// The two policy pages. Also used to add them to a store that is already live.
export const policies = (s) => [
  { key: 'privacy-policy', path: '/privacy-policy', name: 'Privacy policy', sections: [
    s('band', { title: 'Privacy Policy', text: "What we know about you, why we need it and how you stay in control.", mood: 'emerald' }),
    s('text', { title: "In short", text: "We collect only what we need to pack your order, deliver it and help you afterwards.\n\nWe do not sell your details to anyone. We do not use cookies to follow you around the internet." }),
    s('text', { title: "What we collect", text: "When you place an order: your name, phone number, delivery address, the pieces you bought and any gift note you write.\n\nWhen you ask for updates: your WhatsApp number and the date you signed up.\n\nWhen you send us a message: your phone number, your order number if you add it, and what you write.\n\nWhen you browse: which pages are opened, what kind of device is used and which website or app you came from. We count visits without cookies. Your internet address is turned into a code that changes every day, so we cannot use it to recognise you later." }),
    s('text', { title: "What stays on your phone or computer", text: "Your bag and the pieces you save with the heart are kept inside your own browser. We cannot see them until you place an order. Clearing your browser data removes them." }),
    s('text', { title: "Why we use your details", text: "To take, pack and deliver your order, and to collect cash on delivery.\n\nTo answer your questions and handle returns.\n\nTo send you news about new pieces, only if you asked for it.\n\nTo keep the bills and records that the law asks us to keep, and to stop misuse of the store." }),
    s('text', { title: "Who sees them", text: "Courier partners get your name, address and phone number so that they can reach you.\n\nThe company that runs our server stores the store data for us. Our server is in Bengaluru, India.\n\nWhatsApp is used to talk to you when you contact us there or ask for updates. Their own privacy policy applies inside their app.\n\nWe share details with the authorities only when the law requires it." }),
    s('text', { title: "How long we keep them", text: "Order records are kept for as long as tax and consumer laws require. Messages are kept until your question is solved and for a reasonable time after that. Your WhatsApp number stays on our list until you ask us to remove it." }),
    s('text', { title: "Your choices and rights", text: "You can ask us what details we have about you, ask us to correct them, or ask us to delete them. We will delete everything that the law does not require us to keep.\n\nYou can stop WhatsApp updates at any time by replying STOP or by sending us a message. You can also name another person to use these rights for you.\n\nTo use any of these rights, send us a message from the Help page with the phone number you ordered with. If you are not happy with our answer, you can write to the grievance officer named below, and after that to the Data Protection Board of India." }),
    s('text', { title: "Keeping details safe", text: "The store uses a secure connection on every page. Only people who work on your order can open it, each with their own login. No system is perfect, so if something ever goes wrong with your details we will tell you and the authorities as the law requires." }),
    s('text', { title: "Children", text: "The store is meant for adults. If you are under 18, please ask a parent or guardian to place the order for you." }),
    s('text', { title: "Changes to this policy", text: "If we change how we use your details, we will update this page and change the date below.\n\nLast updated: 17 December 2026." }),
    s('business'),
  ], seo: { title: 'Privacy Policy | Dhiva', description: "Read what details Dhiva collects when you shop, why we need them, who we share them with and how to see, correct or delete them." } },
  { key: 'terms-and-conditions', path: '/terms-and-conditions', name: 'Terms and conditions', sections: [
    s('band', { title: 'Terms and Conditions', text: "The rules for shopping with us, in plain words.", mood: 'wine' }),
    s('text', { title: "About these terms", text: "These terms apply when you use this website or buy from Dhiva. By placing an order you agree to them. Please read them together with our Privacy policy and our Delivery and returns page." }),
    s('text', { title: "Who can order", text: "You need to be 18 or older to place an order. If you are younger, a parent or guardian can order for you. Please give a correct name, address and phone number so that the courier can reach you." }),
    s('text', { title: "What we sell", text: "Every piece on this website is imitation jewellery. Gold colour and silver colour describe how a piece looks. They do not mean that it is made of gold or silver.\n\nWe try to show colours and sizes as they are. Screens differ and some pieces are finished by hand, so small differences can happen. If you have a skin allergy, please ask us about the material before you buy." }),
    s('text', { title: "Prices and offers", text: "Prices are in Indian rupees and include all taxes. Any delivery charge is shown before you place the order.\n\nThe box offer gives you a set number of pieces for one fixed price. It is applied by itself in your bag to the pieces where it saves you the most. Offers can change or end at any time, but never after you have placed your order.\n\nIf a price is clearly wrong because of a mistake, we will contact you before we send anything, and you can cancel without any cost." }),
    s('text', { title: "Placing an order", text: "Your order is placed when you see an order number. We may have to cancel an order if a piece is out of stock, if the address cannot be reached, or if we see signs of misuse. If that happens we tell you, and anything you have already paid comes back to you in full." }),
    s('text', { title: "Payment", text: "You can pay in cash when the box reaches you. Please keep the exact amount ready if you can. Other ways to pay are shown at checkout when they are available." }),
    s('text', { title: "Delivery", text: "We deliver within India. Delivery times are our best estimate and not a promise, because weather, holidays and couriers can cause delays. The box becomes yours, and your responsibility, when it is handed to you or to someone at your address." }),
    s('text', { title: "Cancelling an order", text: "You can cancel free of charge until your order has been sent. Send us a message from the Help page with your order number. After it has been sent, please use the return steps." }),
    s('text', { title: "Returns and refunds", text: "How many days you have, what state the piece should be in and how to send it back are explained on the Delivery and returns page.\n\nIf a piece reaches you broken, or is not what you ordered, send us a photo and we will replace it or give your money back, including delivery. Refunds are made to your bank account or UPI after the piece is back with us and checked.\n\nNothing in these terms takes away the rights that Indian consumer law gives you." }),
    s('text', { title: "Looking after your pieces", text: "Water, sweat, perfume and rough handling wear down imitation jewellery over time. Our Jewellery care page shows how to keep it bright. Normal wear is not a fault." }),
    s('text', { title: "Using this website", text: "The Dhiva name, design, words and photos belong to us or to the people who let us use them. Please do not copy them for business use without asking. Please do not try to break, overload or misuse the website, and do not place orders that you do not mean to accept." }),
    s('text', { title: "What we are responsible for", text: "We are responsible for giving you the pieces you ordered, as described. If something goes wrong because of us, our responsibility is limited to the amount you paid for that order, except where the law does not allow such a limit." }),
    s('text', { title: "Complaints and disputes", text: "Please talk to us first. Most things are solved with one message. Every complaint is answered by the grievance officer named below. We confirm that we have received it within 48 hours and solve it within one month.\n\nYou can also call the National Consumer Helpline on 1915. These terms follow Indian law, and the courts in Surat, Gujarat, handle disputes unless consumer law lets you go to a court nearer to you." }),
    s('text', { title: "Changes to these terms", text: "We may update these terms. The version on this page on the day you order is the one that applies to that order.\n\nLast updated: 17 December 2026." }),
    s('business'),
  ], seo: { title: 'Terms and Conditions | Dhiva', description: "The terms for shopping at Dhiva: products, prices, the box offer, orders, cash on delivery, cancellations, returns and how to complain." } },
];

export function build(img, slug) {
  const s = (type, props = {}) => ({ type, live: true, props });
  const go = (label, href) => ({ label, href });
  const pick = (...keys) => keys.map((k) => slug[k]);
  const BOX = pick('filig', 'pearlh', 'leaf', 'satin', 'medal', 'engr', 'coins', 'moon', 'dots', 'tennis', 'knot', 'stack');

  const signup = s('signup', { title: 'Naya drop, sabse pehle tumhe', text: 'Leave your WhatsApp number and we will message you when new pieces land. You can stop it whenever you like.', buttonText: 'Tell me first' });

  const home = [
    s('hero', { heading: 'Imitation jewellery for every day', seconds: 5, badge: '₹199', badgeTop: 'Shuru', badgeBottom: 'se', products: pick('hoop', 'heartc', 'link', 'twin'), slides: [
      { image: img('hero-off-shoulder-hd', '50% 30%'), title: 'Nazar hategi nahi', text: 'Big earrings, stacked bangles and layered chains for the evenings when you walk in and the whole room looks up.', button: go('Shop party pieces', '/jewellery/party-wear'), mood: 'emerald' },
      { image: img('hero-curly-updo-hd', '45% 20%'), title: 'Thoda gold. Har roz.', text: 'Gold and silver imitation jewellery you can wear to class, to work and straight to dinner. Prices start at ₹199, so wear it daily.', button: go('Shop new in', '/jewellery'), mood: 'wine' },
      { image: img('hero-low-light-hd', '50% 20%'), title: 'Dim light, full glow', text: 'One pair of earrings and one good lamp. Pick the pieces that look even better once the sun goes down.', button: go('Shop earrings', '/jewellery/earrings'), mood: 'gold' },
      { image: img('hero-wine-lehenga-hd', '40% 20%'), title: 'Rani wali feeling', text: 'Chokers, bangles and rings for sangeet, reception and every cousin who is getting married this year. Dress like the main guest.', button: go('Shop wedding guest', '/jewellery/wedding-guest'), mood: 'wine' },
      { image: img('hero-flower-earring-hd', '70% 20%'), title: 'Dekhte reh jaoge', text: 'Bold lashes and bolder earrings. These are the pieces that start a conversation before you have even said hello to anyone.', button: go('Shop earrings', '/jewellery/earrings'), mood: 'emerald' },
      { image: img('hero-sunglasses-hd', '50% 20%'), title: 'Full filmy mood', text: 'Pearls, sunglasses and zero plans. Pick the pieces that make an ordinary Tuesday feel like your very own song shoot.', button: go('Shop college wear', '/jewellery/college-wear'), mood: 'gold' },
    ] }),
    s('ribbon'),
    s('arches', { title: 'Aaj kya pehnogi?', text: 'Start with one piece. The outfit will follow.', items: [['Necklaces', 'medal', 'necklaces'], ['Earrings', 'drop', 'earrings'], ['Rings', 'hring', 'rings'], ['Bracelets', 'satin', 'bracelets'], ['Silver tone', 'hearts', 'silver-tone'], ['Under ₹299', 'pstud', 'under-299'], ['Gifts', 'filig', 'gifts']].map(([label, k, c]) => ({ label, image: img(`${slug[k]}-1`), href: `/jewellery/${c}` })) }),
    s('productRow', { title: 'Fresh drops', text: 'Just landed, and every piece is under ₹599.', source: 'picked', products: pick('medal', 'drop', 'satin', 'pearlh', 'leaf'), limit: 5, look: 'emerald' }),
    s('vibes', { title: 'Vibe kya hai?', text: 'Tell us where you are going. We have the jewellery ready.', items: [
      { image: img('office-look-hd', '62% 20%'), title: 'Office wali', text: 'Neat, with a spark', href: '/jewellery/office-wear', color: '#0D3A2D' },
      { image: img('college-look-hd', '78% 20%'), title: 'College wali', text: 'Easy all day', href: '/jewellery/college-wear', color: '#A8701C' },
      { image: img('date-night-look-hd', '50% 10%'), title: 'Date night', text: 'Full shine', href: '/jewellery/party-wear', color: '#4B0A18' },
      { image: img('wedding-guest-look-hd', '42% 20%'), title: 'Shaadi guest', text: 'Steal the show', href: '/jewellery/wedding-guest', color: '#7A2E12' },
    ] }),
    s('productRow', { title: '₹299 ke andar', text: 'Chai money prices, full shine.', source: 'picked', products: pick('huggie', 'trio', 'bead', 'pstud', 'stone'), limit: 5, look: 'light', button: go('See all under ₹299', '/jewellery/under-299') }),
    s('spotlight', { title: 'Chandi wala mood', text: 'Silver tones for grey kurtas, black dresses and your oldest denim.', image: img('silver-look-hd', '52% 0%'), button: go('Shop silver tone', '/jewellery/silver-tone'), products: pick('hearts', 'pearl1', 'tennis2', 'tennis') }),
    s('boxBuilder', { title: 'Teen uthao, ₹999 do', products: BOX.slice(0, 6), size: 'small' }),
    s('blogRow', { title: 'Thodi gupshup', text: 'Short reads on wearing, caring and gifting.', limit: 3, button: go('Read the blog', '/blog') }),
    s('trustBar', { items: [{ icon: 'cash', text: 'Cash on delivery' }, { icon: 'return', text: '7 day returns' }, { icon: 'box', text: 'Free gift box' }, { icon: 'chat', text: 'WhatsApp help' }] }),
    signup,
  ];

  const story = [
    s('band', { title: 'About Dhiva imitation jewellery', hook: 'Locker mein nahi. Tum pe.', text: 'Jewellery looks best on a person who is out living her day. That is the whole idea behind Dhiva.', mood: 'wine' }),
    s('story', { title: 'Roz ka gold', image: img('story-portrait-hd', '50% 0%'), side: 'left', text: 'Most of us own one good set. It comes out for weddings, gets photographed twice and goes back into the locker by Monday. The rest of the week, our necks and ears go bare.\n\nDhiva is for the rest of the week. We make gold and silver imitation jewellery that looks rich, feels light and costs little enough to wear without worry.' }),
    s('story', { title: 'Seedhi baat', image: img('story-sari-hd', '50% 5%'), side: 'right', text: 'Our pieces are imitation jewellery and we say so on every page. You should know what you are buying, what it costs and how to keep it shining, before you pay.\n\nIf a piece does not feel right when you open the box, send it back within 7 days. We keep the deal simple on purpose.' }),
    s('points', { title: 'What you can count on', text: 'Four things we will not change.', look: 'emerald', items: [{ title: 'Fair prices', text: 'Pieces start at ₹199 and any 3 cost ₹999. You never need a coupon code.' }, { title: 'Clear words', text: 'We call it imitation jewellery, because that is what it is.' }, { title: 'Easy returns', text: 'You have 7 days to decide once the box reaches your door.' }, { title: 'Pretty boxes', text: 'Every order is packed as a gift, even when the gift is for you.' }] }),
    s('callout', { title: 'Ab tumhari baari', text: 'Start with one small piece and wear it tomorrow.', button: go('Shop new in', '/jewellery') }),
    signup,
  ];

  const faqs = [
    ['Where is my order?', 'Open Track order to see every step, right up to your door. You need your order number and the phone number you ordered with.'],
    ['Can I pay when it arrives?', 'Yes. Choose cash on delivery at checkout and pay when the box is in your hands.'],
    ['How do I return a piece?', 'Message us within 7 days of delivery with your order number. Keep the piece unworn and in its original box, and we will tell you the next step.'],
    ['How does 3 for ₹999 work?', 'Put any 3 pieces in your bag and the total changes to ₹999 for those 3. Add 6 pieces and you pay ₹1,998.'],
    ['Is this real gold or silver?', 'No. Dhiva sells imitation jewellery in gold and silver colours. It is made for daily wear and priced for it.'],
    ['Can you send it as a gift?', 'Every order comes in a gift box. Write your note at checkout and we will place it inside.'],
  ];
  const care = [
    { title: 'Last on, first off', text: 'Put it on once your perfume, cream and make-up are dry. Take it off first when you are back home.' },
    { title: 'Keep it dry', text: 'Remove it before a bath, a swim, the gym or Holi. Water and sweat dull the shine.' },
    { title: 'Wipe and store', text: 'Run a soft, dry cloth over each piece, then put it back in its own box so chains stay free of knots.' },
  ];

  const pages = [
    { key: 'home', path: '/', name: 'Home', sections: home, seo: { title: 'Dhiva | Gold and Silver Imitation Jewellery', description: 'Shop gold and silver colour imitation jewellery for college, office and parties. Earrings, necklaces, rings and bracelets from ₹199. Any 3 for ₹999.' } },
    { key: 'our-story', path: '/our-story', name: 'Our story', sections: story, seo: { title: 'Our Story | Dhiva', description: 'Why Dhiva makes everyday imitation jewellery in gold and silver colours, what we promise and what we will always tell you before you pay.' } },
    { key: 'help', path: '/help', name: 'Help', sections: [
      s('band', { title: 'Help with orders, returns and care', hook: 'Bolo, kya hua?', text: 'Answers on orders, returns and care. If yours is missing, send us a message.', mood: 'emerald' }),
      s('faq', { title: 'Questions we hear a lot', items: faqs.map(([q, a]) => ({ q, a })) }),
      s('contact', { title: 'Talk to us', text: 'Share your order number and tell us what went wrong. It helps us fix things in one go.' }),
    ], seo: { image: img('hero-off-shoulder-hd', '50% 30%'), title: 'Help and Support | Dhiva', description: 'Track an order, learn how returns work, how cash on delivery works and how the 3 for ₹999 offer is counted.' } },
    { key: 'shipping-and-returns', path: '/shipping-and-returns', name: 'Delivery and returns', sections: [
      s('band', { title: 'Delivery and returns', hook: 'Simple rakha hai', text: 'How your order reaches you and how to send something back.', mood: 'wine' }),
      s('points', { title: 'How it works', look: 'light', items: [{ title: 'Delivery', text: 'We send every order in a gift box and share the tracking link once it is on its way.' }, { title: 'Payment', text: 'Pay in cash when the box reaches you.' }, { title: 'Returns', text: 'Message us within 7 days of delivery. The piece should be unworn and in its original box.' }] }),
      s('callout', { title: 'Need to send something back?', text: 'Keep your order number ready.', button: go('Message us', '/help') }),
    ], seo: { image: img('hero-low-light-hd', '50% 20%'), title: 'Delivery and Returns | Dhiva', description: 'How Dhiva delivers your jewellery, how to pay on delivery and how to return a piece within 7 days.' } },
    { key: 'jewellery-care', path: '/jewellery-care', name: 'Jewellery care', sections: [
      s('band', { title: 'How to care for imitation jewellery', hook: 'Shine lambi chalegi', text: 'Three small habits that keep your pieces bright.', mood: 'emerald' }),
      s('points', { title: 'Do these three things', look: 'light', items: care }),
      s('blogRow', { title: 'Read more', limit: 3 }),
    ], seo: { image: img('twist-bangle-1-hd'), title: 'How to Care for Imitation Jewellery | Dhiva', description: 'Keep artificial jewellery shining longer: when to put it on, what to keep it away from, and how to clean and store it.' } },
    { key: 'offer', path: '/offers/3-for-999', name: 'Offer page', sections: [
      s('band', { title: 'Any 3 pieces for ₹999', hook: 'Teen uthao, ₹999 do', text: 'Pick any 3 pieces you love. Mix a necklace with a bangle, or take three pairs of earrings. The price stays ₹999.', mood: 'wine' }),
      s('boxBuilder', { title: 'Your box', products: BOX, size: 'large' }),
      s('points', { title: 'Kaise kaam karta hai', text: 'Three taps and you are done.', look: 'light', items: [{ title: 'Pick 3 pieces', text: 'Tap what you like and it drops into the box. Tap again if you change your mind.' }, { title: 'Pay ₹999', text: 'The total becomes ₹999 by itself. There is no code to find, copy or remember.' }, { title: 'Wear or gift', text: 'All 3 come together in one gift box. Keep them, split them with a friend, or give the lot.' }] }),
      signup,
    ], seo: { image: img('hero-sunglasses-hd', '50% 20%'), title: 'Any 3 Pieces for ₹999 | Dhiva', description: 'Build your own box: pick any 3 imitation jewellery pieces, from earrings to bangles, and pay ₹999 for all of them.' } },
    { key: 'jewellery', path: '/jewellery', name: 'All jewellery', sections: [s('band', { title: 'Artificial jewellery for women', hook: 'Sab kuch yahin hai', text: 'Necklaces, earrings, rings and bracelets in gold and silver tones. Add any 3 to pay ₹999.', mood: 'wine' })], seo: { image: img('hero-flower-earring-hd', '70% 20%'), title: 'Artificial Jewellery for Women | Dhiva', description: 'Every Dhiva piece in one place: necklaces, earrings, rings and bracelets in gold and silver colours for daily wear, office, parties and gifts.' } },
    { key: 'blog', path: '/blog', name: 'Blog', sections: [s('band', { title: 'Jewellery styling, care and gifting', hook: 'Thodi gupshup', text: 'Short, useful reads on how to wear it, how to keep it shining and how to gift it without panic.', mood: 'emerald' })], seo: { image: img('blog-layered-hd'), title: 'Jewellery Style and Care Blog | Dhiva', description: 'Short reads on layering necklaces, choosing earrings by neckline, office jewellery, caring for artificial jewellery and picking gifts.' } },
    ...policies(s),
  ];
  return pages.map((p) => ({ status: 'live', system: true, ...p, sections: p.sections.map((x, i) => ({ id: `${x.type.toLowerCase()}-${i + 1}`, ...x })) }));
}

export function collections(img, slug) {
  const c = (slugName, name, h1, hook, intro, kind, photo, seoTitle, seoDescription, rule) => ({ slug: slugName, name, h1, hook, intro, body: '', kind, image: photo, status: 'live', rule: rule ?? null, seo: { title: seoTitle, description: seoDescription } });
  const p = (k) => img(`${slug[k]}-1`);
  return [
    c('necklaces', 'Necklaces', 'Imitation necklaces and chains', 'Gale ki shaan', 'Fine chains, layered necklaces and small charms in gold and silver colours. Light enough for a full day, pretty enough for the evening after it.', 'category', p('medal'), 'Imitation Necklaces and Chains | Dhiva', 'Layered necklaces, coin chains, pearl and heart pendants in gold and silver colours from ₹299. Pick any 3 for ₹999.'),
    c('earrings', 'Earrings', 'Artificial earrings for daily wear', 'Kaan pe dhyaan', 'Studs, huggies, hoops and pearl drops. Pairs you can wear to class, keep on through dinner and forget about in between.', 'category', p('drop'), 'Artificial Earrings for Daily Wear | Dhiva', 'Gold colour hoops, huggies, pearl drops and studs for daily wear from ₹199. Light pairs for college, office and parties.'),
    c('rings', 'Rings', 'Fashion rings for women', 'Ungli pe sitaare', 'Slim bands, stacking sets and rings with small stones. Wear one alone or build a stack across your hand.', 'category', p('hring'), 'Fashion Rings for Women | Dhiva', 'Stacking rings, band sets and stone rings in gold and silver colours from ₹199. Mix, match and pay ₹999 for any 3 pieces.'),
    c('bracelets', 'Bracelets', 'Bracelets and bangles in gold and silver colour', 'Kalai ka kamaal', 'Cuffs, bangles, link bracelets and fine lines of stones. Pieces that move with your hand and catch the light while you talk.', 'category', p('satin'), 'Bracelets and Bangles | Dhiva', 'Gold and silver colour bracelets, cuffs and bangles from ₹299 for daily wear, office and weddings.'),
    c('silver-tone', 'Silver tone', 'Silver colour imitation jewellery', 'Chandi wala mood', 'Cool silver tones for grey kurtas, black dresses and denim. These pieces are silver in colour and are not real silver.', 'collection', img('silver-look-hd', '52% 0%'), 'Silver Colour Imitation Jewellery | Dhiva', 'Necklaces, bracelets and rings in a silver colour finish for daily wear and parties. Imitation jewellery at fair prices.', { tone: 'silver' }),
    c('under-299', 'Under ₹299', 'Jewellery under ₹299', 'Chai money, full shine', 'Small prices and no compromise on pretty. Every piece on this page costs ₹299 or less.', 'collection', p('pstud'), 'Jewellery Under ₹299 | Dhiva', 'Artificial jewellery under ₹299. Pearl studs, huggies, stacking rings, bangles and necklaces for everyday wear and small gifts.', { maxPrice: 299 }),
    c('office-wear', 'Office wear', 'Office wear jewellery', 'Neat, with a spark', 'Quiet pieces that look put together on a video call and stay out of the way of your keyboard.', 'collection', img('office-look-hd', '62% 20%'), 'Office Wear Jewellery for Women | Dhiva', 'Simple studs, slim chains, bands and bracelets for office wear. Light imitation jewellery that looks neat all day.'),
    c('college-wear', 'College wear', 'Daily wear jewellery for college', 'Easy all day', 'Hearts, hoops, stacking rings and fine bracelets that go with jeans, kurtas and whatever is clean today.', 'collection', img('college-look-hd', '78% 20%'), 'Jewellery for College Girls | Dhiva', 'Easy everyday jewellery for college: hoops, studs, heart charms, rings and bracelets at student friendly prices.'),
    c('party-wear', 'Party wear', 'Party wear jewellery', 'Full shine', 'Stones, shine and layers for birthdays, dinners and nights that end late.', 'collection', img('date-night-look-hd', '50% 10%'), 'Party Wear Jewellery | Dhiva', 'Sparkly bracelets, stone rings, pearl earrings and layered necklaces for parties, dinners and date nights.'),
    c('wedding-guest', 'Wedding guest', 'Jewellery for wedding guests', 'Steal the show', 'For the cousin, the best friend and everyone else who is not the bride and still wants to be noticed.', 'collection', img('wedding-guest-look-hd', '42% 20%'), 'Jewellery for Wedding Guests | Dhiva', 'Filigree pendants, patterned bangles, pearl earrings and layered chains to wear with a sari, lehenga or suit at weddings.'),
    c('gifts', 'Gifts', 'Jewellery gifts for her', 'Panic mat karo', 'Hearts, pearls and other safe choices for birthdays, Rakhi and sorry. Every order arrives in a gift box.', 'collection', p('filig'), 'Jewellery Gifts for Her | Dhiva', 'Easy jewellery gifts under ₹500: heart pendants, pearl studs and bracelets, packed in a gift box with your note.'),
  ];
}

export const settings = {
  storeName: 'Dhiva', tagline: 'Gold and silver imitation jewellery for every day', whatsapp: '', instagram: '', email: '', address: '',
  ribbon: ['Any 3 for ₹999', 'Cash on delivery', 'New drops every week', '7 day returns', 'Free gift box'],
  nav: [['New in', '/jewellery'], ['Necklaces', '/jewellery/necklaces'], ['Earrings', '/jewellery/earrings'], ['Rings', '/jewellery/rings'], ['Bracelets', '/jewellery/bracelets'], ['Blog', '/blog']].map(([label, href]) => ({ label, href })),
  footer: [
    { title: 'Shop', links: [['Necklaces', '/jewellery/necklaces'], ['Earrings', '/jewellery/earrings'], ['Rings', '/jewellery/rings'], ['Bracelets', '/jewellery/bracelets'], ['Under ₹299', '/jewellery/under-299'], ['3 for ₹999', '/offers/3-for-999']] },
    { title: 'Help', links: [['Track order', '/track'], ['Delivery and returns', '/shipping-and-returns'], ['Jewellery care', '/jewellery-care'], ['Questions', '/help']] },
    { title: 'Dhiva', links: [['Our story', '/our-story'], ['Blog', '/blog'], ['Gifts', '/jewellery/gifts'], ['Office wear', '/jewellery/office-wear']] },
  ].map((f) => ({ ...f, links: f.links.map(([label, href]) => ({ label, href })) })),
  footerText: 'Gold and silver imitation jewellery for class, work, dinner and all the plans you make on the way. Prices start at ₹199.',
  offer: { on: true, count: 3, price: 999, label: 'Any 3 for ₹999' }, delivery: { fee: 0, freeAbove: 0, minDays: 0, maxDays: 0 },
  returnsDays: 7, cod: true, giftBox: true, motion: true, indexable: false, seo: {},
};
