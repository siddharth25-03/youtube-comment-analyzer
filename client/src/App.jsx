import { useState } from "react";
import axios from "axios";

export default function App() {

  const [url, setUrl] =
    useState("");

  const [topics, setTopics] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");


  const analyzeComments =
    async () => {

      try {

        setLoading(true);

        setError("");

        setTopics([]);


        const res =
          await axios.post(
            "http://localhost:5001/analyze",
            {
              url
            }
          );


        setTopics(
          res.data.topics || []
        );

      } catch (err) {

        setError(
          err.response?.data?.error ||
          "Something went wrong"
        );

      } finally {

        setLoading(false);

      }

    };


  return (

    <div className="min-h-screen bg-gray-950 text-white p-8">

      <div className="max-w-4xl mx-auto">

        <h1 className="text-4xl font-bold mb-8">

          YouTube Comment Analyzer

        </h1>


        <div className="flex gap-4 mb-8">

          <input
            value={url}
            onChange={(e) =>
              setUrl(
                e.target.value
              )
            }
            placeholder="Paste YouTube video URL"
            className="flex-1 p-4 rounded bg-gray-800 outline-none"
          />


          <button
            onClick={
              analyzeComments
            }
            disabled={
              loading
            }
            className="bg-blue-500 px-6 rounded"
          >

            {
              loading
                ? "Analyzing..."
                : "Analyze"
            }

          </button>

        </div>


        {
          error &&
          (
            <p className="text-red-400 mb-6">

              {error}

            </p>
          )
        }


        {
          topics.length > 0 &&
          (
            <h2 className="text-2xl font-bold mb-6">

              Most Discussed Topics

            </h2>
          )
        }


        <div className="space-y-4">

          {
            topics.map(
              (
                item,
                index
              ) => (

                <div
                  key={index}
                  className="bg-gray-900 p-5 rounded"
                >

                  <h3 className="text-xl font-bold">

                    {
                      index + 1
                    }
                    .{" "}
                    {
                      item.topic
                    }

                  </h3>


                  <p className="text-gray-400 mt-2">

                    {
                      item.count
                    } comments

                  </p>

                </div>

              )
            )
          }

        </div>

      </div>

    </div>

  );

}