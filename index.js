import express from "express";
import pageRoutes from "./routers/webRouters.js";
import formRoutes from "./routers/formRoutes.js"
import conn from "./models/db.js"
import session from 'express-session'
import cookieParser from "cookie-parser";

const app=new express();
const PORT=3000;


conn();

app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));
app.use(express.urlencoded({extended:true}));
app.set("view engine","ejs");

//cookie parser ---to read JWT token cookie
app.use(cookieParser());

//session setup 
app.use(session({
    secret:"trendora123",
    resave:false,
    saveUninitialized:false
}));

//User available on each page
app.use((req,res,next)=>{
    res.locals.user=req.session.user||null;
    next();
})



app.use("/",pageRoutes);
app.use("/",formRoutes);
//404 handler
app.use((req, res) => {
    res.status(404).render("404");
});
//listen
app.listen(PORT,()=>{
    console.log("Server is running on port = ",PORT);
})