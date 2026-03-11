const Review = require("../models/review");
const Listing = require("../models/listing");

//post Review
module.exports.createReview = async(req,res) => {
 let listings = await Listing.findById(req.params.id);
 let newReview = new Review(req.body.review);

 newReview.author = req.user._id;

 listings.reviews.push(newReview);

await newReview.save();
await listings.save();

res.redirect(`/listings/${listings._id}`);
};

//delete Review
module.exports.destroyReview = async(req,res) => {
let{id,reviewId} = req.params;
Listing.findByIdAndUpdate(id, {$pull :{reviews : reviewId}});
await Review.findByIdAndDelete(reviewId);

res.redirect(`/listings/${id}`);

};