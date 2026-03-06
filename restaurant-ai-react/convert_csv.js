import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const csvPath = path.join(__dirname, 'src', 'foods.csv');
const outPath = path.join(__dirname, 'src', 'data', 'menuItems.js');

const csvContent = fs.readFileSync(csvPath, 'utf-8');
const lines = csvContent.split(/\r?\n/).filter(line => line.trim() !== '');

const headers = lines[0].split(',');
// Headers: Category,Item_Name,Ingredients,Calories_kcal,Protein_g,Carbs_g,Fat_g,Price_INR,Pinterest_Image_URL

const items = [];

// Helper to split CSV line handling quotes
function parseCSVLine(text) {
    const result = [];
    let cell = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            result.push(cell);
            cell = '';
        } else {
            cell += char;
        }
    }
    result.push(cell);
    return result;
}

// Meat keywords for auto-tagging
const meatKeywords = ['Chicken', 'Egg', 'Mutton', 'Fish', 'Prawn', 'Sausage', 'Pepperoni', 'Hot Dog', 'Ham', 'Bacon', 'Keema', 'NonVeg'];

for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i]);
    if (cols.length < 8) continue;

    const [Category, Item_Name, Ingredients, Calories, Protein, Carbs, Fat, Price, Pinterest_URL] = cols;

    if (!Item_Name) continue;

    // Determine Tags
    let tags = [];
    let categoryMapped = 'Main Course';
    let type = 'Veg';

    if (Category === 'Veg') {
        tags.push('Veg');
        categoryMapped = 'Main Course';
    } else if (Category === 'NonVeg') {
        tags.push('Non-Veg');
        type = 'Non-Veg';
        categoryMapped = 'Main Course';
    } else if (Category === 'FastFood') {
        categoryMapped = 'Fast Food';
        // Heuristic for Veg/NonVeg
        const isNonVeg = meatKeywords.some(kw => Item_Name.match(new RegExp(kw, 'i')));
        if (isNonVeg) {
            tags.push('Non-Veg');
            type = 'Non-Veg';
        } else {
            tags.push('Veg');
        }
    } else if (Category === 'Drink') {
        categoryMapped = 'Beverages';
        tags.push('Veg', 'Beverage');
    }

    // Add extra tags
    if (parseInt(Calories) < 400) tags.push('Low-Calorie');
    if (parseInt(Protein) > 20) tags.push('High-Protein');
    if (Item_Name.toLowerCase().includes('spicy') || Item_Name.toLowerCase().includes('masala') || Item_Name.toLowerCase().includes('curr')) {
        // Simple heuristic for spicy
        // Not adding 'Spicy' tag to everything to avoid clutter, specific logic below
    }

    // Spiciness
    let spiciness = 'Mild';
    if (Item_Name.match(/spicy|chilli|65|rog|chettinad|fiery|pepper/i)) spiciness = 'Spicy';
    else if (Item_Name.match(/masala|curry/i)) spiciness = 'Medium';

    // Image
    // Using pollination.ai with pinterest aesthetic prompt
    const imagePrompt = `${Item_Name} pinterest aesthetic food photography`;
    const image = `https://image.pollinations.ai/prompt/${encodeURIComponent(imagePrompt)}?width=400&height=300&nologo=true`;

    items.push({
        id: `csv${i}`,
        name: Item_Name,
        description: Ingredients ? `Made with ${Ingredients.replace(/"/g, '')}` : 'Delicious dish.',
        category: categoryMapped,
        price: parseInt(Price) || 0,
        calories: parseInt(Calories) || 0,
        macros: {
            protein: `${Protein}g`,
            carbs: `${Carbs}g`,
            fats: `${Fat}g`
        },
        tags: [...new Set(tags)], // unique
        prepTime: '15-20 min', // Default
        spiciness: spiciness,
        image: image
    });
}

const fileContent = `export const menuItems = ${JSON.stringify(items, null, 4)};`;

fs.writeFileSync(outPath, fileContent);
console.log(`Successfully wrote ${items.length} items to ${outPath}`);
