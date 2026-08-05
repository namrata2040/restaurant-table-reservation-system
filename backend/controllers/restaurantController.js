const Restaurant = require("../models/Restaurant");

const defaultRestaurants = [
    {
        _id: "restaurant1",
        name: "Italian Villa",
        cuisine: "Italian Cuisine",
        location: "California",
        rating: 4.8,
        image: "/italianVilla.jpg"
    },
    {
        _id: "restaurant2",
        name: "Golden Dragon",
        cuisine: "Chinese Cuisine",
        location: "Chicago",
        rating: 4.7,
        image: "/chineseRest.jpg"
    },
    {
        _id: "restaurant3",
        name: "The Green Leaf",
        cuisine: "Healthy Cafe",
        location: "New York",
        rating: 4.9,
        image: "/greenLeaf.jpeg"
    },
    {
        _id: "restaurant4",
        name: "Royal Spice",
        cuisine: "Fine Dining",
        location: "New York",
        rating: 4.9,
        image: "/royalSpice.png"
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

module.exports = {
    getRestaurants
};
