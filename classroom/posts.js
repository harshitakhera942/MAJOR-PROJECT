const express = require("express");
const router = express.Router();

// / / index
router.get("/", (req,res)=>{
    res.send("GET for posts");
});

// show route
router.get("/:id", (req,res)=>{
    res.send("GET for show posts id");
});

// post
router.post("/", (req,res)=>{
    res.send("POST for posts id");
});

// delete
router.delete("/:id", (req,res)=>{
    res.send("DELETE for posts id");
});

module.exports = router;