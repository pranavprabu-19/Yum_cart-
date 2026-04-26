
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
    console.log("🌱 Seeding Detailed Tamil Nadu Restaurants...")

    const tamilNaduRestaurants = [
        {
            name: "Murugan Idli Shop",
            description: "Authentic South Indian breakfast with fluffy idlis",
            image: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=800&q=80",
            address: "Besant Nagar, Chennai, Tamil Nadu",
            rating: 4.4,
            cuisine: "South Indian",
            country: "India",
            state: "Tamil Nadu",
            city: "Chennai",
            latitude: 13.0067,
            longitude: 80.2669,
            menu: [
                { name: "Ghee Podi Idli", description: "Soft idlis topped with ghee and aromatic spice powder", price: 80, isVeg: true, category: "Breakfast" },
                { name: "Sambar Idli", description: "Steamed rice cakes served with hot sambar", price: 70, isVeg: true, category: "Breakfast" },
                { name: "Idli with Sambhar & Chutney", description: "Traditional breakfast combo with 4 pieces idli", price: 100, isVeg: true, category: "Breakfast" },
                { name: "Masala Dosa", description: "Crispy rice crepe with spiced potato filling", price: 120, isVeg: true, category: "Main Course" },
                { name: "Rava Masala Dosa", description: "Extra crispy semolina dosa with potato masala", price: 130, isVeg: true, category: "Main Course" },
                { name: "Paper Dosa", description: "Thin, crispy rice crepe served with sambar and chutney", price: 110, isVeg: true, category: "Main Course" },
                { name: "Onion Dosa", description: "Crispy dosa with onion stuffing", price: 100, isVeg: true, category: "Main Course" },
                { name: "Cheese Dosa", description: "Dosa with melted cheese and potato filling", price: 150, isVeg: true, category: "Main Course" },
                { name: "Paneer Dosa", description: "Crispy dosa filled with cottage cheese and spices", price: 140, isVeg: true, category: "Main Course" },
                { name: "Medu Vada", description: "Soft fried lentil donuts served with sambar", price: 80, isVeg: true, category: "Starter" },
                { name: "Cheese Medu Vada", description: "Medu vada with cheese stuffing", price: 100, isVeg: true, category: "Starter" },
                { name: "Uttapam", description: "Thick savory pancake with vegetable toppings", price: 120, isVeg: true, category: "Main Course" },
                { name: "Onion Uttapam", description: "Uttapam with onion and green chili", price: 110, isVeg: true, category: "Main Course" },
                { name: "Tomato Uttapam", description: "Uttapam topped with fresh tomatoes", price: 110, isVeg: true, category: "Main Course" },
                { name: "Pongal", description: "Rice and lentil porridge cooked with ghee and cashews", price: 100, isVeg: true, category: "Breakfast" },
                { name: "Vegetable Pongal", description: "Pongal with carrots, beans and peas", price: 110, isVeg: true, category: "Breakfast" },
                { name: "Appam with Stew", description: "Rice pancakes served with vegetable stew", price: 120, isVeg: true, category: "Breakfast" },
                { name: "Puttu Kudam", description: "Cylindrical steamed cake with jaggery filling", price: 80, isVeg: true, category: "Breakfast" },
                { name: "Sambar", description: "Spiced lentil soup with vegetables", price: 60, isVeg: true, category: "Soup" },
                { name: "Rasam", description: "Tangy and spicy tamarind soup", price: 70, isVeg: true, category: "Soup" },
                { name: "Mulligatawny Soup", description: "Creamy lentil soup with spices", price: 80, isVeg: true, category: "Soup" },
                { name: "Curd Rice", description: "Rice with yogurt and tempering of mustard and curry leaves", price: 90, isVeg: true, category: "Main Course" },
                { name: "Lemon Rice", description: "Flavored rice with lemon and peanuts", price: 100, isVeg: true, category: "Main Course" },
                { name: "Tomato Rice", description: "Rice cooked with tomato puree and spices", price: 100, isVeg: true, category: "Main Course" },
                { name: "Vegetable Rice", description: "Rice with assorted vegetables", price: 110, isVeg: true, category: "Main Course" },
                { name: "Coconut Rice", description: "Rice with grated coconut and green chili", price: 100, isVeg: true, category: "Main Course" },
                { name: "Filter Coffee", description: "Traditional South Indian coffee made with filter", price: 50, isVeg: true, category: "Beverage" },
                { name: "South Indian Coffee with Milk", description: "Strong filter coffee with hot milk", price: 60, isVeg: true, category: "Beverage" },
                { name: "Tea", description: "Traditional South Indian tea", price: 40, isVeg: true, category: "Beverage" },
                { name: "Tiffin Sampler", description: "Mix of South Indian breakfast items", price: 150, isVeg: true, category: "Breakfast" }
            ]
        },
        {
            name: "Ratna Cafe",
            description: "Legendary sambar idli since 1948",
            image: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=800&q=80",
            address: "Triplicane, Chennai, Tamil Nadu",
            rating: 4.6,
            cuisine: "South Indian",
            country: "India",
            state: "Tamil Nadu",
            city: "Chennai",
            latitude: 13.0495,
            longitude: 80.2800,
            menu: [
                { name: "Sambhar Idli", description: "Soft steamed idlis with hot spiced sambar", price: 70, isVeg: true, category: "Breakfast" },
                { name: "Plain Idli", description: "Steamed rice cakes with chutney", price: 60, isVeg: true, category: "Breakfast" },
                { name: "Ghee Roast Idli", description: "Idlis with melted ghee and spices", price: 90, isVeg: true, category: "Breakfast" },
                { name: "Masala Dosa", description: "Crispy dosa with potato masala", price: 110, isVeg: true, category: "Main Course" },
                { name: "Plain Dosa", description: "Simple crispy rice crepe", price: 90, isVeg: true, category: "Main Course" },
                { name: "Paper Dosa", description: "Thin paper-like crispy dosa", price: 100, isVeg: true, category: "Main Course" },
                { name: "Rava Dosa", description: "Semolina-based crispy dosa", price: 120, isVeg: true, category: "Main Course" },
                { name: "Medu Vada", description: "Soft lentil donuts", price: 75, isVeg: true, category: "Starter" },
                { name: "Chikhalwali Vada", description: "Spiced lentil fritters", price: 80, isVeg: true, category: "Starter" },
                { name: "Sambar", description: "Traditional sambar with vegetables", price: 60, isVeg: true, category: "Soup" },
                { name: "Rasam", description: "Tangy tamarind soup", price: 65, isVeg: true, category: "Soup" },
                { name: "Curd Rice", description: "Rice with yogurt and tempering", price: 85, isVeg: true, category: "Main Course" },
                { name: "Lemon Rice", description: "Rice with lemon flavor", price: 95, isVeg: true, category: "Main Course" },
                { name: "Uttapam", description: "Savory pancake with vegetables", price: 100, isVeg: true, category: "Main Course" },
                { name: "Upma", description: "Semolina based savory dish", price: 80, isVeg: true, category: "Main Course" },
                { name: "Kesari", description: "Sweet semolina pudding", price: 70, isVeg: true, category: "Dessert" },
                { name: "Payasam", description: "Traditional sweet dish", price: 80, isVeg: true, category: "Dessert" },
                { name: "Filter Coffee", description: "Traditional coffee", price: 45, isVeg: true, category: "Beverage" },
                { name: "Tea", description: "South Indian tea", price: 35, isVeg: true, category: "Beverage" },
                { name: "Buttermilk", description: "Fresh buttermilk", price: 40, isVeg: true, category: "Beverage" },
                { name: "Mango Lassi", description: "Sweet mango yogurt drink", price: 60, isVeg: true, category: "Beverage" },
                { name: "Sugarcane Juice", description: "Fresh sugarcane juice", price: 50, isVeg: true, category: "Beverage" }
            ]
        },
        {
            name: "Saravana Bhavan",
            description: "Legendary vegetarian chain worldwide",
            image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=800&q=80",
            address: "Multiple locations, Chennai, Tamil Nadu",
            rating: 4.5,
            cuisine: "South Indian",
            country: "India",
            state: "Tamil Nadu",
            city: "Chennai",
            latitude: 13.0827,
            longitude: 80.2707,
            menu: [
                { name: "Masala Dosa", description: "Crispy dosa with spiced potato filling", price: 140, isVeg: true, category: "Main Course" },
                { name: "Rava Masala Dosa", description: "Semolina dosa with potato masala", price: 150, isVeg: true, category: "Main Course" },
                { name: "Paneer Dosa", description: "Dosa filled with cottage cheese", price: 160, isVeg: true, category: "Main Course" },
                { name: "Cheese Dosa", description: "Dosa with melted cheese", price: 170, isVeg: true, category: "Main Course" },
                { name: "Onion Dosa", description: "Dosa with onion filling", price: 120, isVeg: true, category: "Main Course" },
                { name: "Plain Dosa", description: "Simple crispy dosa", price: 110, isVeg: true, category: "Main Course" },
                { name: "Sambhar Idli", description: "Idlis with hot sambar", price: 90, isVeg: true, category: "Breakfast" },
                { name: "Medu Vada", description: "Soft lentil donuts", price: 100, isVeg: true, category: "Starter" },
                { name: "Uttapam", description: "Savory pancake with vegetables", price: 130, isVeg: true, category: "Main Course" },
                { name: "Mini Tiffin", description: "Assorted breakfast items", price: 180, isVeg: true, category: "Breakfast" },
                { name: "Full Meals", description: "Complete South Indian meal", price: 200, isVeg: true, category: "Main Course" },
                { name: "Pongal", description: "Rice and lentil porridge", price: 120, isVeg: true, category: "Breakfast" },
                { name: "Vegetable Pongal", description: "Pongal with vegetables", price: 130, isVeg: true, category: "Breakfast" },
                { name: "Appam with Stew", description: "Rice pancakes with stew", price: 140, isVeg: true, category: "Breakfast" },
                { name: "Puttu", description: "Steamed cylindrical cake", price: 100, isVeg: true, category: "Breakfast" },
                { name: "Sambar", description: "Spiced lentil soup", price: 70, isVeg: true, category: "Soup" },
                { name: "Rasam", description: "Tangy tamarind soup", price: 80, isVeg: true, category: "Soup" },
                { name: "Curd Rice", description: "Rice with yogurt", price: 100, isVeg: true, category: "Main Course" },
                { name: "Lemon Rice", description: "Rice with lemon", price: 110, isVeg: true, category: "Main Course" },
                { name: "Vegetable Rice", description: "Rice with vegetables", price: 120, isVeg: true, category: "Main Course" },
                { name: "Coconut Rice", description: "Rice with coconut", price: 110, isVeg: true, category: "Main Course" },
                { name: "Filter Coffee", description: "Traditional coffee", price: 60, isVeg: true, category: "Beverage" },
                { name: "Tea", description: "South Indian tea", price: 50, isVeg: true, category: "Beverage" },
                { name: "Lassi", description: "Sweet yogurt drink", price: 70, isVeg: true, category: "Beverage" },
                { name: "Jaggery Payasam", description: "Sweet jaggery pudding", price: 90, isVeg: true, category: "Dessert" },
                { name: "Carrot Halwa", description: "Sweet carrot dessert", price: 100, isVeg: true, category: "Dessert" },
                { name: "Gulab Jamun", description: "Sweet milk solids in syrup", price: 80, isVeg: true, category: "Dessert" },
                { name: "Kesari", description: "Sweet semolina pudding", price: 85, isVeg: true, category: "Dessert" }
            ]
        },
        {
            name: "Buhari Hotel",
            description: "Birthplace of Chicken 65",
            image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=800&q=80",
            address: "Anna Salai, Chennai, Tamil Nadu",
            rating: 4.2,
            cuisine: "Mughlai",
            country: "India",
            state: "Tamil Nadu",
            city: "Chennai",
            latitude: 13.0569,
            longitude: 80.2425,
            menu: [
                { name: "Chicken 65", description: "Signature spicy fried chicken - Buhari's most famous dish", price: 280, isVeg: false, category: "Starter" },
                { name: "Mutton 65", description: "Spicy fried mutton", price: 320, isVeg: false, category: "Starter" },
                { name: "Fish 65", description: "Crispy fried fish pieces", price: 300, isVeg: false, category: "Starter" },
                { name: "Chicken Tikka", description: "Grilled marinated chicken", price: 260, isVeg: false, category: "Starter" },
                { name: "Tandoori Chicken Half", description: "Half tandoori chicken", price: 350, isVeg: false, category: "Main Course" },
                { name: "Tandoori Chicken Full", description: "Full tandoori chicken", price: 600, isVeg: false, category: "Main Course" },
                { name: "Butter Chicken", description: "Creamy tomato sauce chicken", price: 300, isVeg: false, category: "Main Course" },
                { name: "Chicken Tikka Masala", description: "Grilled chicken in cream sauce", price: 280, isVeg: false, category: "Main Course" },
                { name: "Chicken Chettinad", description: "Spiced chicken Chettinad style", price: 320, isVeg: false, category: "Main Course" },
                { name: "Biryani - Chicken", description: "Fragrant rice with chicken", price: 280, isVeg: false, category: "Main Course" },
                { name: "Biryani - Mutton", description: "Fragrant rice with mutton", price: 320, isVeg: false, category: "Main Course" },
                { name: "Biryani - Egg", description: "Fragrant rice with eggs", price: 240, isVeg: false, category: "Main Course" },
                { name: "Paneer Tikka", description: "Grilled cottage cheese", price: 240, isVeg: true, category: "Starter" },
                { name: "Paneer Tikka Masala", description: "Paneer in cream sauce", price: 260, isVeg: true, category: "Main Course" },
                { name: "Dal Makhani", description: "Creamy black lentils", price: 240, isVeg: true, category: "Main Course" },
                { name: "Paneer Butter Masala", description: "Paneer in butter sauce", price: 270, isVeg: true, category: "Main Course" },
                { name: "Chole Bhature", description: "Chickpea curry with fried bread", price: 180, isVeg: true, category: "Main Course" },
                { name: "Vegetable Biryani", description: "Rice with vegetables", price: 200, isVeg: true, category: "Main Course" },
                { name: "Naan", description: "Tandoor bread", price: 60, isVeg: true, category: "Bread" },
                { name: "Butter Naan", description: "Naan with butter", price: 80, isVeg: true, category: "Bread" },
                { name: "Garlic Naan", description: "Naan with garlic", price: 90, isVeg: true, category: "Bread" },
                { name: "Cheese Naan", description: "Naan with cheese", price: 120, isVeg: true, category: "Bread" },
                { name: "Paratha", description: "Layered flatbread", price: 70, isVeg: true, category: "Bread" },
                { name: "Chicken Seekh Kebab", description: "Minced chicken kebab", price: 240, isVeg: false, category: "Starter" },
                { name: "Lamb Seekh Kebab", description: "Minced lamb kebab", price: 280, isVeg: false, category: "Starter" },
                { name: "Shami Kebab", description: "Fried minced meat kebab", price: 220, isVeg: false, category: "Starter" },
                { name: "Raita", description: "Yogurt side dish", price: 50, isVeg: true, category: "Side" },
                { name: "Gulab Jamun", description: "Sweet milk solids in syrup", price: 80, isVeg: true, category: "Dessert" },
                { name: "Kheer", description: "Rice pudding", price: 90, isVeg: true, category: "Dessert" }
            ]
        },
        {
            name: "Anjappar Chettinad",
            description: "Famous Chettinad cuisine",
            image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&q=80",
            address: "T Nagar, Chennai, Tamil Nadu",
            rating: 4.3,
            cuisine: "Chettinad",
            country: "India",
            state: "Tamil Nadu",
            city: "Chennai",
            latitude: 13.0418,
            longitude: 80.2341,
            menu: [
                { name: "Chicken Chettinad", description: "Succulent chicken in aromatic Chettinad spices", price: 320, isVeg: false, category: "Main Course" },
                { name: "Mutton Chettinad", description: "Tender mutton cooked in traditional Chettinad style", price: 380, isVeg: false, category: "Main Course" },
                { name: "Fish Chettinad", description: "Fresh fish fillet in spiced Chettinad gravy", price: 360, isVeg: false, category: "Main Course" },
                { name: "Prawn Chettinad", description: "Tender prawns in Chettinad sauce", price: 400, isVeg: false, category: "Main Course" },
                { name: "Paneer Chettinad", description: "Soft paneer in Chettinad spice blend", price: 240, isVeg: true, category: "Main Course" },
                { name: "Vegetable Chettinad", description: "Mixed vegetables in Chettinad spices", price: 180, isVeg: true, category: "Main Course" },
                { name: "Chettinad Egg Curry", description: "Boiled eggs in spicy Chettinad sauce", price: 200, isVeg: false, category: "Main Course" },
                { name: "Mutton Sukka", description: "Dry mutton preparation with roasted spices", price: 350, isVeg: false, category: "Main Course" },
                { name: "Chicken Sukka", description: "Dry chicken with aromatic spices", price: 300, isVeg: false, category: "Main Course" },
                { name: "Veg Kola Urundai", description: "Spiced vegetable balls in gravy", price: 180, isVeg: true, category: "Starter" },
                { name: "Chicken Kola Urundai", description: "Spiced chicken balls in gravy", price: 240, isVeg: false, category: "Starter" },
                { name: "Chettinad Paratha", description: "Layered flatbread with Chettinad spices", price: 70, isVeg: true, category: "Bread" },
                { name: "Mutton Keema Paratha", description: "Paratha filled with mutton keema", price: 100, isVeg: false, category: "Bread" },
                { name: "Chettinad Biryani", description: "Fragrant rice cooked with meat in Chettinad style", price: 320, isVeg: false, category: "Main Course" },
                { name: "Vegetable Biryani", description: "Rice with vegetables in Chettinad spices", price: 220, isVeg: true, category: "Main Course" },
                { name: "Chettinad Soup", description: "Spiced traditional Chettinad soup", price: 80, isVeg: false, category: "Soup" },
                { name: "Veg Kola Soup", description: "Vegetable ball soup", price: 70, isVeg: true, category: "Soup" },
                { name: "Chettinad Gravy", description: "Rich spiced gravy base", price: 60, isVeg: true, category: "Side" },
                { name: "Curd Rice", description: "Rice with yogurt", price: 90, isVeg: true, category: "Main Course" },
                { name: "Lemon Rice", description: "Rice with lemon flavor", price: 100, isVeg: true, category: "Main Course" },
                { name: "Rasam", description: "Tangy tamarind soup", price: 70, isVeg: true, category: "Soup" },
                { name: "Sambar", description: "Spiced lentil soup", price: 60, isVeg: true, category: "Soup" },
                { name: "Idli", description: "Steamed rice cakes", price: 80, isVeg: true, category: "Breakfast" },
                { name: "Dosa", description: "Crispy rice crepe", price: 100, isVeg: true, category: "Main Course" },
                { name: "Vada", description: "Lentil donuts", price: 75, isVeg: true, category: "Starter" },
                { name: "Uttapam", description: "Savory pancake", price: 120, isVeg: true, category: "Main Course" }
            ]
        },
        {
            name: "Karavalli",
            description: "Coastal cuisine and seafood specialties",
            image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80",
            address: "Luz Church Road, Mylapore, Chennai, Tamil Nadu",
            rating: 4.5,
            cuisine: "Seafood",
            country: "India",
            state: "Tamil Nadu",
            city: "Chennai",
            latitude: 13.0300,
            longitude: 80.2700,
            menu: [
                { name: "Fish Curry", description: "Traditional fish curry in coconut or tomato gravy", price: 320, isVeg: false, category: "Main Course" },
                { name: "Prawns Fry", description: "Crispy fried prawns with spices", price: 380, isVeg: false, category: "Starter" },
                { name: "Crab Masala", description: "Spiced crab preparation in rich gravy", price: 420, isVeg: false, category: "Main Course" },
                { name: "Squid Fry", description: "Tender squid fried with spices", price: 340, isVeg: false, category: "Starter" },
                { name: "Mackerel Fry", description: "Crispy fried mackerel", price: 300, isVeg: false, category: "Main Course" },
                { name: "Pomfret Fry", description: "Whole pomfret fried until crispy", price: 380, isVeg: false, category: "Main Course" },
                { name: "Surmai Curry", description: "King fish in spiced gravy", price: 360, isVeg: false, category: "Main Course" },
                { name: "Prawn Curry", description: "Prawns in coconut or tomato curry", price: 400, isVeg: false, category: "Main Course" },
                { name: "Crab Butter Garlic", description: "Signature crab preparation with butter and garlic", price: 450, isVeg: false, category: "Main Course" },
                { name: "Tandoori Fish", description: "Fish marinated and grilled in tandoor", price: 350, isVeg: false, category: "Main Course" },
                { name: "Tandoori Prawns", description: "Grilled jumbo prawns with tandoori spices", price: 420, isVeg: false, category: "Starter" },
                { name: "Fish Tikka", description: "Fish pieces marinated and grilled", price: 320, isVeg: false, category: "Starter" },
                { name: "Prawn 65", description: "Spicy fried prawns", price: 380, isVeg: false, category: "Starter" },
                { name: "Karimeen Pollichathu", description: "Pearl spot fish wrapped in banana leaf", price: 420, isVeg: false, category: "Main Course" },
                { name: "Fish Biryani", description: "Fish with fragrant rice", price: 350, isVeg: false, category: "Main Course" },
                { name: "Prawn Biryani", description: "Prawns with fragrant rice", price: 400, isVeg: false, category: "Main Course" },
                { name: "Crab Biryani", description: "Crab meat with rice", price: 420, isVeg: false, category: "Main Course" },
                { name: "Mixed Seafood Curry", description: "Assorted seafood in curry", price: 450, isVeg: false, category: "Main Course" },
                { name: "Fish Fry Plate", description: "Assorted fried fish pieces", price: 400, isVeg: false, category: "Main Course" },
                { name: "Seafood Platter", description: "Mix of various seafood items", price: 650, isVeg: false, category: "Main Course" },
                { name: "Lemon Butter Fish", description: "Fish in lemon butter sauce", price: 340, isVeg: false, category: "Main Course" },
                { name: "Garlic Butter Prawns", description: "Prawns in garlic butter", price: 420, isVeg: false, category: "Main Course" },
                { name: "Chili Garlic Fish", description: "Fish with chili and garlic", price: 320, isVeg: false, category: "Main Course" },
                { name: "Rice - Plain Basmati", description: "Fragrant basmati rice", price: 100, isVeg: true, category: "Side" },
                { name: "Rice - Coconut Rice", description: "Rice with grated coconut", price: 120, isVeg: true, category: "Side" },
                { name: "Raita", description: "Yogurt side dish", price: 60, isVeg: true, category: "Side" },
                { name: "Papadum", description: "Crispy lentil wafer", price: 30, isVeg: true, category: "Side" }
            ]
        },
        {
            name: "Rayar's Mess",
            description: "Traditional Brahmin vegetarian meals",
            image: "https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=800&q=80",
            address: "Mylapore, Chennai, Tamil Nadu",
            rating: 4.6,
            cuisine: "South Indian",
            country: "India",
            state: "Tamil Nadu",
            city: "Chennai",
            latitude: 13.0339,
            longitude: 80.2619,
            menu: [
                { name: "Full Meals", description: "Traditional South Indian thali", price: 150, isVeg: true, category: "Main Course" },
                { name: "Curd Rice", description: "Rice with yogurt and tempering", price: 80, isVeg: true, category: "Main Course" },
                { name: "Rasam", description: "Tangy tamarind soup", price: 50, isVeg: true, category: "Soup" },
                { name: "Sambar", description: "Spiced lentil soup", price: 50, isVeg: true, category: "Soup" },
                { name: "Idli", description: "Steamed rice cakes", price: 60, isVeg: true, category: "Breakfast" },
                { name: "Dosa", description: "Crispy rice crepe", price: 80, isVeg: true, category: "Main Course" },
                { name: "Uttapam", description: "Savory pancake", price: 90, isVeg: true, category: "Main Course" },
                { name: "Vada", description: "Lentil donuts", price: 60, isVeg: true, category: "Starter" },
                { name: "Lemon Rice", description: "Rice with lemon", price: 80, isVeg: true, category: "Main Course" },
                { name: "Tomato Rice", description: "Rice with tomato puree", price: 80, isVeg: true, category: "Main Course" },
                { name: "Coconut Rice", description: "Rice with coconut", price: 80, isVeg: true, category: "Main Course" },
                { name: "Pongal", description: "Rice and lentil porridge", price: 90, isVeg: true, category: "Breakfast" },
                { name: "Upma", description: "Semolina savory dish", price: 70, isVeg: true, category: "Main Course" },
                { name: "Chikhalwali Vada", description: "Spiced lentil fritters", price: 70, isVeg: true, category: "Starter" },
                { name: "Medu Vada", description: "Soft lentil donuts", price: 70, isVeg: true, category: "Starter" },
                { name: "Appam", description: "Rice pancakes", price: 80, isVeg: true, category: "Breakfast" },
                { name: "Puttu", description: "Steamed cylindrical cake", price: 70, isVeg: true, category: "Breakfast" },
                { name: "Idiyappam", description: "String hoppers", price: 80, isVeg: true, category: "Main Course" },
                { name: "Kesari", description: "Sweet semolina pudding", price: 60, isVeg: true, category: "Dessert" },
                { name: "Payasam", description: "Traditional sweet dish", price: 70, isVeg: true, category: "Dessert" },
                { name: "Gulab Jamun", description: "Sweet milk solids in syrup", price: 60, isVeg: true, category: "Dessert" },
                { name: "Filter Coffee", description: "Traditional coffee", price: 40, isVeg: true, category: "Beverage" },
                { name: "Tea", description: "South Indian tea", price: 30, isVeg: true, category: "Beverage" },
                { name: "Buttermilk", description: "Fresh buttermilk", price: 35, isVeg: true, category: "Beverage" },
                { name: "Lassi", description: "Sweet yogurt drink", price: 50, isVeg: true, category: "Beverage" },
                { name: "Jaggery Payasam", description: "Sweet jaggery pudding", price: 70, isVeg: true, category: "Dessert" }
            ]
        },
        {
            name: "Dakshin",
            description: "Fine dining South Indian cuisine",
            image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&q=80",
            address: "ITC Grand Chola, Sheraton, Chennai, Tamil Nadu",
            rating: 4.7,
            cuisine: "South Indian",
            country: "India",
            state: "Tamil Nadu",
            city: "Chennai",
            latitude: 13.0467,
            longitude: 80.2556,
            menu: [
                { name: "Masala Dosa - Premium", description: "Exquisite crispy dosa with potato masala", price: 250, isVeg: true, category: "Main Course" },
                { name: "Rava Masala Dosa", description: "Semolina dosa with fine preparation", price: 270, isVeg: true, category: "Main Course" },
                { name: "Paneer Dosa", description: "Premium paneer dosa", price: 280, isVeg: true, category: "Main Course" },
                { name: "Cheese Dosa", description: "Artisanal cheese dosa", price: 290, isVeg: true, category: "Main Course" },
                { name: "Set Dosa", description: "Premium set of 3 dosas", price: 380, isVeg: true, category: "Main Course" },
                { name: "Sambhar Idli", description: "Premium idli with sambar", price: 200, isVeg: true, category: "Breakfast" },
                { name: "Ghee Roast Idli", description: "Idli with ghee and spices", price: 220, isVeg: true, category: "Breakfast" },
                { name: "Uttapam - Deluxe", description: "Premium savory pancake", price: 240, isVeg: true, category: "Main Course" },
                { name: "Chettinad Chicken", description: "Premium chicken Chettinad", price: 420, isVeg: false, category: "Main Course" },
                { name: "Chettinad Mutton", description: "Premium mutton Chettinad", price: 480, isVeg: false, category: "Main Course" },
                { name: "Chicken Biryani - Premium", description: "Exquisite chicken biryani", price: 380, isVeg: false, category: "Main Course" },
                { name: "Seafood Preparation", description: "Chef's special seafood", price: 520, isVeg: false, category: "Main Course" },
                { name: "Sambar", description: "Premium sambar", price: 120, isVeg: true, category: "Soup" },
                { name: "Rasam", description: "Premium rasam", price: 130, isVeg: true, category: "Soup" },
                { name: "Curd Rice", description: "Premium curd rice", price: 160, isVeg: true, category: "Main Course" },
                { name: "Lemon Rice", description: "Premium lemon rice", price: 170, isVeg: true, category: "Main Course" },
                { name: "Coconut Rice", description: "Premium coconut rice", price: 180, isVeg: true, category: "Main Course" },
                { name: "Pongal - Premium", description: "Exquisite pongal", price: 200, isVeg: true, category: "Breakfast" },
                { name: "Appam with Stew", description: "Premium appam with stew", price: 240, isVeg: true, category: "Breakfast" },
                { name: "Puttu Kudam", description: "Premium puttu", price: 180, isVeg: true, category: "Breakfast" },
                { name: "Paneer Tikka Masala", description: "Premium paneer preparation", price: 350, isVeg: true, category: "Main Course" },
                { name: "Idiyappam Premium", description: "Premium string hoppers", price: 240, isVeg: true, category: "Main Course" },
                { name: "Filter Coffee - Premium", description: "Artisanal filter coffee", price: 120, isVeg: true, category: "Beverage" },
                { name: "Payasam - Deluxe", description: "Premium sweet dish", price: 180, isVeg: true, category: "Dessert" },
                { name: "Gulab Jamun - Premium", description: "Artisanal gulab jamun", price: 150, isVeg: true, category: "Dessert" },
                { name: "Kesari", description: "Premium kesari", price: 140, isVeg: true, category: "Dessert" },
                { name: "Chef's Special Platter", description: "Chef's curated selection", price: 650, isVeg: false, category: "Main Course" }
            ]
        },
        {
            name: "Cholan",
            description: "Authentic biryani and Chettinad specialties",
            image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80",
            address: "Purasawalkam, Chennai, Tamil Nadu",
            rating: 4.2,
            cuisine: "Biryani",
            country: "India",
            state: "Tamil Nadu",
            city: "Chennai",
            latitude: 13.0556,
            longitude: 80.2500,
            menu: [
                { name: "Chicken Biryani", description: "Fragrant rice with tender chicken", price: 280, isVeg: false, category: "Main Course" },
                { name: "Mutton Biryani", description: "Slow-cooked rice with succulent mutton", price: 320, isVeg: false, category: "Main Course" },
                { name: "Goat Biryani", description: "Traditional biryani with tender goat meat", price: 340, isVeg: false, category: "Main Course" },
                { name: "Fish Biryani", description: "Delicate fish cooked with fragrant rice", price: 300, isVeg: false, category: "Main Course" },
                { name: "Prawn Biryani", description: "Jumbo prawns in aromatic rice", price: 380, isVeg: false, category: "Main Course" },
                { name: "Paneer Biryani", description: "Soft paneer pieces with fragrant rice", price: 240, isVeg: true, category: "Main Course" },
                { name: "Vegetable Biryani", description: "Mixed vegetables in layered rice", price: 200, isVeg: true, category: "Main Course" },
                { name: "Egg Biryani", description: "Boiled eggs with fragrant rice", price: 220, isVeg: false, category: "Main Course" },
                { name: "Dindigul Biryani", description: "Spicy short grain rice biryani", price: 290, isVeg: false, category: "Main Course" },
                { name: "Hyderabadi Biryani", description: "Traditional Hyderabadi style biryani", price: 300, isVeg: false, category: "Main Course" },
                { name: "Lucknowi Biryani", description: "Fragrant biryani from Lucknow style", price: 310, isVeg: false, category: "Main Course" },
                { name: "Kolkata Biryani with Potato", description: "Kolkata biryani with boiled potato", price: 280, isVeg: false, category: "Main Course" },
                { name: "Chicken Chettinad", description: "Chicken in Chettinad spices", price: 280, isVeg: false, category: "Main Course" },
                { name: "Mutton Chettinad", description: "Mutton in Chettinad spices", price: 320, isVeg: false, category: "Main Course" },
                { name: "Paneer Chettinad", description: "Paneer in Chettinad style", price: 220, isVeg: true, category: "Main Course" },
                { name: "Raita", description: "Cooling yogurt side dish", price: 60, isVeg: true, category: "Side" },
                { name: "Pickle", description: "Traditional mango or lime pickle", price: 30, isVeg: true, category: "Side" },
                { name: "Biryani Rice (Plain)", description: "Fragrant basmati rice", price: 80, isVeg: true, category: "Side" },
                { name: "Sambar", description: "Spiced lentil soup", price: 60, isVeg: true, category: "Soup" },
                { name: "Rasam", description: "Tamarind soup", price: 70, isVeg: true, category: "Soup" },
                { name: "Curd Rice", description: "Rice with yogurt", price: 90, isVeg: true, category: "Main Course" },
                { name: "Lemon Rice", description: "Rice with lemon", price: 100, isVeg: true, category: "Main Course" },
                { name: "Idli", description: "Steamed rice cakes", price: 70, isVeg: true, category: "Breakfast" },
                { name: "Dosa", description: "Crispy rice crepe", price: 90, isVeg: true, category: "Main Course" },
                { name: "Vada", description: "Lentil donuts", price: 70, isVeg: true, category: "Starter" },
                { name: "Uttapam", description: "Savory pancake", price: 110, isVeg: true, category: "Main Course" },
                { name: "Filter Coffee", description: "Traditional coffee", price: 50, isVeg: true, category: "Beverage" }
            ]
        },
    ]

    for (const r of tamilNaduRestaurants) {

        const existingRestaurant = await prisma.restaurant.findFirst({
            where: { name: r.name }
        })

        if (existingRestaurant) {
            console.log(`🔄 Updating existing restaurant: ${r.name} with ${r.menu.length} menu items...`)

            // 0. Fetch existing items to clean up relations
            const existingItems = await prisma.menuItem.findMany({
                where: { restaurantId: existingRestaurant.id },
                select: { id: true }
            })
            const existingItemIds = existingItems.map(i => i.id)

            if (existingItemIds.length > 0) {
                // 0a. Clear related CartItems
                await prisma.cartItem.deleteMany({
                    where: { menuItemId: { in: existingItemIds } }
                })

                // 0b. Clear related OrderItems (Warning: This clears history for these specific items)
                await prisma.orderItem.deleteMany({
                    where: { menuItemId: { in: existingItemIds } }
                })
            }

            // 1. Clear existing menu items to prevent duplicates/mixing
            await prisma.menuItem.deleteMany({
                where: { restaurantId: existingRestaurant.id }
            })

            // 2. Update Restaurant & Add New Menu
            await prisma.restaurant.update({
                where: { id: existingRestaurant.id },
                data: {
                    description: r.description,
                    image: r.image,
                    address: r.address,
                    rating: r.rating,
                    cuisine: r.cuisine,
                    latitude: r.latitude,
                    longitude: r.longitude,
                    menu: {
                        create: r.menu.map(item => ({
                            name: item.name,
                            description: item.description,
                            price: item.price,
                            isVeg: item.isVeg,
                            category: item.category,
                            image: r.image
                        }))
                    }
                }
            })
        } else {
            console.log(`✨ Creating new restaurant: ${r.name} with ${r.menu.length} menu items...`)

            await prisma.restaurant.create({
                data: {
                    name: r.name,
                    description: r.description,
                    image: r.image,
                    address: r.address,
                    rating: r.rating,
                    cuisine: r.cuisine,
                    region: "IN",
                    currency: "INR",
                    latitude: r.latitude,
                    longitude: r.longitude,
                    openTime: "07:00",
                    closeTime: "22:00",
                    menu: {
                        create: r.menu.map(item => ({
                            name: item.name,
                            description: item.description,
                            price: item.price,
                            isVeg: item.isVeg,
                            category: item.category,
                            image: r.image
                        }))
                    }
                }
            })
        }
    }

    console.log("✅ Detailed Tamil Nadu Restaurants Seeded (Duplicates Handled)!")
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
