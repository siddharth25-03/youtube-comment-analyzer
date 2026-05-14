const express = require("express");
const cors = require("cors");
const axios = require("axios");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());


const API_KEY =
    process.env
        .YOUTUBE_API_KEY;



// =====================
// Extract video ID
// =====================
function extractVideoId(
    url
) {

    const regex =
        /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/;

    const match =
        url.match(
            regex
        );

    if (!match) {

        throw new Error(
            "Invalid YouTube URL"
        );

    }

    return match[1];

}



// =====================
// Fetch comments
// =====================
async function fetchComments(
    videoId
) {

    const response =
        await axios.get(

            "https://www.googleapis.com/youtube/v3/commentThreads",

            {
                params: {

                    key:
                        API_KEY,

                    part:
                        "snippet",

                    videoId,

                    maxResults:
                        100

                }
            }

        );


    return (
        response
            .data
            .items
            .map(

                item =>

                    item
                        .snippet
                        .topLevelComment
                        .snippet
                        .textDisplay

            )
    );

}



// =====================
// Analyze Route
// =====================
app.post(
    "/analyze",

    async (
        req,
        res
    ) => {

        try {

            const url =
                req.body.url;


            const videoId =
                extractVideoId(
                    url
                );


            const comments =
                await fetchComments(
                    videoId
                );


            const aiResponse =
                await axios.post(

                    "http://127.0.0.1:8000/classify",

                    {
                        comments
                    },
                    {
                        timeout: 120000
                    }

                );


            res.json(
                aiResponse
                    .data
            );

        }

        catch (
        err
        ) {

            console.error(

                err
                    .response
                    ?.data ||

                err
                    .message

            );


            res
                .status(
                    500
                )
                .json(
                    {
                        error:
                            err.message
                    }
                );

        }

    }
);



// =====================
app.get(
    "/",

    (
        req,
        res
    ) => {

        res.send(
            "Backend working"
        );

    }
);



// =====================
app.listen(
    5001,

    () => {

        console.log(
            "Server running"
        );

    }
);