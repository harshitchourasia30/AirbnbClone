const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const expresserror = require("../utils/expresserror.js");
const {listingSchema} = require("../schema.js");
const Listing = require("../models/listing.js");
const {isLoggedIn, isOwner, validateListing} = require("../middleware.js");

const listingController = require("../controllers/listings.js");

const multer = require("multer");
const {storage} = require("../cloudConfig.js");
const upload = multer({ storage});


router.route("/")
  .get( wrapAsync(listingController.index))    //indexx
  .post(                                       //create
    isLoggedIn , 
    upload.single("listing[image]"),
    validateListing, 
    wrapAsync (listingController.createListing)
  );
  


// NEW ROUTE
router.get("/new",
  isLoggedIn,
  listingController.renderNewForm);


router.route("/:id")
  .get(                                               //show
     wrapAsync(listingController.showListing)) 
  .put(                                               //update
     isLoggedIn, isOwner, 
     upload.single("listing[image]"),
     validateListing,
     wrapAsync(listingController.updateListing))  
  .delete(                                            //delete
    isLoggedIn, isOwner, 
    wrapAsync(listingController.destroyListing)
);


//EDIT ROUTE
router.get("/:id/edit", 
  isLoggedIn, isOwner, 
  wrapAsync(listingController.renderEditForm));

  


module.exports = router;