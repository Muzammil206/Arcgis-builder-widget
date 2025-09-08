// Script to fetch and process the real population CSV data
const csvUrl =
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/PopID_For_Polygons_For_Webmap%20%281%29-PAcUa9hz6iZbomUDx8nHcS1kp80e4z.csv"

async function processPopulationData() {
  try {
    console.log("[v0] Fetching population data from CSV...")
    const response = await fetch(csvUrl)
    const csvText = await response.text()

    // Parse CSV data
    const lines = csvText.split("\n")
    const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""))

    const populations = []
    const speciesRunMap = new Map()

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim()
      if (!line) continue

      const values = line.split(",").map((v) => v.trim().replace(/"/g, ""))

      const population = {
        id: values[0],
        species: values[1],
        run: values[2],
        esuDps: values[3],
        populationLevel: values[4],
        mpgStratum: values[5],
        populationName: values[6],
        popId: values[7],
        compilerRecordId: values[8],
        userSelectExplorer: values[9],
        userSelectDownload: values[10],
      }

      if (population.popId && population.species) {
        populations.push(population)

        // Build species-run mapping
        if (!speciesRunMap.has(population.species)) {
          speciesRunMap.set(population.species, new Set())
        }
        if (population.run) {
          speciesRunMap.get(population.species).add(population.run)
        }
      }
    }

    console.log("[v0] Processed populations:", populations.length)
    console.log("[v0] Species found:", Array.from(speciesRunMap.keys()))

    // Convert to format needed by widget
    const speciesRunData = {}
    for (const [species, runs] of speciesRunMap.entries()) {
      speciesRunData[species] = Array.from(runs).sort()
    }

    console.log("[v0] Species-Run mapping:", speciesRunData)

    return {
      populations,
      speciesRunData,
      totalRecords: populations.length,
    }
  } catch (error) {
    console.error("[v0] Error processing population data:", error)
    throw error
  }
}

// Execute the processing
processPopulationData()
  .then((result) => {
    console.log("[v0] Population data processing complete:", result.totalRecords, "records")
  })
  .catch((error) => {
    console.error("[v0] Failed to process population data:", error)
  })
