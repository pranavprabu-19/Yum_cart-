export const globalRestaurants = [
    // TAMIL NADU - Chennai
    {
        name: "Murugan Idli Shop",
        description: "Authentic South Indian breakfast",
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
            { name: "Ghee Podi Idli", description: "Soft idlis with ghee and spice powder", price: 80, isVeg: true, category: "Breakfast" },
            { name: "Masala Dosa", description: "Crispy dosa with potato filling", price: 90, isVeg: true, category: "Breakfast" },
            { name: "Filter Coffee", description: "Traditional South Indian coffee", price: 40, isVeg: true, category: "Beverage" }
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
            { name: "Chicken Chettinad", description: "Spicy chicken curry with roasted spices", price: 280, isVeg: false, category: "Main Course" },
            { name: "Mutton Sukka", description: "Dry mutton preparation with spices", price: 350, isVeg: false, category: "Main Course" },
            { name: "Veg Kola Urundai", description: "Spiced vegetable balls in gravy", price: 180, isVeg: true, category: "Starter" }
        ]
    },
    {
        name: "Saravana Bhavan",
        description: "Legendary vegetarian chain",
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
            { name: "Rava Masala Dosa", description: "Crispy semolina dosa with potato masala", price: 120, isVeg: true, category: "Main Course" },
            { name: "Mini Tiffin", description: "Assorted South Indian breakfast items", price: 150, isVeg: true, category: "Breakfast" },
            { name: "Pongal", description: "Rice and lentil porridge", price: 80, isVeg: true, category: "Breakfast" }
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
            { name: "Chicken 65", description: "Signature spicy fried chicken", price: 240, isVeg: false, category: "Starter" },
            { name: "Biryani", description: "Fragrant rice with meat", price: 280, isVeg: false, category: "Main Course" },
            { name: "Chicken Chettinad", description: "Spicy chicken curry", price: 260, isVeg: false, category: "Main Course" }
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
            { name: "Rasam", description: "Tangy tamarind soup", price: 50, isVeg: true, category: "Soup" }
        ]
    },

    // MAHARASHTRA - Mumbai
    {
        name: "Leopold Cafe",
        description: "Iconic Mumbai cafe since 1871",
        image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
        address: "Colaba Causeway, Mumbai, Maharashtra",
        rating: 4.2,
        cuisine: "Continental",
        country: "India",
        state: "Maharashtra",
        city: "Mumbai",
        latitude: 18.9220,
        longitude: 72.8315,
        menu: [
            { name: "Chicken Tikka", description: "Grilled chicken marinated in spices", price: 320, isVeg: false, category: "Starter" },
            { name: "Fish and Chips", description: "Crispy fried fish with fries", price: 380, isVeg: false, category: "Main Course" },
            { name: "Margherita Pizza", description: "Classic pizza with tomato and mozzarella", price: 350, isVeg: true, category: "Main Course" }
        ]
    },
    {
        name: "Britannia & Co.",
        description: "Historic Parsi restaurant",
        image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
        address: "Ballard Estate, Mumbai, Maharashtra",
        rating: 4.5,
        cuisine: "Parsi",
        country: "India",
        state: "Maharashtra",
        city: "Mumbai",
        latitude: 18.9354,
        longitude: 72.8365,
        menu: [
            { name: "Berry Pulao", description: "Sweet and savory pulao with berries", price: 280, isVeg: false, category: "Main Course" },
            { name: "Dhansak", description: "Lentil curry with meat", price: 320, isVeg: false, category: "Main Course" },
            { name: "Caramel Custard", description: "Classic dessert", price: 120, isVeg: true, category: "Dessert" }
        ]
    },
    {
        name: "Trishna",
        description: "Legendary seafood restaurant",
        image: "https://images.unsplash.com/photo-1559847844-5315695dadae?w=800&q=80",
        address: "Kala Ghoda, Mumbai, Maharashtra",
        rating: 4.6,
        cuisine: "Seafood",
        country: "India",
        state: "Maharashtra",
        city: "Mumbai",
        latitude: 18.9294,
        longitude: 72.8321,
        menu: [
            { name: "Butter Garlic Crab", description: "Signature crab preparation", price: 1200, isVeg: false, category: "Main Course" },
            { name: "Tandoori Prawns", description: "Grilled jumbo prawns", price: 850, isVeg: false, category: "Starter" },
            { name: "Pomfret Fry", description: "Crispy fried pomfret", price: 650, isVeg: false, category: "Main Course" }
        ]
    },
    {
        name: "Cafe Madras",
        description: "Authentic South Indian food",
        image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=800&q=80",
        address: "Matunga, Mumbai, Maharashtra",
        rating: 4.4,
        cuisine: "South Indian",
        country: "India",
        state: "Maharashtra",
        city: "Mumbai",
        latitude: 19.0260,
        longitude: 72.8777,
        menu: [
            { name: "Rava Masala Dosa", description: "Crispy semolina crepe", price: 140, isVeg: true, category: "Main Course" },
            { name: "Filter Coffee", description: "Strong South Indian coffee", price: 50, isVeg: true, category: "Beverage" },
            { name: "Medu Vada", description: "Crispy lentil donuts", price: 80, isVeg: true, category: "Breakfast" }
        ]
    },
    {
        name: "Bademiya",
        description: "Famous street food since 1946",
        image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=800&q=80",
        address: "Colaba, Mumbai, Maharashtra",
        rating: 4.3,
        cuisine: "Mughlai",
        country: "India",
        state: "Maharashtra",
        city: "Mumbai",
        latitude: 18.9216,
        longitude: 72.8315,
        menu: [
            { name: "Seekh Kebab", description: "Minced meat kebabs", price: 180, isVeg: false, category: "Starter" },
            { name: "Chicken Tikka Roll", description: "Grilled chicken wrapped in paratha", price: 200, isVeg: false, category: "Main Course" },
            { name: "Mutton Biryani", description: "Fragrant rice with mutton", price: 320, isVeg: false, category: "Main Course" }
        ]
    },

    // DELHI
    {
        name: "Karim's",
        description: "Legendary Mughlai cuisine since 1913",
        image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&q=80",
        address: "Jama Masjid, Old Delhi",
        rating: 4.6,
        cuisine: "Mughlai",
        country: "India",
        state: "Delhi",
        city: "New Delhi",
        latitude: 28.6507,
        longitude: 77.2334,
        menu: [
            { name: "Mutton Burra", description: "Tender grilled mutton chunks", price: 450, isVeg: false, category: "Starter" },
            { name: "Chicken Jahangiri", description: "Rich chicken curry", price: 380, isVeg: false, category: "Main Course" },
            { name: "Mutton Korma", description: "Creamy mutton curry", price: 420, isVeg: false, category: "Main Course" }
        ]
    },
    {
        name: "Indian Accent",
        description: "Modern Indian fine dining",
        image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80",
        address: "Lodhi Hotel, New Delhi",
        rating: 4.7,
        cuisine: "Contemporary Indian",
        country: "India",
        state: "Delhi",
        city: "New Delhi",
        latitude: 28.5921,
        longitude: 77.2197,
        menu: [
            { name: "Blue Cheese Naan", description: "Innovative naan with blue cheese", price: 450, isVeg: true, category: "Bread" },
            { name: "Butter Chicken Kulcha", description: "Modern take on classic dish", price: 850, isVeg: false, category: "Main Course" },
            { name: "Meetha Achaar Pork Ribs", description: "Pork ribs with sweet pickle", price: 950, isVeg: false, category: "Main Course" }
        ]
    },
    {
        name: "Kuremal Mohan Lal Kulfi Wale",
        description: "Famous stuffed kulfi since 1906",
        image: "https://images.unsplash.com/photo-1582308916570-5b0e8db6c4c4?w=800&q=80",
        address: "Chawri Bazar, Old Delhi",
        rating: 4.5,
        cuisine: "Desserts",
        country: "India",
        state: "Delhi",
        city: "New Delhi",
        latitude: 28.6489,
        longitude: 77.2289,
        menu: [
            { name: "Stuffed Mango Kulfi", description: "Mango filled with kulfi", price: 120, isVeg: true, category: "Dessert" },
            { name: "Faluda Kulfi", description: "Kulfi with vermicelli and rose syrup", price: 100, isVeg: true, category: "Dessert" },
            { name: "Paan Kulfi", description: "Betel leaf flavored kulfi", price: 90, isVeg: true, category: "Dessert" }
        ]
    },
    {
        name: "Saravana Bhavan (Delhi)",
        description: "South Indian vegetarian chain",
        image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=800&q=80",
        address: "Connaught Place, New Delhi",
        rating: 4.3,
        cuisine: "South Indian",
        country: "India",
        state: "Delhi",
        city: "New Delhi",
        latitude: 28.6315,
        longitude: 77.2167,
        menu: [
            { name: "Paper Masala Dosa", description: "Extra thin crispy dosa", price: 180, isVeg: true, category: "Main Course" },
            { name: "Idli Sambar", description: "Steamed rice cakes with lentil soup", price: 120, isVeg: true, category: "Breakfast" },
            { name: "Filter Coffee", description: "South Indian filter coffee", price: 60, isVeg: true, category: "Beverage" }
        ]
    },
    {
        name: "Pandara Road Market",
        description: "Famous street food hub",
        image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
        address: "Pandara Road, New Delhi",
        rating: 4.4,
        cuisine: "North Indian",
        country: "India",
        state: "Delhi",
        city: "New Delhi",
        latitude: 28.6139,
        longitude: 77.2090,
        menu: [
            { name: "Butter Chicken", description: "Creamy tomato-based chicken curry", price: 380, isVeg: false, category: "Main Course" },
            { name: "Dal Makhani", description: "Creamy black lentils", price: 280, isVeg: true, category: "Main Course" },
            { name: "Tandoori Chicken", description: "Clay oven roasted chicken", price: 420, isVeg: false, category: "Starter" }
        ]
    },

    // KARNATAKA - Bangalore
    {
        name: "MTR (Mavalli Tiffin Room)",
        description: "Iconic South Indian restaurant since 1924",
        image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=800&q=80",
        address: "Lalbagh Road, Bangalore, Karnataka",
        rating: 4.5,
        cuisine: "South Indian",
        country: "India",
        state: "Karnataka",
        city: "Bangalore",
        latitude: 12.9508,
        longitude: 77.5838,
        menu: [
            { name: "Rava Idli", description: "Soft semolina steamed cakes", price: 80, isVeg: true, category: "Breakfast" },
            { name: "Masala Dosa", description: "Crispy rice crepe with potato", price: 100, isVeg: true, category: "Main Course" },
            { name: "Kesari Bath", description: "Sweet semolina dessert", price: 70, isVeg: true, category: "Dessert" }
        ]
    },
    {
        name: "Vidyarthi Bhavan",
        description: "Famous for crispy dosas since 1943",
        image: "https://images.unsplash.com/photo-1694849892539-980ee69c58bc?w=800&q=80",
        address: "Basavanagudi, Bangalore, Karnataka",
        rating: 4.6,
        cuisine: "South Indian",
        country: "India",
        state: "Karnataka",
        city: "Bangalore",
        latitude: 12.9434,
        longitude: 77.5739,
        menu: [
            { name: "Set Dosa", description: "Soft thick dosas", price: 90, isVeg: true, category: "Breakfast" },
            { name: "Masala Dosa", description: "Signature crispy dosa", price: 100, isVeg: true, category: "Main Course" },
            { name: "Filter Coffee", description: "Traditional coffee", price: 40, isVeg: true, category: "Beverage" }
        ]
    },
    {
        name: "Koshy's",
        description: "Heritage cafe since 1940",
        image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
        address: "St. Mark's Road, Bangalore, Karnataka",
        rating: 4.3,
        cuisine: "Continental",
        country: "India",
        state: "Karnataka",
        city: "Bangalore",
        latitude: 12.9716,
        longitude: 77.5946,
        menu: [
            { name: "Mutton Cutlet", description: "Crispy fried mutton patties", price: 220, isVeg: false, category: "Starter" },
            { name: "Chicken Stew", description: "Mild coconut-based stew", price: 280, isVeg: false, category: "Main Course" },
            { name: "Appam", description: "Rice pancakes", price: 80, isVeg: true, category: "Bread" }
        ]
    },
    {
        name: "Nagarjuna",
        description: "Andhra-style spicy food",
        image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&q=80",
        address: "Residency Road, Bangalore, Karnataka",
        rating: 4.4,
        cuisine: "Andhra",
        country: "India",
        state: "Karnataka",
        city: "Bangalore",
        latitude: 12.9756,
        longitude: 77.6075,
        menu: [
            { name: "Gongura Mutton", description: "Mutton with sorrel leaves", price: 380, isVeg: false, category: "Main Course" },
            { name: "Andhra Meals", description: "Spicy Andhra thali", price: 250, isVeg: true, category: "Main Course" },
            { name: "Chicken Fry", description: "Spicy fried chicken", price: 320, isVeg: false, category: "Starter" }
        ]
    },
    {
        name: "Mavalli Tiffin Room",
        description: "Authentic Karnataka meals",
        image: "https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=800&q=80",
        address: "Jayanagar, Bangalore, Karnataka",
        rating: 4.5,
        cuisine: "South Indian",
        country: "India",
        state: "Karnataka",
        city: "Bangalore",
        latitude: 12.9250,
        longitude: 77.5937,
        menu: [
            { name: "Bisi Bele Bath", description: "Rice and lentil dish with vegetables", price: 140, isVeg: true, category: "Main Course" },
            { name: "Ragi Mudde", description: "Finger millet balls", price: 120, isVeg: true, category: "Main Course" },
            { name: "Puliyogare", description: "Tamarind rice", price: 100, isVeg: true, category: "Main Course" }
        ]
    },

    // KERALA
    {
        name: "Paragon Restaurant",
        description: "Famous Malabar cuisine",
        image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80",
        address: "Calicut, Kerala",
        rating: 4.6,
        cuisine: "Kerala",
        country: "India",
        state: "Kerala",
        city: "Calicut",
        latitude: 11.2588,
        longitude: 75.7804,
        menu: [
            { name: "Chicken Biryani", description: "Malabar-style biryani", price: 220, isVeg: false, category: "Main Course" },
            { name: "Fish Curry", description: "Kerala-style fish in coconut gravy", price: 280, isVeg: false, category: "Main Course" },
            { name: "Prawns Fry", description: "Crispy fried prawns", price: 350, isVeg: false, category: "Starter" }
        ]
    },
    {
        name: "Dhe Puttu",
        description: "Traditional Kerala breakfast specialist",
        image: "https://images.unsplash.com/photo-1626074353765-517a1b1e4f40?w=800&q=80",
        address: "Kochi, Kerala",
        rating: 4.5,
        cuisine: "Kerala",
        country: "India",
        state: "Kerala",
        city: "Kochi",
        latitude: 9.9312,
        longitude: 76.2673,
        menu: [
            { name: "Puttu Kadala", description: "Steamed rice cake with chickpea curry", price: 120, isVeg: true, category: "Breakfast" },
            { name: "Appam with Stew", description: "Rice pancake with vegetable stew", price: 140, isVeg: true, category: "Breakfast" },
            { name: "Kerala Parotta", description: "Layered flatbread", price: 40, isVeg: true, category: "Bread" }
        ]
    },
    {
        name: "Kayees Rahmathulla Hotel",
        description: "Authentic Malabar biryani since 1957",
        image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80",
        address: "Kannur, Kerala",
        rating: 4.7,
        cuisine: "Malabar",
        country: "India",
        state: "Kerala",
        city: "Kannur",
        latitude: 11.8745,
        longitude: 75.3704,
        menu: [
            { name: "Thalassery Biryani", description: "Fragrant short-grain rice biryani", price: 200, isVeg: false, category: "Main Course" },
            { name: "Chicken Fry", description: "Spicy fried chicken", price: 180, isVeg: false, category: "Starter" },
            { name: "Pathiri", description: "Rice bread", price: 30, isVeg: true, category: "Bread" }
        ]
    },
    {
        name: "Villa Maya",
        description: "Fine dining in heritage mansion",
        image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80",
        address: "Thiruvananthapuram, Kerala",
        rating: 4.6,
        cuisine: "Kerala Fusion",
        country: "India",
        state: "Kerala",
        city: "Thiruvananthapuram",
        latitude: 8.5241,
        longitude: 76.9366,
        menu: [
            { name: "Karimeen Pollichathu", description: "Pearl spot fish in banana leaf", price: 650, isVeg: false, category: "Main Course" },
            { name: "Kerala Sadya", description: "Traditional vegetarian feast", price: 550, isVeg: true, category: "Thali" },
            { name: "Payasam", description: "Sweet rice pudding", price: 120, isVeg: true, category: "Dessert" }
        ]
    },
    {
        name: "Sree Krishna Inn",
        description: "Budget-friendly Kerala meals",
        image: "https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=800&q=80",
        address: "Thrissur, Kerala",
        rating: 4.3,
        cuisine: "Kerala",
        country: "India",
        state: "Kerala",
        city: "Thrissur",
        latitude: 10.5276,
        longitude: 76.2144,
        menu: [
            { name: "Meals", description: "Traditional Kerala thali", price: 100, isVeg: true, category: "Thali" },
            { name: "Fish Curry Meals", description: "Rice with fish curry", price: 150, isVeg: false, category: "Main Course" },
            { name: "Banana Fry", description: "Fried banana chips", price: 40, isVeg: true, category: "Snacks" }
        ]
    },

    // WEST BENGAL - Kolkata
    {
        name: "Peter Cat",
        description: "Iconic Chelo Kebab restaurant",
        image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=800&q=80",
        address: "Park Street, Kolkata, West Bengal",
        rating: 4.5,
        cuisine: "Continental",
        country: "India",
        state: "West Bengal",
        city: "Kolkata",
        latitude: 22.5533,
        longitude: 88.3526,
        menu: [
            { name: "Chelo Kebab", description: "Signature dish with kebabs and buttered rice", price: 480, isVeg: false, category: "Main Course" },
            { name: "Tandoori Chicken", description: "Clay oven roasted chicken", price: 420, isVeg: false, category: "Starter" },
            { name: "Caramel Custard", description: "Classic dessert", price: 140, isVeg: true, category: "Dessert" }
        ]
    },
    {
        name: "Flury's",
        description: "Historic Swiss bakery since 1927",
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&q=80",
        address: "Park Street, Kolkata, West Bengal",
        rating: 4.4,
        cuisine: "Bakery",
        country: "India",
        state: "West Bengal",
        city: "Kolkata",
        latitude: 22.5529,
        longitude: 88.3521,
        menu: [
            { name: "English Breakfast", description: "Complete breakfast platter", price: 380, isVeg: false, category: "Breakfast" },
            { name: "Rum Ball", description: "Chocolate rum truffle", price: 120, isVeg: true, category: "Dessert" },
            { name: "Chicken Pattice", description: "Savory pastry with chicken filling", price: 90, isVeg: false, category: "Snacks" }
        ]
    },
    {
        name: "6 Ballygunge Place",
        description: "Authentic Bengali cuisine",
        image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&q=80",
        address: "Ballygunge, Kolkata, West Bengal",
        rating: 4.6,
        cuisine: "Bengali",
        country: "India",
        state: "West Bengal",
        city: "Kolkata",
        latitude: 22.5317,
        longitude: 88.3630,
        menu: [
            { name: "Kosha Mangsho", description: "Slow-cooked mutton curry", price: 520, isVeg: false, category: "Main Course" },
            { name: "Chingri Malai Curry", description: "Prawns in coconut milk", price: 580, isVeg: false, category: "Main Course" },
            { name: "Bhapa Ilish", description: "Steamed hilsa fish", price: 650, isVeg: false, category: "Main Course" }
        ]
    },
    {
        name: "Kewpie's Kitchen",
        description: "Home-style Bengali food",
        image: "https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=800&q=80",
        address: "Elgin Road, Kolkata, West Bengal",
        rating: 4.7,
        cuisine: "Bengali",
        country: "India",
        state: "West Bengal",
        city: "Kolkata",
        latitude: 22.5424,
        longitude: 88.3528,
        menu: [
            { name: "Daab Chingri", description: "Prawns cooked in tender coconut", price: 680, isVeg: false, category: "Main Course" },
            { name: "Luchi and Alur Dom", description: "Puffed bread with potato curry", price: 180, isVeg: true, category: "Breakfast" },
            { name: "Mishti Doi", description: "Sweet yogurt", price: 100, isVeg: true, category: "Dessert" }
        ]
    },
    {
        name: "Arsalan",
        description: "Famous for Kolkata biryani",
        image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80",
        address: "Park Circus, Kolkata, West Bengal",
        rating: 4.5,
        cuisine: "Mughlai",
        country: "India",
        state: "West Bengal",
        city: "Kolkata",
        latitude: 22.5448,
        longitude: 88.3744,
        menu: [
            { name: "Mutton Biryani", description: "Kolkata-style biryani with potato", price: 280, isVeg: false, category: "Main Course" },
            { name: "Chicken Rezala", description: "Mild yogurt-based curry", price: 320, isVeg: false, category: "Main Course" },
            { name: "Mutton Chaap", description: "Mutton ribs in rich gravy", price: 380, isVeg: false, category: "Starter" }
        ]
    },

    // RAJASTHAN - Jaipur
    {
        name: "LMB (Laxmi Misthan Bhandar)",
        description: "Iconic Rajasthani sweets and snacks since 1954",
        image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=800&q=80",
        address: "Johari Bazaar, Jaipur, Rajasthan",
        rating: 4.4,
        cuisine: "Rajasthani",
        country: "India",
        state: "Rajasthan",
        city: "Jaipur",
        latitude: 26.9258,
        longitude: 75.8235,
        menu: [
            { name: "Dal Baati Churma", description: "Baked wheat balls with lentils and sweet", price: 320, isVeg: true, category: "Main Course" },
            { name: "Ghevar", description: "Traditional Rajasthani sweet", price: 180, isVeg: true, category: "Dessert" },
            { name: "Rajasthani Thali", description: "Complete Rajasthani meal", price: 450, isVeg: true, category: "Thali" }
        ]
    },
    {
        name: "Chokhi Dhani",
        description: "Ethnic village resort with traditional food",
        image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
        address: "Tonk Road, Jaipur, Rajasthan",
        rating: 4.5,
        cuisine: "Rajasthani",
        country: "India",
        state: "Rajasthan",
        city: "Jaipur",
        latitude: 26.7932,
        longitude: 75.8561,
        menu: [
            { name: "Unlimited Rajasthani Thali", description: "Authentic village-style thali", price: 850, isVeg: true, category: "Thali" },
            { name: "Ker Sangri", description: "Desert beans and berries curry", price: 180, isVeg: true, category: "Side" },
            { name: "Gatte ki Sabzi", description: "Gram flour dumplings in curry", price: 160, isVeg: true, category: "Main Course" }
        ]
    },
    {
        name: "Handi Restaurant",
        description: "Famous for Laal Maas",
        image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&q=80",
        address: "Maya Bazaar, Jaipur, Rajasthan",
        rating: 4.6,
        cuisine: "Rajasthani",
        country: "India",
        state: "Rajasthan",
        city: "Jaipur",
        latitude: 26.9156,
        longitude: 75.8188,
        menu: [
            { name: "Laal Maas", description: "Spicy red mutton curry", price: 480, isVeg: false, category: "Main Course" },
            { name: "Safed Maas", description: "White mutton curry", price: 450, isVeg: false, category: "Main Course" },
            { name: "Jungli Maas", description: "Rustic mutton preparation", price: 520, isVeg: false, category: "Main Course" }
        ]
    },
    {
        name: "Rawat Mishtan Bhandar",
        description: "Famous for Pyaaz Kachori",
        image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80",
        address: "Sindhi Camp, Jaipur, Rajasthan",
        rating: 4.5,
        cuisine: "Rajasthani Snacks",
        country: "India",
        state: "Rajasthan",
        city: "Jaipur",
        latitude: 26.9033,
        longitude: 75.7873,
        menu: [
            { name: "Pyaaz Kachori", description: "Onion-filled fried pastry", price: 40, isVeg: true, category: "Snacks" },
            { name: "Mawa Kachori", description: "Sweet milk solid filled kachori", price: 50, isVeg: true, category: "Snacks" },
            { name: "Samosa", description: "Crispy potato-filled pastry", price: 30, isVeg: true, category: "Snacks" }
        ]
    },
    {
        name: "1135 AD",
        description: "Royal dining experience",
        image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80",
        address: "Amber Fort, Jaipur, Rajasthan",
        rating: 4.7,
        cuisine: "Rajasthani Fine Dining",
        country: "India",
        state: "Rajasthan",
        city: "Jaipur",
        latitude: 26.9855,
        longitude: 75.8513,
        menu: [
            { name: "Royal Rajasthani Thali", description: "Premium heritage thali", price: 1500, isVeg: true, category: "Thali" },
            { name: "Jungli Maas", description: "Wild game-style mutton", price: 850, isVeg: false, category: "Main Course" },
            { name: "Mohan Maas", description: "Royal mutton curry", price: 900, isVeg: false, category: "Main Course" }
        ]
    },

    // PUNJAB - Amritsar
    {
        name: "Kesar Da Dhaba",
        description: "Legendary dhaba since 1916",
        image: "https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=800&q=80",
        address: "Passian Chowk, Amritsar, Punjab",
        rating: 4.5,
        cuisine: "Punjabi",
        country: "India",
        state: "Punjab",
        city: "Amritsar",
        latitude: 31.6290,
        longitude: 74.8748,
        menu: [
            { name: "Dal Makhani", description: "Creamy black lentils", price: 180, isVeg: true, category: "Main Course" },
            { name: "Paneer Tikka", description: "Grilled cottage cheese", price: 220, isVeg: true, category: "Starter" },
            { name: "Laccha Paratha", description: "Layered flatbread", price: 50, isVeg: true, category: "Bread" }
        ]
    },
    {
        name: "Bharawan Da Dhaba",
        description: "Famous Amritsari kulcha specialist",
        image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80",
        address: "Town Hall, Amritsar, Punjab",
        rating: 4.6,
        cuisine: "Punjabi",
        country: "India",
        state: "Punjab",
        city: "Amritsar",
        latitude: 31.6340,
        longitude: 74.8723,
        menu: [
            { name: "Amritsari Kulcha", description: "Stuffed bread with chickpea curry", price: 120, isVeg: true, category: "Main Course" },
            { name: "Chole Bhature", description: "Chickpea curry with fried bread", price: 140, isVeg: true, category: "Main Course" },
            { name: "Lassi", description: "Creamy yogurt drink", price: 80, isVeg: true, category: "Beverage" }
        ]
    },
    {
        name: "Beera Chicken House",
        description: "Famous for Tandoori Chicken",
        image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=800&q=80",
        address: "Lawrence Road, Amritsar, Punjab",
        rating: 4.4,
        cuisine: "Punjabi",
        country: "India",
        state: "Punjab",
        city: "Amritsar",
        latitude: 31.6340,
        longitude: 74.8559,
        menu: [
            { name: "Tandoori Chicken", description: "Clay oven roasted chicken", price: 380, isVeg: false, category: "Main Course" },
            { name: "Butter Chicken", description: "Creamy tomato chicken curry", price: 350, isVeg: false, category: "Main Course" },
            { name: "Chicken Tikka", description: "Grilled chicken chunks", price: 320, isVeg: false, category: "Starter" }
        ]
    },
    {
        name: "Makhan Fish & Chicken Corner",
        description: "Popular fish specialist",
        image: "https://images.unsplash.com/photo-1579208570378-8c970854bc23?w=800&q=80",
        address: "Majitha Road, Amritsar, Punjab",
        rating: 4.3,
        cuisine: "Punjabi",
        country: "India",
        state: "Punjab",
        city: "Amritsar",
        latitude: 31.6508,
        longitude: 74.8728,
        menu: [
            { name: "Amritsari Fish Fry", description: "Crispy fried fish", price: 320, isVeg: false, category: "Starter" },
            { name: "Fish Tikka", description: "Tandoori fish", price: 350, isVeg: false, category: "Starter" },
            { name: "Chicken Tikka", description: "Grilled chicken", price: 280, isVeg: false, category: "Starter" }
        ]
    },
    {
        name: "Kulcha Land",
        description: "Famous kulcha joint",
        image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80",
        address: "Crystal Chowk, Amritsar, Punjab",
        rating: 4.5,
        cuisine: "Punjabi",
        country: "India",
        state: "Punjab",
        city: "Amritsar",
        latitude: 31.6244,
        longitude: 74.8807,
        menu: [
            { name: "Paneer Kulcha", description: "Stuffed bread with cottage cheese", price: 100, isVeg: true, category: "Main Course" },
            { name: "Aloo Kulcha", description: "Potato-stuffed bread", price: 80, isVeg: true, category: "Main Course" },
            { name: "Mix Kulcha", description: "Mixed vegetable kulcha", price: 90, isVeg: true, category: "Main Course" }
        ]
    },

    // GUJARAT - Ahmedabad
    {
        name: "Agashiye",
        description: "Traditional Gujarati thali on rooftop",
        image: "https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=800&q=80",
        address: "The House of MG, Ahmedabad, Gujarat",
        rating: 4.7,
        cuisine: "Gujarati",
        country: "India",
        state: "Gujarat",
        city: "Ahmedabad",
        latitude: 23.0225,
        longitude: 72.5714,
        menu: [
            { name: "Gujarati Thali", description: "Unlimited traditional thali", price: 750, isVeg: true, category: "Thali" },
            { name: "Dhokla", description: "Steamed gram flour cake", price: 80, isVeg: true, category: "Snacks" },
            { name: "Khandvi", description: "Rolled gram flour snack", price: 90, isVeg: true, category: "Snacks" }
        ]
    }
];
