const Restaurant = require("../models/Restaurant");
const { getIsMongoConnected } = require("../config/db");

let defaultRestaurants = [
    {
        _id: "restaurant1",
        name: "Italian Villa",
        cuisine: "Italian Cuisine",
        location: "California",
        rating: 4.8,
        image: "/italianVilla.jpg",
        description: "Authentic wood-fired pizzas, handmade pasta, and exquisite Italian wine selection.",
        capacity: 60,
        tablesCount: 15,
        phone: "+1 (555) 019-2834",
        openingHours: "12:00 PM - 10:30 PM"
    },
    {
        _id: "restaurant2",
        name: "Golden Dragon",
        cuisine: "Chinese Cuisine",
        location: "Chicago",
        rating: 4.7,
        image: "/chineseRest.jpg",
        description: "Traditional dim sum, Szechuan specialties, and contemporary Asian fusion.",
        capacity: 80,
        tablesCount: 20,
        phone: "+1 (555) 382-9102",
        openingHours: "11:30 AM - 11:00 PM"
    },
    {
        _id: "restaurant3",
        name: "The Green Leaf",
        cuisine: "Healthy Cafe",
        location: "New York",
        rating: 4.9,
        image: "/greenLeaf.jpeg",
        description: "Organic farm-to-table salads, vegan bowls, cold-pressed juices, and healthy desserts.",
        capacity: 40,
        tablesCount: 10,
        phone: "+1 (555) 748-2910",
        openingHours: "08:00 AM - 09:00 PM"
    },
    {
        _id: "restaurant4",
        name: "Royal Spice",
        cuisine: "Fine Dining",
        location: "New York",
        rating: 4.9,
        image: "/royalSpice.png",
        description: "Luxurious Indian fine dining featuring aromatic curries, tandoori grills, and signature cocktails.",
        capacity: 100,
        tablesCount: 25,
        phone: "+1 (555) 920-1823",
        openingHours: "01:00 PM - 11:30 PM"
    },
    {
        _id: "restaurant5",
        name: "Tokyo Sushi Bar",
        cuisine: "Japanese Cuisine",
        location: "San Francisco",
        rating: 4.8,
        image: "/sushiBar.jpg",
        description: "Fresh sashimi grade seafood, omakase sushi experiences, and traditional sake pairing.",
        capacity: 50,
        tablesCount: 12,
        phone: "+1 (555) 438-1920",
        openingHours: "12:30 PM - 10:00 PM"
    },
    {
        _id: "restaurant6",
        name: "El Mariachi Mexican Grill",
        cuisine: "Mexican Cuisine",
        location: "Texas",
        rating: 4.6,
        image: "/mexicanGrill.jpg",
        description: "Vibrant street tacos, sizzling fajitas, homemade guacamole, and handcrafted margaritas.",
        capacity: 75,
        tablesCount: 18,
        phone: "+1 (555) 831-0492",
        openingHours: "11:00 AM - 11:00 PM"
    }
];

const getRestaurants = async (req, res) => {
    try {
        if (getIsMongoConnected()) {
            try {
                const count = await Restaurant.countDocuments();
                if (count < defaultRestaurants.length) {
                    await Restaurant.deleteMany({});
                    await Restaurant.insertMany(defaultRestaurants);
                }
                const restaurants = await Restaurant.find();
                if (restaurants && restaurants.length > 0) {
                    return res.status(200).json(restaurants);
                }
            } catch (dbErr) {
                console.error("DB query error in getRestaurants:", dbErr.message);
            }
        }
        return res.status(200).json(defaultRestaurants);
    } catch (error) {
        console.error("Error fetching restaurants:", error);
        res.status(500).send("Error fetching restaurants");
    }
};

const addRestaurant = async (req, res) => {
    try {
        const { name, cuisine, location, rating, image, description, capacity, tablesCount, phone, openingHours } = req.body;
        
        if (!name || !cuisine || !location) {
            return res.status(400).send("Name, cuisine, and location are required");
        }

        const newRestObj = {
            name,
            cuisine,
            location,
            rating: Number(rating) || 4.5,
            image: image || "/royalSpice.png",
            description: description || "",
            capacity: Number(capacity) || 50,
            tablesCount: Number(tablesCount) || 12,
            phone: phone || "",
            openingHours: openingHours || "11:00 AM - 11:00 PM"
        };

        if (getIsMongoConnected()) {
            try {
                const created = await Restaurant.create(newRestObj);
                return res.status(201).json({ message: "Restaurant added", restaurant: created });
            } catch (dbErr) {
                console.error("DB error in addRestaurant:", dbErr.message);
            }
        }

        const memRest = { ...newRestObj, _id: "restaurant_" + Date.now() };
        defaultRestaurants.push(memRest);
        return res.status(201).json({ message: "Restaurant added", restaurant: memRest });

    } catch (error) {
        console.error("Error adding restaurant:", error);
        res.status(500).send("Error adding restaurant");
    }
};

const updateRestaurant = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        if (getIsMongoConnected()) {
            try {
                const updated = await Restaurant.findByIdAndUpdate(id, updateData, { new: true });
                if (updated) {
                    return res.status(200).json({ message: "Restaurant updated", restaurant: updated });
                }
            } catch (dbErr) {
                console.error("DB error in updateRestaurant:", dbErr.message);
            }
        }

        const idx = defaultRestaurants.findIndex(r => r._id === id);
        if (idx !== -1) {
            defaultRestaurants[idx] = { ...defaultRestaurants[idx], ...updateData };
            return res.status(200).json({ message: "Restaurant updated", restaurant: defaultRestaurants[idx] });
        }

        return res.status(404).send("Restaurant not found");
    } catch (error) {
        console.error("Error updating restaurant:", error);
        res.status(500).send("Error updating restaurant");
    }
};

const deleteRestaurant = async (req, res) => {
    try {
        const { id } = req.params;

        if (getIsMongoConnected()) {
            try {
                await Restaurant.findByIdAndDelete(id);
                return res.status(200).json({ message: "Restaurant deleted" });
            } catch (dbErr) {
                console.error("DB error in deleteRestaurant:", dbErr.message);
            }
        }

        defaultRestaurants = defaultRestaurants.filter(r => r._id !== id);
        return res.status(200).json({ message: "Restaurant deleted" });
    } catch (error) {
        console.error("Error deleting restaurant:", error);
        res.status(500).send("Error deleting restaurant");
    }
};

module.exports = {
    getRestaurants,
    addRestaurant,
    updateRestaurant,
    deleteRestaurant
};
