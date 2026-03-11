if(process.env.NODE_ENV != "production"){
  require("dotenv").config();
}


const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate =  require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const expresserror = require("./utils/expresserror.js");
const {listingSchema, reviewSchema} = require("./schema.js");
const Review = require("./models/review.js");
// const cookieParser = require("cookie-parser");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const user = require("./models/user.js");


const listingsRouter = require("./routes/listing.js");
const reviewsRouter= require("./routes/review.js");
const userRouter = require("./routes/user.js");

//const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

const dbUrl = process.env.ATLASDB_URL;



main ()                                    // for calling main function 
  .then( () =>{
    console.log("connected to DB");
  } )
  .catch(( err) => {
    console.log(err);
  })

async function main() {                        // for database 
 await mongoose.connect(dbUrl);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(methodOverride("_method"))
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")));


const store = MongoStore.MongoStore.create({
  mongoUrl : dbUrl,
  crypto : {
    secret : process.env.SECRET,
  },
  touchAfter : 24*3600,
});

store.on("error", (err) => {
  console.log("Error in mongo session store", err);
});

const sessionOptions = {
  store,
  secret : process.env.SECRET,
  resave : false,
  saveUninitialized : true,
  cookie : {
    expires : Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge : 7 * 24 * 60 * 60 * 1000,
    httpOnly : true,
  }
};


// app.get("/" , (req, res) =>{
//     res.send("Hi ! I am Groot.");
// });



app.use(session(sessionOptions));                           
app.use(flash());                             //flash


app.use(passport.initialize());                 //passport implementation
app.use(passport.session());
passport.use(new LocalStrategy(user.authenticate()));

passport.serializeUser(user.serializeUser());
passport.deserializeUser(user.deserializeUser());


app.use((req,res,next) => {                                 //flash continue
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});


// app.get("/demouser",async(req, res) => {
//  let fakeUser = new user({
//    email : "student@gmail.com",
//    username : "delta-student" ,
//  });
 
//  let registeredUser = await user.register(fakeUser, "helloworld");
//  res.send(registeredUser);
 
// });


//listing
app.use("/listings", listingsRouter);
// reviews
app.use("/listings/:id/reviews", reviewsRouter);
//user
app.use("/", userRouter);


app.use((req, res, next) => {
  next(new expresserror(404, "Page Not Found"));
});

app.use((err, req, res, next) => {
  let {statusCode=500 , message="Something went WRONG ! "} = err;
  res.status(statusCode).render("error.ejs", {message});
  // res.status(statusCode).send(message);

});

app.listen(8080, () => {
    console.log("server is listening to port 8080");
});
