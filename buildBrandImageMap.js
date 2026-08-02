const fs = require('fs');

const brandImageMap = {
  "Mobiles": {
    "Apple": "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/1.webp",
    "Samsung": "https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s7/1.webp",
    "OnePlus": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&h=600&fit=crop",
    "Google": "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=600&h=600&fit=crop",
    "Xiaomi": "https://cdn.dummyjson.com/product-images/smartphones/oppo-f19-pro-plus/1.webp"
  },
  "Laptops": {
    "Dell": "https://cdn.dummyjson.com/product-images/laptops/new-dell-xps-13-9300-laptop/1.webp",
    "HP": "https://images.unsplash.com/photo-1531297172867-4f40f353ee02?w=600&h=600&fit=crop",
    "Lenovo": "https://cdn.dummyjson.com/product-images/laptops/lenovo-yoga-920/1.webp",
    "Apple": "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp",
    "ASUS": "https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/1.webp"
  },
  "Televisions": {
    "Samsung": "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=600&h=600&fit=crop",
    "LG": "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=600&h=600&fit=crop",
    "Sony": "https://images.unsplash.com/photo-1577979749830-f1d742b96791?w=600&h=600&fit=crop",
    "TCL": "https://images.unsplash.com/photo-1461151304267-38535e780c79?w=600&h=600&fit=crop",
    "Panasonic": "https://images.unsplash.com/photo-1509281373149-e957c6296406?w=600&h=600&fit=crop"
  },
  "Men's Fashion": {
    "Nike": "https://images.unsplash.com/photo-1515347619252-7d2d0ec42e31?w=600&h=600&fit=crop",
    "Adidas": "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600&h=600&fit=crop",
    "Puma": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=600&fit=crop",
    "Levi's": "https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?w=600&h=600&fit=crop",
    "Zara": "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp"
  },
  "Women's Fashion": {
    "H&M": "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=600&fit=crop",
    "Zara": "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&h=600&fit=crop",
    "Biba": "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&h=600&fit=crop",
    "Forever 21": "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600&h=600&fit=crop",
    "FabIndia": "https://images.unsplash.com/photo-1532453288672-3a27e9be9efd?w=600&h=600&fit=crop"
  },
  "Shoes": {
    "Nike": "https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/1.webp",
    "Adidas": "https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=600&h=600&fit=crop",
    "Reebok": "https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/1.webp",
    "Puma": "https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp",
    "Skechers": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=600&fit=crop"
  },
  "Books": {
    "Penguin": "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&h=600&fit=crop",
    "HarperCollins": "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&h=600&fit=crop",
    "Oxford": "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&h=600&fit=crop",
    "Bloomsbury": "https://images.unsplash.com/photo-1495640388908-05fa85288e61?w=600&h=600&fit=crop"
  },
  "Beauty": {
    "L'Oreal": "https://images.unsplash.com/photo-1596462502278-27bf85033e5a?w=600&h=600&fit=crop",
    "Maybelline": "https://cdn.dummyjson.com/product-images/beauty/red-lipstick/1.webp",
    "Lakme": "https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/1.webp",
    "MAC": "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/1.webp",
    "Clinique": "https://cdn.dummyjson.com/product-images/beauty/powder-canister/1.webp"
  },
  "Kitchen": {
    "Philips": "https://images.unsplash.com/photo-1585515320310-259814833e62?w=600&h=600&fit=crop",
    "Prestige": "https://images.unsplash.com/photo-1588666305137-020564619d00?w=600&h=600&fit=crop",
    "Bajaj": "https://images.unsplash.com/photo-1595246140523-289b35b1d923?w=600&h=600&fit=crop",
    "Morphy Richards": "https://images.unsplash.com/photo-1581622558667-3419a8dc5f83?w=600&h=600&fit=crop"
  },
  "Furniture": {
    "IKEA": "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/1.webp",
    "Godrej": "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp",
    "Urban Ladder": "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=600&h=600&fit=crop",
    "Pepperfry": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=600&fit=crop"
  },
  "Home Decor": {
    "Home Centre": "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&h=600&fit=crop",
    "Chumbak": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?w=600&h=600&fit=crop",
    "FabIndia": "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=600&h=600&fit=crop",
    "D'Decor": "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600&h=600&fit=crop"
  },
  "Gaming": {
    "Sony": "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=600&h=600&fit=crop",
    "Microsoft": "https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=600&h=600&fit=crop",
    "Nintendo": "https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=600&h=600&fit=crop",
    "Razer": "https://images.unsplash.com/photo-1527814050087-179f01222471?w=600&h=600&fit=crop",
    "Corsair": "https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=600&h=600&fit=crop"
  },
  "Headphones": {
    "Sony": "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&h=600&fit=crop",
    "Bose": "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600&h=600&fit=crop",
    "Sennheiser": "https://images.unsplash.com/photo-1599669500516-b600021c6eb3?w=600&h=600&fit=crop",
    "JBL": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop",
    "Boat": "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&h=600&fit=crop"
  },
  "Watches": {
    "Rolex": "https://cdn.dummyjson.com/product-images/mens-watches/rolex-cellini-date-black-dial/1.webp",
    "Casio": "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600&h=600&fit=crop",
    "Fossil": "https://images.unsplash.com/photo-1587585504746-86940e4ab471?w=600&h=600&fit=crop",
    "Titan": "https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/1.webp",
    "Seiko": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop"
  },
  "Sports": {
    "Yonex": "https://images.unsplash.com/photo-1595436065982-89f1d51ab488?w=600&h=600&fit=crop",
    "Wilson": "https://images.unsplash.com/photo-1558365849-6ebd8b0454b2?w=600&h=600&fit=crop",
    "Spalding": "https://images.unsplash.com/photo-1519861531473-9200262188bf?w=600&h=600&fit=crop",
    "Nivia": "https://images.unsplash.com/photo-1510018572596-a40391d4e0e2?w=600&h=600&fit=crop",
    "Decathlon": "https://images.unsplash.com/photo-1571731956672-f2b94e7dd0cb?w=600&h=600&fit=crop"
  },
  "Toys": {
    "LEGO": "https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?w=600&h=600&fit=crop",
    "Hasbro": "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=600&h=600&fit=crop",
    "Mattel": "https://images.unsplash.com/photo-1558066110-18e390cbf6e6?w=600&h=600&fit=crop",
    "Hot Wheels": "https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?w=600&h=600&fit=crop",
    "Fisher-Price": "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=600&h=600&fit=crop"
  },
  "Grocery": {
    "Nestle": "https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=600&h=600&fit=crop",
    "Britannia": "https://images.unsplash.com/photo-1587848601614-2e90f23dbab6?w=600&h=600&fit=crop",
    "Amul": "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&h=600&fit=crop",
    "Tata": "https://images.unsplash.com/photo-1595981234058-a9302fb97229?w=600&h=600&fit=crop",
    "ITC": "https://images.unsplash.com/photo-1605335198906-f18c8e1e779a?w=600&h=600&fit=crop"
  },
  "Pets": {
    "Pedigree": "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=600&h=600&fit=crop",
    "Whiskas": "https://images.unsplash.com/photo-1623366302587-bca9bc39c6dc?w=600&h=600&fit=crop",
    "Royal Canin": "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600&h=600&fit=crop",
    "Himalaya": "https://images.unsplash.com/photo-1591946614720-90a587da4a36?w=600&h=600&fit=crop",
    "Drools": "https://images.unsplash.com/photo-1583337286395-58e17eec9bce?w=600&h=600&fit=crop"
  }
};

const https = require('https');
const http = require('http');

async function checkUrl(url) {
  return new Promise((resolve) => {
    const client = url.startsWith('https') ? https : http;
    client.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      resolve(res.statusCode === 200 || res.statusCode === 301 || res.statusCode === 302);
    }).on('error', () => resolve(false));
  });
}

(async () => {
  let hasError = false;
  for (let cat in brandImageMap) {
    for (let brand in brandImageMap[cat]) {
      let url = brandImageMap[cat][brand];
      let ok = await checkUrl(url);
      if (!ok) {
        console.error(`ERROR: URL for ${brand} in ${cat} failed: ${url}`);
        hasError = true;
      }
    }
  }
  
  if (!hasError) {
    fs.writeFileSync('server/utils/brandImageMap.json', JSON.stringify(brandImageMap, null, 2));
    console.log('Successfully created and verified brandImageMap.json!');
  } else {
    console.log('Some URLs failed verification.');
  }
})();
