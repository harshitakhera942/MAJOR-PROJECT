const Listing = require("../models/listing");
const Review = require("../models/review");
const ExpressError = require("../utils/ExpressError.js");
module.exports.createReview= async (req, res) => {
    let { id } = req.params;
    let listingData = await Listing.findById(id);
    if (!listingData) {
        throw new ExpressError(
            404,
            "Listing not found"
        );
    }
    let newReview = new Review(req.body.review);
    newReview.author= req.user._id;
    listingData.reviews.push(newReview);
    await newReview.save();
    await listingData.save();
    console.log("new review saved");
    res.redirect(`/listings/${listingData._id}`);

}

module.exports.destroyReview =async (req, res) => {
    let { id, reviewId } = req.params;
    await Listing.findByIdAndUpdate(
        id,
        {
            $pull: {
                reviews: reviewId
            }
        }
    );
    await Review.findByIdAndDelete(reviewId);
    res.redirect(`/listings/${id}`);

};