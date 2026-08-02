import json
import time
from duckduckgo_search import DDGS

categoriesData = [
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
]

brandMap = {}
ddgs = DDGS()

for cat in categoriesData:
    catName = cat["name"]
    brandMap[catName] = {}
    for brand in cat["brands"]:
        query = f"{brand} {catName} product isolated white background"
        if catName == "Pets":
            query = f"{brand} pet food bag isolated"
        elif catName == "Grocery":
            query = f"{brand} product packaging isolated"
        elif catName == "Televisions":
            query = f"{brand} smart TV isolated"
            
        print(f"Searching: {query}")
        try:
            results = list(ddgs.images(query, max_results=3, safesearch="on"))
            if results and len(results) > 0:
                url = results[0]["image"]
                for r in results:
                    if r["image"].endswith(".jpg") or r["image"].endswith(".png"):
                        url = r["image"]
                        break
                brandMap[catName][brand] = url
            else:
                brandMap[catName][brand] = "https://placehold.co/600x600/ffffff/000000?text=" + brand.replace(" ", "+")
        except Exception as e:
            print(f"Error for {query}: {e}")
            brandMap[catName][brand] = "https://placehold.co/600x600/ffffff/000000?text=" + brand.replace(" ", "+")
        time.sleep(1)

with open('server/utils/brandImageMap.json', 'w') as f:
    json.dump(brandMap, f, indent=2)

print("Created brandImageMap.json with exact brand images.")
