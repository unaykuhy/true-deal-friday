// Prices were read from retailer deal and product pages on November 28, 2026.
// "was" is the regular price displayed by the retailer at the check time.
const checkedAt = {
  Target: "2026-11-28T01:45:00Z",
  "Home Depot": "2026-11-28T01:46:00Z",
  "Best Buy": "2026-11-28T01:46:00Z",
  Walmart: "2026-11-28T01:40:00Z",
  "Macy's": "2026-11-28T03:16:00Z",
  Wayfair: "2026-11-28T03:18:00Z"
};
const sourceNames = {
  Target: "Target product page · Black Friday listing",
  "Home Depot": "Home Depot product page · Black Friday",
  "Best Buy": "Best Buy product page · Black Friday",
  Walmart: "Walmart product page · Black Friday",
  "Macy's": "Macy's product page · Black Friday",
  Wayfair: "Wayfair product page · Black Friday"
};
const entries = [
  ["target-holiday-pajama-pants", "Women's Holiday Plaid Microfleece Matching Family Pajama Pants", "Target", "Fashion", 5, 10, "https://www.target.com/p/women-s-holiday-plaid-fleece-matching-family-pajama-pants-wondershop-green/-/A-1010889356"],
  ["target-lego-f1-truck", "LEGO City F1 Display Truck with Audi F1 Race Car 60493", "Target", "Toys", 24.99, 35.99, "https://www.target.com/p/lego-city-f1-display-truck-with-audi-f1-race-car-60493/-/A-94756858"],
  ["target-keurig-k-mini", "Keurig K-Mini Mate Single-Serve K-Cup Pod Coffee Maker", "Target", "Kitchen", 49.99, 79.99, "https://www.target.com/p/keurig-k-mini-mate-single-serve-k-cup-pod-coffee-maker/-/A-94469594"],
  ["target-alberta-spruce-tree", "6.5-ft Alberta Spruce Pre-Lit Flocked Christmas Tree", "Target", "Home", 45, 90, "https://www.target.com/p/6-5-39-alberta-spruce-led-pre-lit-flocked-artificial-christmas-tree-bicolor-lights-with-twinkle-wondershop-8482/-/A-95249211"],
  ["target-toy-story-figures", "Disney Pixar Toy Story RV Friends 6-Figure Set", "Target", "Toys", 29.99, 59.99, "https://www.target.com/p/disney-pixar-toy-story-rv-friends-6pk-figures-target-exclusive/-/A-75561753"],
  ["target-vneck-sweater", "Women's V-Neck Pullover Sweater — A New Day", "Target", "Fashion", 15, 30, "https://www.target.com/p/women-s-v-neck-pullover-sweater-a-new-day/-/A-1010958846"],
  ["target-faux-fur-pouch", "Faux Fur Zip Pouch — Universal Thread", "Target", "Fashion", 6, 10, "https://www.target.com/p/faux-fur-zip-pouch-universal-thread/-/A-1011185666"],
  ["target-oversized-shoulder-bag", "Oversized Slouchy Shoulder Bag — Universal Thread", "Target", "Fashion", 21, 35, "https://www.target.com/p/oversized-slouchy-shoulder-bag-universal-thread/-/A-94248767"],
  ["hd-milwaukee-ratchet-impact-kit", "Milwaukee M12/M18 Ratchet and High-Torque Impact Wrench Combo Kit", "Home Depot", "Tools", 299, 499, "https://www.homedepot.com/p/Milwaukee-M12-M18-12-18V-Lithium-Ion-Cordless-3-8-in-Ratchet-and-1-2-in-High-Torque-Impact-Wrench-with-Friction-Ring-Combo-Kit-2666-22RH/330107365"],
  ["hd-ring-floodlight-cam", "Ring Floodlight Cam Plus Wired Security Camera", "Home Depot", "Smart home", 84.99, 179.99, "https://www.homedepot.com/p/Ring-Floodlight-Cam-Plus-Wired-Outdoor-Smart-Security-Camera-with-2-LED-Lights-2-Way-Talk-Color-Night-Vision-White-B08F6GPQQ7/316405255"],
  ["hd-samsung-bespoke-fridge", "Samsung Bespoke 36-in 29-cu-ft 4-Door Refrigerator with Sphere Ice", "Home Depot", "Appliances", 1799, 3199, "https://www.homedepot.com/p/Samsung-Bespoke-36-in-29-cu-ft-Standard-Depth-4-Door-French-Door-Refrigerator-with-Sphere-Ice-in-Stainless-Steel-RF70F29MER/336451236"],
  ["hd-ring-starter-security-kit", "Ring Starter Set with Battery Doorbell 2K and Indoor Cam Plus 2K", "Home Depot", "Smart home", 58.99, 139.99, "https://www.homedepot.com/p/Ring-Starter-Set-with-Battery-Doorbell-2K-and-Indoor-Cam-Plus-2K-B0GH93D3SL/341022343"],
  ["hd-ryobi-leaf-blower", "RYOBI 40V Cordless Leaf Blower with 4.0 Ah Battery and Charger", "Home Depot", "Outdoor power", 99, 159, "https://www.homedepot.com/p/RYOBI-40V-120-MPH-550-CFM-Cordless-Battery-Leaf-Blower-With-4-0-Ah-Battery-and-Charger-RY40LB01K/327354338"],
  ["hd-ryobi-impact-wrench-kit", "RYOBI ONE+ 18V Brushless High-Torque Impact Wrench Kit", "Home Depot", "Tools", 149, 269, "https://www.homedepot.com/p/RYOBI-ONE-18V-Brushless-Cordless-4-Mode-1-2-in-High-Torque-Impact-Wrench-Kit-with-4-0-Battery-and-Charger-PBLIW01K1/316879157"],
  ["hd-milwaukee-starter-kit", "Milwaukee M18 Starter Kit with Two 5.0Ah Batteries and Charger", "Home Depot", "Tools", 199, 397, "https://www.homedepot.com/p/Milwaukee-M18-18-Volt-Lithium-Ion-XC-Starter-Kit-with-Two-5-0Ah-Batteries-and-Charger-48-59-1852B/320379720"],
  ["hd-ge-dishwasher", "GE 24-in Front-Control Built-In Dishwasher with Third Rack", "Home Depot", "Appliances", 599, 1049, "https://www.homedepot.com/p/GE-24-in-Fingerprint-resistant-stainless-Steel-Front-Control-Built-In-Tall-Tub-45-dBA-Dishwasher-w-3rd-Rack-Bottle-Jets-GDF670SYVFS/325932374"],
  ["hd-milwaukee-fuel-blower-kit", "Milwaukee M18 FUEL Blower Kit with Two 5.0Ah Batteries and Charger", "Home Depot", "Outdoor power", 199, 569, "https://www.homedepot.com/p/Milwaukee-M18-FUEL-120-MPH-500-CFM-18V-Brushless-Cordless-Battery-Powered-Leaf-Blower-with-Two-5-0Ah-Batteries-and-Charger-3017-20-48-59-1852B/331592714"],
  ["bestbuy-lenovo-loq", "Lenovo LOQ 15.6-in 2K Gaming Laptop, Ryzen 7, RTX 5050", "Best Buy", "Computers", 1049.99, 1499.99, "https://www.bestbuy.com/product/lenovo-loq-15-6-2k-gaming-laptop-amd-ryzen-7-170-2025-16gb-memory-nvidia-geforce-rtx-5050-512gb-storage-eclipse-black/JJGH3K2C7T/sku/6673556"],
  ["bestbuy-iniu-power-bank", "INIU 20,000mAh Portable Charger with Built-In Cable", "Best Buy", "Accessories", 27.99, 49.99, "https://www.bestbuy.com/product/iniu-portable-charger-compact-20000mah-pd-power-bank-with-built-in-cable-digital-display-for-iphone-samsung-etc-black/CZW8VCWV9R/sku/6670844"],
  ["bestbuy-hp-omnibook-3", "HP OmniBook 3 16-in 2K Touchscreen Laptop, Core 5", "Best Buy", "Computers", 479.99, 879.99, "https://www.bestbuy.com/product/hp-omnibook-3-16-2k-touchscreen-laptop-intel-core-5-320-2026-8gb-memory-512gb-storage-mica-silver/J3PPH5WSP8/sku/6681652"],
  ["bestbuy-whirlpool-gas-range", "Whirlpool 30-in Freestanding Gas Convection Range", "Best Buy", "Appliances", 799.99, 1029.99, "https://www.bestbuy.com/product/whirlpool-30-in-wide-5-burners-5-0-cu-ft-freestanding-gas-convection-range-with-air-cooking-technology-and-steam-clean-stainless-steel/J3KHVGZFHF/sku/6640594"],
  ["bestbuy-ge-profile-range", "GE Profile 30-in Slide-In Electric Induction Range", "Best Buy", "Appliances", 1099.99, 1619.99, "https://www.bestbuy.com/product/ge-profile-30-in-wide-4-element-5-3-cu-ft-slide-in-electric-induction-convection-range-with-air-fry-and-easywash-oven-tray-stainless-steel/J7645SPHH3/sku/6623983"],
  ["bestbuy-astroai-inflator", "AstroAI Cordless 150 PSI Tire Inflator", "Best Buy", "Automotive", 25.99, 39.99, "https://www.bestbuy.com/product/astroai-cordless-150psi-tire-inflator-digital-display-auto-shutoff-usb-c-rechargeable-led-emergency-light-orange/J3GWR27SPC/sku/12241657"],
  ["bestbuy-costway-mini-split", "Costway 12,000 BTU Mini-Split Air Conditioner and Heater", "Best Buy", "Heating & cooling", 529.99, 1089.98, "https://www.bestbuy.com/product/costway-12000-btu-mini-split-air-conditioner-heater-20-seer2-115v-with-heat-pump-full-installation-kit-white/JJGPSHYFX5/sku/12255728"],
  ["bestbuy-ooni-koda-2", "Ooni Koda 2 Gas-Powered Pizza Oven", "Best Buy", "Outdoor cooking", 399.2, 499, "https://www.bestbuy.com/product/ooni-koda-2-gas-powered-pizza-oven-slate-blue/CLXXWJ6L65/sku/13267811"],
  ["walmart-dualsense-midnight-black", "Sony PS5 DualSense Wireless Controller — Midnight Black", "Walmart", "Gaming", 54, 74.99, "https://www.walmart.com/ip/Sony-PS5-DualSense-Wireless-Controller-Midnight-Black/18288610344"],
  ["walmart-beats-solo-buds", "Beats Solo Buds Bluetooth In-Ear Earbuds — Ivory", "Walmart", "Audio", 34, 79.99, "https://www.walmart.com/ip/Beats-by-Dr-Dre-Solo-Buds-Bluetooth-In-Ear-Earbuds-Ivory/17207813225"],
  ["walmart-airtag-2", "Apple AirTag (2nd Generation) — 1 Pack", "Walmart", "Accessories", 18, 29, "https://www.walmart.com/ip/Apple-AirTag-2nd-Generation-1-Pack-Item-Tracker-for-Keys-Wallet-More-Precision-Finding-up-to-1-5-Range-One-Tap-iPhone-iPad-Setup/19390102536"],
  ["walmart-canon-pixma-ts3722", "Canon PIXMA TS3722 Wireless All-in-One Printer", "Walmart", "Printers", 29, 53, "https://www.walmart.com/ip/PIXMA-TS3722-Wireless-All-In-One-Printer/5126097483"],
  ["walmart-instax-mini-se", "Fujifilm Instax Mini SE Instant Camera with 10-Pack Film", "Walmart", "Cameras", 45, 78.44, "https://www.walmart.com/ip/Fujifilm-instax-Mini-SE-Instant-Camera-with-Bonus-10-pack-Mini-Film-Pink/5186481487"],
  ["walmart-meta-quest-3s-golf-bundle", "Meta Quest 3S 128GB VR Headset — GOLF+ Bundle", "Walmart", "Gaming", 297, 349.99, "https://www.walmart.com/ip/Meta-Quest-3S-128GB-VR-Headset-Level-Double-Storage-2X-Graphical-Processing-Power-Virtual-Reality-Without-Wires-Access-40-Games-3-Month-Trial-Meta-Ho/17134772732"],
  ["target-pura-mini-diffuser", "Pura Home Mini Smart Fragrance Diffuser", "Target", "Smart home", 24.49, 34.99, "https://www.target.com/p/pura-mini-fragrance-diffuser/-/A-94616025"],
  ["target-hero-mighty-patch", "Hero Cosmetics Mighty Patch Sugar Plum Holiday Patches — 24ct", "Target", "Beauty", 6.59, 10.99, "https://www.target.com/p/hero-cosmetics-mpo-sugar-plum-acne-prone-blemish-and-acne-treatments-24ct/-/A-1010095069"],
  ["target-roku-streaming-stick", "Roku Streaming Stick 2025 HD with Voice Remote", "Target", "Streaming", 19.99, 39.99, "https://www.target.com/p/roku-streaming-stick-2025-hd-roku-streaming-device-with-voice-remote-free-and-live-tv-access/-/A-94570936"],
  ["target-crayola-kpop-marker-kit", "Crayola KPop Demon Hunters Marker Airbrush Activity Kit", "Target", "Arts & crafts", 17.99, 29.99, "https://www.target.com/p/crayola-kpop-demon-hunters-marker-air-brush-activity-kit/-/A-95257848"],
  ["walmart-hisense-65-h5r1", "Hisense 65-in H5R1 4K UHD Smart Roku TV", "Walmart", "TVs", 228, 398, "https://www.walmart.com/ip/Hisense-65-Class-H5R1-Series-4K-UHD-HDR-Smart-Roku-TV-65H5R1-2026-Model-Full-Array-LED-Dolby-Vision-AI-4K-Upscaler-Game-Mode-Plus-DTS-Virtual-X-Noise/20206324665"],
  ["walmart-contixo-kids-tablet", "Contixo Kids Tablet 2026, 32GB, 7-in with Parental Controls", "Walmart", "Tablets", 44.99, 57.99, "https://www.walmart.com/ip/Contixo-Kids-Tablets-2026-Android-Tablet-for-Kids-with-Parental-Controls-32GB-Storage-7-Blue/286682532"],
  ["walmart-vizio-85-qled", "VIZIO 85-in Quantum 4K QLED HDR TV (2026)", "Walmart", "TVs", 498, 698, "https://www.walmart.com/ip/VIZIO-85-Class-Quantum-4K-QLED-HDR-Limited-Edition-Smart-TV-NEW-2026-VQD85X-10/20270718496"],
  ["walmart-vivitar-popsnap-camera", "Vivitar Popsnap Compact Digital Camera, 16X Zoom", "Walmart", "Cameras", 18, 29.98, "https://www.walmart.com/ip/Vivitar-Popsnap-Compact-Digital-Camera-Pink-16X-Zoom-1080p-Built-in-Flash-Micro-SD-Slim-Lightweight-Pocket-Design/5352547354"],
  ["macys-ninja-nutriblender", "Ninja Nutri-Blender Pro 1100W with Auto-iQ BN401", "Macy's", "Kitchen", 69.99, 109.99, "https://www.macys.com/shop/product/ninja-nutri-blender-pro-1100-peak-watt-with-auto-iq-bn401?ID=12419448"],
  ["macys-clinique-lipstick-set", "Clinique 4-Piece Lipstick Gift Set", "Macy's", "Beauty", 20, 40, "https://www.macys.com/shop/product/clinique-4-piece-lipstick-gift-set?ID=27560726"],
  ["macys-cuisinart-knife-set", "Cuisinart Advantage 10-Piece Ceramic-Coated Knife Set", "Macy's", "Kitchen", 13.99, 50, "https://www.macys.com/shop/product/cuisinart-advantage-10-piece-ceramic-coated-color-knife-set?ID=26449656"],
  ["macys-cellar-cookware-set", "The Cellar Stainless-Steel 11-Piece Cookware Set", "Macy's", "Kitchen", 149.99, 500, "https://www.macys.com/shop/product/the-cellar-stainless-steel-11-piece-cookware-set-macys-exclusive?ID=26770100"],
  ["hd-ellery-dining-chair-set", "Ellery Black Wood Dining Chair Set of 2", "Home Depot", "Furniture", 245, 349, "https://www.homedepot.com/p/Home-Decorators-Collection-Ellery-Black-Wood-Dining-Chair-with-Synthetic-Rattan-Seat-Set-of-2-AH-HDC-CH01/334208182"],
  ["hd-xramfy-arched-mirror", "XRAMFY 24-in Arched Black Framed Wall Mirror", "Home Depot", "Home decor", 39, 78, "https://www.homedepot.com/p/XRAMFY-24-in-W-x-36-in-H-Arched-Black-Aluminum-Alloy-Framed-Wall-Mirror-BACSC2436-BLACK/323411341"],
  ["hd-ring-4k-pro-doorbell", "Ring Wired Doorbell 4K Pro Security Camera", "Home Depot", "Smart home", 149.99, 249.99, "https://www.homedepot.com/p/Ring-Wired-Doorbell-4K-Pro-Retinal-4K-10x-Enhanced-Zoom-Night-Vision-for-Full-Color-in-the-Near-Dark-B0F151GFYR/337615266"],
  ["hd-summit-twinkling-tree", "Home Accents Holiday 7.5-ft Summit Twinkling Pine Tree", "Home Depot", "Holiday decor", 99, 199, "https://www.homedepot.com/p/Home-Accents-Holiday-7-5-ft-Summit-Twinkling-Pine-LED-Pre-Lit-Tree-T12-26HD76002/340096199"],
  ["hd-govee-permanent-string-lights", "Govee RGBICW Permanent 100-ft Outdoor String Lights", "Home Depot", "Outdoor lighting", 179, 279, "https://www.homedepot.com/p/Govee-RGBICW-Permanent-72-bulbs-100-ft-White-Outdoor-Plug-In-Integrated-LED-Puck-String-Light-H805AA01/341892324"],
  ["wayfair-amdan-dining-chairs", "Amdan Tufted Velvet Modern Dining Chair Set of 2", "Wayfair", "Furniture", 144.99, 239.99, "https://www.wayfair.com/furniture/pdp/red-barrel-studio-amdan-tufted-velvet-modern-dining-chair-w003487022.html?piid=597636558"],
  ["wayfair-riggle-kitchen-island", "Riggle 47.4-in Kitchen Island with Open Shelves", "Wayfair", "Kitchen", 96.99, 159.99, "https://www.wayfair.com/furniture/pdp/trent-austin-design-riggle-474-w-kitchen-island-with-open-shelves-w003557424.html?piid=1830217848"],
  ["wayfair-lysiane-sideboard", "Lysiane 71-in Four-Door Sideboard", "Wayfair", "Storage", 279.99, 599.99, "https://www.wayfair.com/furniture/pdp/latitude-run-lysiane-71-4-door-sideboard-w100008036.html?piid=1592650144"],
  ["wayfair-scottsmoor-dining-set", "Scottsmoor Modern High-Gloss 4-Seater Dining Set", "Wayfair", "Furniture", 900, 2039.95, "https://www.wayfair.com/furniture/pdp/east-urban-home-scottsmoor-modern-high-gloss-halo-4-seater-dining-table-set-with-luxury-faux-leather-dining-chairs-w007082413.html?piid=1779771621"]
];
export const deals = entries.map(function (row) {
  const id = row[0], title = row[1], store = row[2], category = row[3], price = row[4], was = row[5], url = row[6];
  return {
    id: id,
    title: title,
    store: store,
    category: category,
    price: price,
    was: was,
    url: url,
    checked: checkedAt[store],
    source: sourceNames[store],
    sourceUrl: url
  };
});
