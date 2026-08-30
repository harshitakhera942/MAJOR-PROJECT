require("dotenv").config();

const mongoose = require("mongoose");
const Listing = require("./models/listing.js");

const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const geocodingClient = mbxGeocoding({
    accessToken: process.env.MAP_TOKEN
});

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function updateCoordinates() {

    console.log("Connecting to database...");

    await mongoose.connect(MONGO_URL);

    console.log("Connected to DB");

    const listings = await Listing.find({});

    console.log(`Found ${listings.length} listings`);

    for (let listing of listings) {

        // Skip listings which already have coordinates
        if (
            listing.geometry &&
            listing.geometry.coordinates &&
            listing.geometry.coordinates.length === 2
        ) {
            console.log(
                `Skipping "${listing.title}" - coordinates already exist`
            );

            continue;
        }

        console.log(
            `Geocoding: ${listing.location}, ${listing.country}`
        );

        try {

            let response = await geocodingClient
                .forwardGeocode({
                    query: `${listing.location}, ${listing.country}`,
                    limit: 1
                })
                .send();

            if (
                response.body.features &&
                response.body.features.length > 0
            ) {

                listing.geometry =
                    response.body.features[0].geometry;

                await listing.save();

                console.log(
                    `Updated: ${listing.title}`
                );

                console.log(
                    "Coordinates:",
                    listing.geometry.coordinates
                );

            } else {

                console.log(
                    `Location not found: ${listing.location}`
                );

            }

        } catch (err) {

            console.log(
                `Error updating ${listing.title}:`,
                err.message
            );
        }
    }

    console.log("Finished updating coordinates!");

    await mongoose.connection.close();

    console.log("Database connection closed.");
}

updateCoordinates();