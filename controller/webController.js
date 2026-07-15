import Order from "../models/OrderSchema.js";

export const homePage = async (req, res) => {
    try {
        // Top 3 most ordered items nikalo
        const topItems = await Order.aggregate([
            { $unwind: "$items" },
            { $group: { 
                _id: "$items.itemName", 
                totalOrders: { $sum: 1 },
                image: { $first: "$items.image" },
                price: { $first: "$items.price" }
            }},
            { $sort: { totalOrders: -1 } },
            { $limit: 3 }
        ]);

        res.render("home", { topItems });
    } catch (error) {
        console.log("Error fetching top items:", error.message);
        res.render("home", { topItems: [] });
    }
};
export const aboutPage=(req,res)=>{
    res.render("about");

};
export const contactPage=(req,res)=>{
    res.render("contact");

};
export const galleryPage=(req,res)=>{
    res.render("gallery");

};
export const registerationPage=(req,res)=>{
    res.render("registeration");

};

