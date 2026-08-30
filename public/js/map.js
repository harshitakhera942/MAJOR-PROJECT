console.log("MAP JS LOADED");

console.log("MAP TOKEN:", mapToken);
console.log("LISTING:", listing);
console.log("GEOMETRY:", listing.geometry);
console.log("COORDINATES:", listing.geometry.coordinates);

mapboxgl.accessToken = mapToken;

document.addEventListener("DOMContentLoaded", () => {

    const coordinates = listing.geometry.coordinates;

    if (
        !coordinates ||
        coordinates.length !== 2 ||
        isNaN(coordinates[0]) ||
        isNaN(coordinates[1])
    ) {
        console.error("Invalid coordinates:", coordinates);
        return;
    }

    const map = new mapboxgl.Map({
        container: "map",
        style: "mapbox://styles/mapbox/streets-v12",
        center: coordinates,
        zoom: 10
    });

    new mapboxgl.Marker()
        .setLngLat(coordinates)
        .addTo(map);
});