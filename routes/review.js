const express = require("express");
const router = express.Router({mergeParams : true});
const wrapAsync = require("../utils/wrapAsync.js");
const expresserror = require("../utils/expresserror.js");
const {reviewSchema} = require("../schema.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const{validateReview, isLoggedIn, isReviewAuthor} = require("../middleware.js")

const reviewController = require("../controllers/reviews.js")


//post REVIEWS
router.post("/",
    validateReview,isLoggedIn,
     wrapAsync(reviewController.createReview));


// delete reviews
router.delete("/:reviewId", 
    isLoggedIn,isReviewAuthor, 
    wrapAsync(reviewController.destroyReview));



module.exports = router;