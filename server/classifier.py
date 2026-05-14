from fastapi import FastAPI
from pydantic import BaseModel

from sentence_transformers import (
    SentenceTransformer
)

from sklearn.cluster import (
    DBSCAN
)

import requests

import re
import html


app = FastAPI()


# ==========================
# Embedding model
# ==========================
embedding_model = (
    SentenceTransformer(
        "all-MiniLM-L6-v2"
    )
)


class CommentRequest(
    BaseModel
):
    comments: list[str]



# ==========================
# Cleaning
# ==========================
def clean_comment(
    text
):

    text = html.unescape(
        text
    )


    text = re.sub(
        r"<.*?>",
        " ",
        text
    )


    text = re.sub(
        r"http\S+",
        " ",
        text
    )


    text = re.sub(
        r"\b\d+:\d+\b",
        " ",
        text
    )


    text = re.sub(
        r"[^\w\s]",
        " ",
        text
    )


    text = re.sub(
        r"\s+",
        " ",
        text
    )


    return text.strip()



# ==========================
# Local LLM call
# ==========================
def generate_insight(
    comments_text
):

    prompt = f"""
You are analyzing comments of a YouTube video.

Understand what viewers collectively mean.

Write ONE short actionable insight
for the content creator.

Examples:

Viewers are praising the editing quality.

Many viewers are requesting part 2.

Viewers are reporting audio quality issues.

Comments:

{comments_text}

Insight:
"""


    response = requests.post(

        "http://localhost:11434/api/generate",

        json={
            "model":
            "llama3.1:8b",

            "prompt":
            prompt,

            "stream":
            False
        }

    )


    return (
        response
        .json()[
            "response"
        ]
        .strip()
    )



# ==========================
# Main route
# ==========================
@app.post(
    "/classify"
)
def classify_comments(
    data:
    CommentRequest
):

    comments = [

        clean_comment(c)

        for c
        in data.comments

    ]


    comments = [

        c

        for c
        in comments

        if len(c) > 5

    ]


    if len(
        comments
    ) < 5:

        return {
            "topics": []
        }


    print(
        "Generating embeddings..."
    )


    embeddings = (
        embedding_model
        .encode(
            comments
        )
    )


    print(
        "Clustering..."
    )


    clustering = (
        DBSCAN(

            eps=0.35,

            min_samples=3,

            metric=
            "cosine"

        )
        .fit(
            embeddings
        )
    )


    labels = (
        clustering.labels_
    )


    insights = []


    for label in set(
        labels
    ):


        if label == -1:
            continue


        cluster_comments = []


        for i, l in enumerate(
            labels
        ):

            if l == label:

                cluster_comments.append(
                    comments[i]
                )


        if len(
            cluster_comments
        ) < 3:

            continue


        sample_text = (
            " ".join(

                cluster_comments[
                    :8
                ]

            )
        )


        print(
            "Generating insight..."
        )


        insight = (
            generate_insight(
                sample_text
            )
        )


        insights.append(
            {

                "topic":
                insight,

                "count":
                len(
                    cluster_comments
                )

            }
        )


    insights.sort(

        key=lambda x:
        x["count"],

        reverse=True

    )


    print(
        "Done"
    )


    return {

        "topics":
        insights

    }