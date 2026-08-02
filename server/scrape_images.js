const google = require('googlethis');
const fs = require('fs');

const categoriesData = [
  {"id": "mobiles", "name": "Mobiles", "brands": ["Apple", "Samsung", "OnePlus", "Google", "Xiaomi"]},
  {"id": "laptops", "name": "Laptops", "brands": ["Dell", "HP", "Lenovo", "Apple", "ASUS"]},
  {"id": "televisions", "name": "Televisions", "brands": ["Samsung", "LG", "Sony", "TCL", "Panasonic"]},
  {"id": "fashion-men", "name": "Men's Fashion", "brands": ["Nike", "Adidas", "Puma", "Levi's", "Zara"]},
  {"id": "fashion-women", "name": "Women's Fashion", "brands": ["H&M", "Zara", "Biba", "Forever 21", "FabIndia"]},
  {"id": "shoes", "name": "Shoes", "brands": ["Nike", "Adidas", "Reebok", "Puma", "Skechers"]},
  {"id": "books", "name": "Books", "brands": ["Penguin", "HarperCollins", "Oxford", "Bloomsbury"]},
  {"id": "beauty", "name": "Beauty", "brands": ["L'Oreal", "Maybelline", "Lakme", "MAC", "Clinique"]},
  {"id": "kitchen", "name": "Kitchen", "brands": ["Philips", "Prestige", "Bajaj", "Morphy Richards"]},
  {"id": "furniture", "name": "Furniture", "brands": ["IKEA", "Godrej", "Urban Ladder", "Pepperfry"]},
  {"id": "home-decor", "name": "Home Decor", "brands": ["Home Centre", "Chumbak", "FabIndia", "D'Decor"]},
  {"id": "gaming", "name": "Gaming", "brands": ["Sony", "Microsoft", "Nintendo", "Razer", "Corsair"]},
  {"id": "headphones", "name": "Headphones", "brands": ["Sony", "Bose", "Sennheiser", "JBL", "Boat"]},
  {"id": "watches", "name": "Watches", "brands": ["Rolex", "Casio", "Fossil", "Titan", "Seiko"]},
  {"id": "sports", "name": "Sports", "brands": ["Yonex", "Wilson", "Spalding", "Nivia", "Decathlon"]},
  {"id": "toys", "name": "Toys", "brands": ["LEGO", "Hasbro", "Mattel", "Hot Wheels", "Fisher-Price"]},
  {"id": "grocery", "name": "Grocery", "brands": ["Nestle", "Britannia", "Amul", "Tata", "ITC"]},
  {"id": "pets", "name": "Pets", "brands": ["Pedigree", "Whiskas", "Royal Canin", "Himalaya", "Drools"]}
];

const delay = ms => new Promise(res => setTimeout(res, ms));

(async () => {
  let brandMap = {};
  for (let cat of categoriesData) {
    brandMap[cat.name] = {};
    for (let brand of cat.brands) {
      let query = `${brand} ${cat.name} product`;
      if (cat.name === 'Pets') query = `${brand} pet food product`;
      if (cat.name === 'Grocery') query = `${brand} product packaging`;
      if (cat.name === 'Televisions') query = `${brand} smart tv`;
      if (cat.name === 'Mobiles') query = `${brand} smartphone`;
      
      console.log(`Searching: ${query}`);
      try {
        const images = await google.image(query, { safe: false });
        if (images && images.length > 0) {
          // Find first image that is not a data URI and is reliable
          let url = images[0].url;
          for (let img of images) {
            if (img.url.startsWith('http') && !img.url.includes('lookaside') && !img.url.includes('fbsbx')) {
              url = img.url;
              break;
            }
          }
          brandMap[cat.name][brand] = url;
          console.log(`Found: ${url}`);
        } else {
          brandMap[cat.name][brand] = `https://picsum.photos/seed/${brand.replace(/\s/g, '')}/600/600`;
          console.log(`Fallback used.`);
        }
      } catch (err) {
        console.log(`Error on ${query}: ${err.message}`);
        brandMap[cat.name][brand] = `https://picsum.photos/seed/${brand.replace(/\s/g, '')}/600/600`;
      }
      await delay(1000); // Prevent rate limiting
    }
  }

  fs.writeFileSync('utils/brandImageMap.json', JSON.stringify(brandMap, null, 2));
  console.log('Saved brandImageMap.json');
})();
