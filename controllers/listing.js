const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({accessToken:mapToken});

const ExpressError = require("../utils/ExpressError.js");


// ======================================
// INDEX
// ======================================

module.exports.index = async (req, res) => {

    const allListings = await Listing.find({});

    console.log("================================");
    console.log(
        "LISTINGS FOUND:",
        allListings.length
    );
    console.log(
        "LISTINGS:",
        allListings
    );
    console.log("================================");

    res.render("listings/index.ejs", {
        allListing: allListings
    });

};


// ======================================
// NEW FORM
// ======================================

module.exports.renderNewForm = (req, res) => {

    res.render("listings/new.ejs");

};


// ======================================
// SHOW LISTING
// ======================================
module.exports.showListing = async (req, res) => {
    let { id } = req.params;

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    res.render("listings/show.ejs", {
        listing,
        mapToken: process.env.MAP_TOKEN
    });
};


// ======================================
// CREATE LISTING
// ======================================
module.exports.createListing = async (req, res, next) => {

    let response = await geocodingClient
        .forwardGeocode({
            query: req.body.listing.location,
            limit: 1
        })
        .send();

    let url = req.file.path;
    let filename = req.file.filename;

    const newListing = new Listing(req.body.listing);

    newListing.owner = req.user._id;

    newListing.image = {
        url: url,
        filename: filename
    };

    newListing.geometry = response.body.features[0].geometry;

    await newListing.save();

    req.flash("success", "New Listing Created!");

    res.redirect("/listings");
};

        
        


// ======================================
// EDIT FORM
// ======================================

module.exports.renderEditForm = async (req, res) => {

    let { id } = req.params;

    const listing =
        await Listing.findById(id);

    if (!listing) {

        throw new ExpressError(
            404,
            "Listing not found"
        );

    }

    let originalImageUrl =
        listing.image.url;

    originalImageUrl =
        originalImageUrl.replace(
            "/upload",
            "/upload/w_250"
        );

    res.render(
        "listings/edit.ejs",
        {
            listing,
            originalImageUrl
        }
    );

};


// ======================================
// UPDATE LISTING
// ======================================

module.exports.updateListing = async (req, res) => {

    let { id } = req.params;

    const listing =
        await Listing.findByIdAndUpdate(
            id,
            {
                ...req.body.listing
            },
            {
                new: true
            }
        );

    if (req.file) {

        listing.image = {

            url: req.file.path,

            filename:
                req.file.filename

        };

        await listing.save();

    }

    req.flash(
        "success",
        "Listing updated!"
    );

    res.redirect(
        `/listings/${id}`
    );

};


// ======================================
// DELETE LISTING
// ======================================

module.exports.destroyListing = async (req, res) => {

    let { id } = req.params;

    await Listing.findByIdAndDelete(id);

    req.flash(
        "success",
        "Listing deleted!"
    );

    res.redirect("/listings");

};