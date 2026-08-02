const fs = require('fs');
const https = require('https');
const http = require('http');
const path = require('path');

const mapPath = path.join(__dirname, 'imageMap.json');
const imageMap = JSON.parse(fs.readFileSync(mapPath, 'utf8'));

async function checkUrl(url) {
  return new Promise((resolve) => {
    const client = url.startsWith('https') ? https : http;
    client.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      resolve(res.statusCode === 200);
    }).on('error', () => resolve(false));
  });
}

async function getNewUnsplashUrl(query, attempt) {
  return new Promise((resolve) => {
    https.get(`https://unsplash.com/napi/search/photos?query=${encodeURIComponent(query)}&per_page=30`, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        try {
          const data = JSON.parse(d);
          const results = data.results;
          if (results && results.length > attempt) {
            const id = results[attempt].id;
            resolve(`https://images.unsplash.com/photo-${id}?w=600&h=600&fit=crop`);
          } else {
            resolve(null);
          }
        } catch (e) {
          resolve(null);
        }
      });
    }).on('error', () => resolve(null));
  });
}

(async () => {
  let replacedCount = 0;
  const categories = Object.keys(imageMap);
  for (let cat of categories) {
    let attemptOffset = 0;
    for (let i = 0; i < imageMap[cat].length; i++) {
      let url = imageMap[cat][i];
      let isOk = await checkUrl(url);
      if (!isOk) {
        console.log(`URL broken for ${cat}[${i}]: ${url}`);
        let newUrl = null;
        while (!newUrl) {
          const candidate = await getNewUnsplashUrl(cat, attemptOffset++);
          if (candidate && await checkUrl(candidate)) {
            newUrl = candidate;
          }
        }
        console.log(`Replaced with: ${newUrl}`);
        imageMap[cat][i] = newUrl;
        replacedCount++;
      }
    }
  }

  if (replacedCount > 0) {
    fs.writeFileSync(mapPath, JSON.stringify(imageMap, null, 2));
    console.log(`Successfully replaced ${replacedCount} broken URLs and saved imageMap.json.`);
  } else {
    console.log('All URLs are already valid. No replacements needed.');
  }
})();
