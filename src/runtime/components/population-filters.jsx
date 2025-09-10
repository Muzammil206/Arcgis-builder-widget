"use client"

/** @jsx jsx */
import { useState, useEffect } from "react"

/**
 * @typedef {Object} PopulationData
 * @property {string} id
 * @property {string} species
 * @property {string} run
 * @property {string} esuDps
 * @property {string} populationLevel
 * @property {string} mpgStratum
 * @property {string} populationName
 * @property {string} popId
 * @property {string} compilerRecordId
 * @property {string} userSelectExplorer
 * @property {string} userSelectDownload
 */

/**
 * @typedef {Object} WidgetConfig
 * @property {string} recoveryTrackerUrl
 * @property {boolean} enableDataAvailabilityFilter
 * @property {string} defaultSpecies
 * @property {boolean} showPopulationDetails
 * @property {string} populationDataSourceId
 * @property {string} watershedDataSourceId
 * @property {string} habitatDataSourceId
 * @property {string} monitoringSitesDataSourceId
 * @property {string} webMapWidgetId
 */

/**
 * @typedef {Object} Props
 * @property {string} selectedSpecies
 * @property {string} selectedRun
 * @property {PopulationData|null} selectedPopulation
 * @property {PopulationData[]} filteredPopulations
 * @property {function} onFilterChange
 * @property {function} onPopulationSelect
 * @property {function} onSubmit
 * @property {WidgetConfig} config
 * @property {boolean} isLoading
 */

const csvUrl =
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/PopID_For_Polygons_For_Webmap%20%281%29-PAcUa9hz6iZbomUDx8nHcS1kp80e4z.csv"

export const PopulationFilters = ({
  selectedSpecies,
  selectedRun,
  selectedPopulation,
  filteredPopulations,
  onFilterChange,
  onPopulationSelect,
  onSubmit,
  config,
  isLoading,
}) => {
  const [availableRuns, setAvailableRuns] = useState([])
  const [populations, setPopulations] = useState([])
  const [speciesRunMap, setSpeciesRunMap] = useState({})
  const [dataLoading, setDataLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchPopulationData = async () => {
      try {
        const response = await fetch(csvUrl)
        const csvText = await response.text()

        const lines = csvText.split("\n")
        const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""))

        const populationData = []
        const speciesRunMapping = new Map()

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim()
          if (!line) continue

          const values = line.split(",").map((v) => v.trim().replace(/"/g, ""))

          const population = {
            id: values[0] || "",
            species: values[1] || "",
            run: values[2] || "",
            esuDps: values[3] || "",
            populationLevel: values[4] || "",
            mpgStratum: values[5] || "",
            populationName: values[6] || "",
            popId: values[7] || "",
            compilerRecordId: values[8] || "",
            userSelectExplorer: values[9] || "",
            userSelectDownload: values[10] || "",
          }

          if (population.popId && population.species) {
            populationData.push(population)

            if (!speciesRunMapping.has(population.species)) {
              speciesRunMapping.set(population.species, new Set())
            }
            if (population.run) {
              speciesRunMapping.get(population.species).add(population.run)
            }
          }
        }

        const speciesRunData = {}
        for (const [species, runs] of speciesRunMapping.entries()) {
          speciesRunData[species] = Array.from(runs).sort()
        }

        setPopulations(populationData)
        setSpeciesRunMap(speciesRunData)
        setDataLoading(false)
      } catch (err) {
        console.error("Error fetching population data:", err)
        setError("Failed to load population data")
        setDataLoading(false)
      }
    }

    fetchPopulationData()
  }, [])

  useEffect(() => {
    if (selectedSpecies) {
      setAvailableRuns(speciesRunMap[selectedSpecies] || [])
    } else {
      setAvailableRuns([])
    }
  }, [selectedSpecies, speciesRunMap])

  useEffect(() => {
    let filtered = populations

    if (selectedSpecies) {
      filtered = filtered.filter((pop) => pop.species === selectedSpecies)
    }

    if (selectedRun) {
      filtered = filtered.filter((pop) => pop.run === selectedRun)
    }

    console.log(
      "[v0] Filtering - Species:",
      selectedSpecies,
      "Run:",
      selectedRun,
      "Total:",
      populations.length,
      "Filtered:",
      filtered.length,
    )
    onFilterChange(selectedSpecies, selectedRun, filtered)
  }, [selectedSpecies, selectedRun, populations, onFilterChange])

  const handleSpeciesChange = (event) => {
    const species = event.target.value
    console.log("[v0] Species changed to:", species)

    let filtered = populations
    if (species) {
      filtered = filtered.filter((p) => p.species === species)
    }

    onFilterChange(species, "", filtered)
  }

  const handleRunChange = (event) => {
    const run = event.target.value
    console.log("[v0] Run changed to:", run)

    let filtered = populations
    if (selectedSpecies) {
      filtered = filtered.filter((p) => p.species === selectedSpecies)
    }
    if (run) {
      filtered = filtered.filter((p) => p.run === run)
    }

    onFilterChange(selectedSpecies, run, filtered)
  }

  const isSubmitEnabled = selectedPopulation !== null

  if (dataLoading) {
    return (
      <div
        css={{
          padding: "24px",
          textAlign: "center",
          color: "var(--color-muted-foreground)",
          fontSize: "14px",
        }}
      >
        <div
          css={{
            width: "32px",
            height: "32px",
            border: "3px solid var(--color-border)",
            borderTop: "3px solid var(--color-primary)",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            margin: "0 auto 12px",
          }}
        />
        Loading population data...
      </div>
    )
  }

  if (error) {
    return (
      <div
        css={{
          padding: "24px",
          color: "var(--color-destructive)",
          backgroundColor: "var(--color-destructive-foreground)",
          borderRadius: "var(--radius)",
          border: "1px solid var(--color-destructive)",
          fontSize: "14px",
        }}
      >
        <strong>Error:</strong> {error}
      </div>
    )
  }

  return (
    <div css={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div>
        <h3
          css={{
            margin: "0 0 8px 0",
            fontSize: "18px",
            fontWeight: "700",
            color: "var(--color-foreground)",
            letterSpacing: "0.5px",
          }}
        >
          Population Filters
        </h3>
        <p
          css={{
            margin: 0,
            fontSize: "14px",
            color: "var(--color-muted-foreground)",
            lineHeight: "1.4",
          }}
        >
          {selectedSpecies || selectedRun
            ? `Showing ${filteredPopulations.length} of ${populations.length} populations`
            : `Select species and run type to filter ${populations.length} populations`}
        </p>
      </div>

      <div css={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div>
          <label
            css={{
              display: "block",
              marginBottom: "8px",
              fontWeight: "600",
              fontSize: "14px",
              color: "var(--color-foreground)",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            Species
            {selectedSpecies && (
              <span
                css={{
                  backgroundColor: "var(--color-primary)",
                  color: "var(--color-primary-foreground)",
                  padding: "2px 8px",
                  borderRadius: "12px",
                  fontSize: "11px",
                  fontWeight: "600",
                }}
              >
                Active
              </span>
            )}
          </label>
          <select
            value={selectedSpecies}
            onChange={handleSpeciesChange}
            css={{
              width: "100%",
              padding: "12px 16px",
              border: selectedSpecies ? "2px solid var(--color-primary)" : "2px solid var(--color-border)",
              borderRadius: "var(--radius)",
              backgroundColor: "var(--color-input)",
              color: "var(--color-foreground)",
              fontSize: "14px",
              fontWeight: "500",
              cursor: "pointer",
              transition: "all 0.2s ease",
              "&:focus": {
                outline: "none",
                borderColor: "var(--color-primary)",
                boxShadow: "0 0 0 3px var(--color-ring)",
              },
              "&:hover": {
                borderColor: "var(--color-primary)",
              },
            }}
          >
            <option value="">All species ({Object.keys(speciesRunMap).length})</option>
            {Object.keys(speciesRunMap)
              .sort()
              .map((species) => (
                <option key={species} value={species}>
                  {species} ({speciesRunMap[species].length} runs)
                </option>
              ))}
          </select>
        </div>

        <div>
          <label
            css={{
              display: "block",
              marginBottom: "8px",
              fontWeight: "600",
              fontSize: "14px",
              color: "var(--color-foreground)",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            Run Type
            {selectedRun && (
              <span
                css={{
                  backgroundColor: "var(--color-primary)",
                  color: "var(--color-primary-foreground)",
                  padding: "2px 8px",
                  borderRadius: "12px",
                  fontSize: "11px",
                  fontWeight: "600",
                }}
              >
                Active
              </span>
            )}
          </label>
          <select
            value={selectedRun}
            onChange={handleRunChange}
            disabled={!selectedSpecies || availableRuns.length === 0}
            css={{
              width: "100%",
              padding: "12px 16px",
              border: selectedRun ? "2px solid var(--color-primary)" : "2px solid var(--color-border)",
              borderRadius: "var(--radius)",
              backgroundColor: !selectedSpecies ? "var(--color-muted)" : "var(--color-input)",
              color: !selectedSpecies ? "var(--color-muted-foreground)" : "var(--color-foreground)",
              fontSize: "14px",
              fontWeight: "500",
              cursor: !selectedSpecies ? "not-allowed" : "pointer",
              transition: "all 0.2s ease",
              "&:focus": {
                outline: "none",
                borderColor: !selectedSpecies ? "var(--color-border)" : "var(--color-primary)",
                boxShadow: !selectedSpecies ? "none" : "0 0 0 3px var(--color-ring)",
              },
              "&:hover": {
                borderColor: !selectedSpecies ? "var(--color-border)" : "var(--color-primary)",
              },
            }}
          >
            <option value="">All run types ({availableRuns.length})</option>
            {availableRuns.map((run) => (
              <option key={run} value={run}>
                {run}
              </option>
            ))}
          </select>
        </div>

        {(selectedSpecies || selectedRun) && (
          <button
            onClick={() => onFilterChange("", "", populations)}
            css={{
              padding: "8px 16px",
              backgroundColor: "var(--color-secondary)",
              color: "var(--color-secondary-foreground)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius)",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: "500",
              transition: "all 0.2s ease",
              "&:hover": {
                backgroundColor: "var(--color-muted)",
              },
            }}
          >
            Clear all filters
          </button>
        )}
      </div>

      <div
        css={{
          border: "2px solid var(--color-border)",
          borderRadius: "var(--radius)",
          backgroundColor: "var(--color-card)",
          overflow: "hidden",
        }}
      >
        <div
          css={{
            padding: "16px 20px",
            backgroundColor: filteredPopulations.length > 0 ? "var(--color-primary)" : "var(--color-muted)",
            color: filteredPopulations.length > 0 ? "var(--color-primary-foreground)" : "var(--color-muted-foreground)",
            borderBottom: "1px solid var(--color-border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h4
            css={{
              margin: 0,
              fontSize: "16px",
              fontWeight: "600",
            }}
          >
            {filteredPopulations.length > 0 ? "Filtered Populations" : "No Results"}
          </h4>
          <span
            css={{
              backgroundColor: filteredPopulations.length > 0 ? "rgba(255,255,255,0.2)" : "var(--color-border)",
              color: filteredPopulations.length > 0 ? "inherit" : "var(--color-muted-foreground)",
              padding: "4px 12px",
              borderRadius: "12px",
              fontSize: "12px",
              fontWeight: "600",
            }}
          >
            {filteredPopulations.length}
          </span>
        </div>

        <div css={{ maxHeight: "320px", overflowY: "auto" }}>
          {filteredPopulations.length === 0 ? (
            <div
              css={{
                padding: "32px 20px",
                textAlign: "center",
                color: "var(--color-muted-foreground)",
                fontSize: "14px",
              }}
            >
              {selectedSpecies || selectedRun
                ? "No populations match the selected filters. Try adjusting your selection."
                : "Select species or run type to filter populations"}
            </div>
          ) : (
            filteredPopulations.map((population) => (
              <div
                key={population.popId}
                css={{
                  padding: "16px 20px",
                  borderBottom: "1px solid var(--color-border)",
                  cursor: "pointer",
                  backgroundColor:
                    selectedPopulation?.popId === population.popId ? "var(--color-accent)" : "transparent",
                  borderLeft:
                    selectedPopulation?.popId === population.popId
                      ? "4px solid var(--color-primary)"
                      : "4px solid transparent",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    backgroundColor:
                      selectedPopulation?.popId === population.popId ? "var(--color-accent)" : "var(--color-muted)",
                    transform: "translateX(2px)",
                  },
                  "&:last-child": {
                    borderBottom: "none",
                  },
                }}
                onClick={() => {
                  console.log("[v0] Population selected:", population.popId, population.populationName)
                  onPopulationSelect(population)
                }}
              >
                <div
                  css={{
                    fontWeight: "600",
                    marginBottom: "8px",
                    color: "var(--color-foreground)",
                    fontSize: "14px",
                    lineHeight: "1.3",
                  }}
                >
                  {population.populationName}
                </div>
                <div
                  css={{
                    fontSize: "12px",
                    color: "var(--color-muted-foreground)",
                    marginBottom: "4px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <span
                    css={{
                      backgroundColor: "var(--color-secondary)",
                      color: "var(--color-secondary-foreground)",
                      padding: "2px 8px",
                      borderRadius: "4px",
                      fontSize: "11px",
                      fontWeight: "600",
                    }}
                  >
                    PopID: {population.popId}
                  </span>
                  <span>
                    {population.species} - {population.run}
                  </span>
                </div>
                <div css={{ fontSize: "12px", color: "var(--color-muted-foreground)", marginBottom: "2px" }}>
                  ESU/DPS: {population.esuDps}
                </div>
                <div css={{ fontSize: "12px", color: "var(--color-muted-foreground)" }}>
                  MPG/Stratum: {population.mpgStratum}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <button
        onClick={onSubmit}
        disabled={!isSubmitEnabled || isLoading}
        css={{
          padding: "16px 24px",
          backgroundColor: isSubmitEnabled && !isLoading ? "var(--color-primary)" : "var(--color-muted)",
          color: isSubmitEnabled && !isLoading ? "var(--color-primary-foreground)" : "var(--color-muted-foreground)",
          border: "none",
          borderRadius: "var(--radius)",
          cursor: isSubmitEnabled && !isLoading ? "pointer" : "not-allowed",
          fontWeight: "600",
          fontSize: "14px",
          letterSpacing: "0.5px",
          transition: "all 0.2s ease",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          "&:hover": {
            backgroundColor: isSubmitEnabled && !isLoading ? "var(--color-primary)" : "var(--color-muted)",
            transform: isSubmitEnabled && !isLoading ? "translateY(-1px)" : "none",
            boxShadow: isSubmitEnabled && !isLoading ? "0 4px 12px rgba(0,0,0,0.15)" : "none",
          },
          "&:active": {
            transform: isSubmitEnabled && !isLoading ? "translateY(0)" : "none",
          },
        }}
      >
        {isLoading ? (
          <>
            <div
              css={{
                width: "16px",
                height: "16px",
                border: "2px solid transparent",
                borderTop: "2px solid currentColor",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
              }}
            />
            Loading...
          </>
        ) : isSubmitEnabled ? (
          `Submit ${selectedPopulation?.popId} to Recovery Tracker`
        ) : (
          "Select a population to continue"
        )}
      </button>
    </div>
  )
}
