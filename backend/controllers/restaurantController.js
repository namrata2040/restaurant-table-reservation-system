const Restaurant = require("../models/Restaurant");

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
    }
];

const getRestaurants = async (req, res) => {
    try {
        try {
            const count = await Restaurant.countDocuments();
            if (count === 0) {
                await Restaurant.insertMany(defaultRestaurants);
            }
            const restaurants = await Restaurant.find();
            if (restaurants && restaurants.length > 0) {
                return res.status(200).json(restaurants);
            }
        } catch (dbErr) {
            // Fallback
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
            description: description || "Fine dining experience.",
            capacity: Number(capacity) || 50,
            tablesCount: Number(tablesCount) || 12,
            phone: phone || "+1 (555) 000-0000",
            openingHours: openingHours || "11:00 AM - 11:00 PM"
        };

        try {
            const newRest = new Restaurant(newRestObj);
            await newRest.save();
            return res.status(201).json({ message: "Restaurant added successfully", restaurant: newRest });
        } catch (dbErr) {
            // Fallback
        }

        const memRest = {
            _id: "restaurant_" + Date.now(),
            ...newRestObj
        };
        defaultRestaurants.push(memRest);

        return res.status(201).json({ message: "Restaurant added successfully", restaurant: memRest });
    } catch (error) {
        console.error("Error adding restaurant:", error);
        res.status(500).send("Error adding restaurant");
    }
};

const updateRestaurant = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        try {
            const updated = await Restaurant.findByIdAndUpdate(id, updateData, { new: true });
            if (updated) {
                return res.status(200).json({ message: "Restaurant updated", restaurant: updated });
            }
        } catch (dbErr) {
            // Fallback
        }

        const index = defaultRestaurants.findIndex(r => r._id === id);
        if (index !== -1) {
            defaultRestaurants[index] = { ...defaultRestaurants[index], ...updateData };
            return res.status(200).json({ message: "Restaurant updated", restaurant: defaultRestaurants[index] });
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

        try {
            const deleted = await Restaurant.findByIdAndDelete(id);
            if (deleted) {
                return res.status(200).json({ message: "Restaurant deleted" });
            }
        } catch (dbErr) {
            // Fallback
        }

        const initLength = defaultRestaurants.length;
        defaultRestaurants = defaultRestaurants.filter(r => r._id !== id);
        if (defaultRestaurants.length < initLength) {
            return res.status(200).json({ message: "Restaurant deleted" });
        }

        return res.status(404).send("Restaurant not found");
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
