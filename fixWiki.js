const https = require('https');
const fs = require('fs');

async function getWikiImage(query) {
  return new Promise((resolve) => {
    https.get('https://en.wikipedia.org/w/api.php?action=query&titles=' + encodeURIComponent(query) + '&prop=pageimages&format=json&pithumbsize=600', { headers: { 'User-Agent': 'ECommerceApp/1.0 (test@example.com)' } }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        try {
          const pages = JSON.parse(d).query.pages;
          const page = Object.values(pages)[0];
          if (page.thumbnail) resolve(page.thumbnail.source);
          else resolve(null);
        } catch(e) { resolve(null); }
      });
    }).on('error', () => resolve(null));
  });
}

(async () => {
  const queries = {
    Televisions: ['Television_set', 'Smart_TV', 'OLED', 'QLED', '4K_resolution', 'Sony_Bravia', 'LG_Corp', 'Samsung_Electronics'],
    Books: ['Book', 'Hardcover', 'Paperback', 'Novel', 'Encyclopedia', 'Dictionary', 'Comic_book', 'Atlas'],
    Kitchen: ['Blender', 'Microwave_oven', 'Toaster', 'Coffee_maker', 'Juicer', 'Electric_kettle', 'Food_processor', 'Mixer_(appliance)'],
    Gaming: ['PlayStation_5', 'Xbox_Series_X_and_Series_S', 'Nintendo_Switch', 'PlayStation_4', 'Xbox_One', 'Computer_keyboard', 'Computer_mouse', 'Audio_headset'],
    Headphones: ['Headphones', 'Noise-cancelling_headphones', 'AirPods_Pro', 'Bose_Headphones_700', 'Sennheiser', 'Sony_WH-1000XM3', 'In-ear_monitor', 'Bluetooth'],
    Sports: ['Basketball', 'Football', 'Tennis_ball', 'Cricket_bat', 'Boxing_glove', 'Baseball_glove', 'Yoga_mat', 'Table_tennis_racket'],
    Toys: ['Lego', 'Action_figure', 'Barbie', 'Stuffed_toy', 'Board_game', 'Toy_car', 'Jigsaw_puzzle', 'Rubik%27s_Cube'],
    Pets: ['Dog_food', 'Cat_food', 'Dog_toy', 'Leash', 'Litter_box', 'Birdcage', 'Aquarium', 'Pet_bed']
  };

  const oldMap = JSON.parse(fs.readFileSync('server/utils/imageMap.json'));

  for (let cat in queries) {
    oldMap[cat] = [];
    for (let q of queries[cat]) {
      let url = await getWikiImage(q);
      if (url) oldMap[cat].push(url);
      else console.log("Missing image for:", q);
    }
  }

  fs.writeFileSync('server/utils/imageMap.json', JSON.stringify(oldMap, null, 2));
  console.log('imageMap updated with Wiki images.');
})();
