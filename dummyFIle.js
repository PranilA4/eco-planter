// Wrap everything in an async function
async function getSoilData() {
  try {
    // 1️⃣ Get the most probable soil type at the queried location
    const response = await fetch(
      "https://api.openepi.io/soil/type?" +
        new URLSearchParams({
          lon: "9.58",
          lat: "60.1",
        })
    );

    const json = await response.json();

    // Extract and log the most probable soil type
    const mostProbableSoilType = json.properties.most_probable_soil_type;
    console.log(`Most probable soil type: ${mostProbableSoilType}`);

    // 2️⃣ Get the top 3 most probable soil types
    const response_top_k = await fetch(
      "https://api.openepi.io/soil/type?" +
        new URLSearchParams({
          lon: "9.58",
          lat: "60.1",
          top_k: "3",
        })
    );

    const json_top_k = await response_top_k.json();

    // Extract the soil type and probability for the 2nd most probable
    const soilType2 = json_top_k.properties.probabilities[1].soil_type;
    const probability2 = json_top_k.properties.probabilities[1].probability;

    console.log(`Soil type: ${soilType2}, Probability: ${probability2}`);
  } catch (error) {
    console.error("Error fetching soil data:", error);
  }
}

// Run the function
getSoilData();
