"use client"

import { css } from "jimu-core"
import { JimuMapViewComponent } from "jimu-arcgis"
import { Button, Select, Option, Card, CardBody, CardHeader, Loading, Icon, Alert } from "jimu-ui"
import { useState, useEffect, useCallback } from "react"

const Widget = (props) => {
  const [populationData, setPopulationData] = useState([])
  const [filteredData, setFilteredData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Selection state
  const [selectedSpecies, setSelectedSpecies] = useState("")
  const [selectedRun, setSelectedRun] = useState("")
  const [selectedMPG, setSelectedMPG] = useState("")
  const [selectedPopulation, setSelectedPopulation] = useState("")

  // UI state
  const [showMap, setShowMap] = useState(false)
  const [mapTransitioning, setMapTransitioning] = useState(false)

  // Map view state
  const [jimuMapView, setJimuMapView] = useState(null)

  // Load population data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        // Simulate API call - replace with actual data source
        const response = await fetch("/api/population-data")
        if (!response.ok) {
          throw new Error("Failed to load population data")
        }
        const data = await response.json()
        setPopulationData(data)
        setFilteredData(data)
      } catch (err) {
        console.error("Error loading data:", err)
        setError("Failed to load population data")
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // Get unique values for dropdowns
  const getUniqueSpecies = useCallback(() => {
    return [...new Set(populationData.map((item) => item.species))].sort()
  }, [populationData])

  const getUniqueRuns = useCallback(() => {
    if (!selectedSpecies) return []
    return [
      ...new Set(populationData.filter((item) => item.species === selectedSpecies).map((item) => item.run)),
    ].sort()
  }, [populationData, selectedSpecies])

  const getUniqueMPGs = useCallback(() => {
    if (!selectedSpecies || !selectedRun) return []
    return [
      ...new Set(
        populationData
          .filter((item) => item.species === selectedSpecies && item.run === selectedRun)
          .map((item) => item.mpg),
      ),
    ].sort()
  }, [populationData, selectedSpecies, selectedRun])

  const getUniquePopulations = useCallback(() => {
    if (!selectedSpecies || !selectedRun || !selectedMPG) return []
    return populationData
      .filter((item) => item.species === selectedSpecies && item.run === selectedRun && item.mpg === selectedMPG)
      .sort((a, b) => a.populationName.localeCompare(b.populationName))
  }, [populationData, selectedSpecies, selectedRun, selectedMPG])

  // Handle selection changes
  const handleSpeciesChange = (value) => {
    setSelectedSpecies(value)
    setSelectedRun("")
    setSelectedMPG("")
    setSelectedPopulation("")
    setShowMap(false)
  }

  const handleRunChange = (value) => {
    setSelectedRun(value)
    setSelectedMPG("")
    setSelectedPopulation("")
    setShowMap(false)
  }

  const handleMPGChange = (value) => {
    setSelectedMPG(value)
    setSelectedPopulation("")
    setShowMap(false)
  }

  const handlePopulationChange = async (value) => {
    setSelectedPopulation(value)

    if (value && jimuMapView) {
      setMapTransitioning(true)

      try {
        // Find the selected population data
        const populationInfo = populationData.find(
          (item) =>
            item.species === selectedSpecies &&
            item.run === selectedRun &&
            item.mpg === selectedMPG &&
            item.populationName === value,
        )

        if (populationInfo && populationInfo.popID) {
          // Filter map to PopID
          const mapView = jimuMapView.view
          const layer = mapView.map.layers.find(
            (layer) => layer.title === "Population Layer" || layer.id === "populations",
          )

          if (layer) {
            // Apply filter
            layer.definitionExpression = `PopID = '${populationInfo.popID}'`

            // Zoom to the population
            const query = layer.createQuery()
            query.where = `PopID = '${populationInfo.popID}'`
            query.returnGeometry = true

            const result = await layer.queryFeatures(query)
            if (result.features.length > 0) {
              const extent = result.features[0].geometry.extent
              await mapView.goTo(extent.expand(1.5), {
                duration: 1500,
                easing: "ease-in-out",
              })
            }
          }
        }

        // Show map with smooth transition
        setTimeout(() => {
          setShowMap(true)
          setMapTransitioning(false)
        }, 500)
      } catch (err) {
        console.error("Error filtering map:", err)
        setMapTransitioning(false)
      }
    }
  }

  const handleMapViewCreated = (jmv) => {
    setJimuMapView(jmv)
  }

  const resetSelections = () => {
    setSelectedSpecies("")
    setSelectedRun("")
    setSelectedMPG("")
    setSelectedPopulation("")
    setShowMap(false)

    // Clear map filters
    if (jimuMapView) {
      const mapView = jimuMapView.view
      const layer = mapView.map.layers.find((layer) => layer.title === "Population Layer" || layer.id === "populations")
      if (layer) {
        layer.definitionExpression = null
      }
    }
  }

  // Styling
  const containerStyle = css`
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    background: ${props.theme.colors.palette.light[100]};
    position: relative;
    overflow: hidden;
  `

  const selectionPaneStyle = css`
    padding: ${props.theme.sizes[4]};
    background: ${props.theme.colors.white};
    border-radius: ${props.theme.borderRadiuses.lg};
    box-shadow: ${props.theme.boxShadows.lg};
    margin: ${props.theme.sizes[4]};
    transition: all 0.3s ease-in-out;
    ${
      showMap
        ? `
      position: absolute;
      top: ${props.theme.sizes[4]};
      left: ${props.theme.sizes[4]};
      width: 350px;
      z-index: 1000;
    `
        : `
      flex: 1;
      max-width: 600px;
      margin: auto;
      align-self: center;
    `
    }
  `

  const mapContainerStyle = css`
    flex: 1;
    transition: all 0.5s ease-in-out;
    transform: ${showMap ? "translateY(0)" : "translateY(100%)"};
    opacity: ${showMap ? 1 : 0};
  `

  const dropdownStyle = css`
    margin-bottom: ${props.theme.sizes[3]};
    
    .jimu-input {
      border-radius: ${props.theme.borderRadiuses.md};
      border: 2px solid ${props.theme.colors.palette.light[400]};
      transition: border-color 0.2s ease;
      
      &:focus {
        border-color: ${props.theme.colors.primary};
        box-shadow: 0 0 0 3px ${props.theme.colors.primary}25;
      }
    }
  `

  const headerStyle = css`
    text-align: center;
    margin-bottom: ${props.theme.sizes[6]};
    
    h2 {
      color: ${props.theme.colors.palette.dark[800]};
      font-weight: ${props.theme.typography.weights.bold};
      margin-bottom: ${props.theme.sizes[2]};
    }
    
    p {
      color: ${props.theme.colors.palette.dark[600]};
      font-size: ${props.theme.typography.sizes.sm};
    }
  `

  const buttonGroupStyle = css`
    display: flex;
    gap: ${props.theme.sizes[2]};
    margin-top: ${props.theme.sizes[4]};
    
    button {
      flex: 1;
    }
  `

  if (loading) {
    return (
      <div css={containerStyle}>
        <div
          css={css`
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100%;
        `}
        >
          <Loading type="secondary" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div css={containerStyle}>
        <div css={css`padding: ${props.theme.sizes[4]};`}>
          <Alert type="error" form="basic" size="medium">
            {error}
          </Alert>
        </div>
      </div>
    )
  }

  return (
    <div css={containerStyle}>
      {/* Selection Pane */}
      <Card css={selectionPaneStyle}>
        <CardHeader>
          <div css={headerStyle}>
            <h2>
              <Icon icon="esri-icon-map-pin" size="l" color={props.theme.colors.primary} />
              Recovery Tracker
            </h2>
            <p>Select a population to view on the map</p>
          </div>
        </CardHeader>

        <CardBody>
          {/* Species Dropdown */}
          <div css={dropdownStyle}>
            <label>Species</label>
            <Select
              value={selectedSpecies}
              onChange={handleSpeciesChange}
              placeholder="Select a species..."
              size="default"
            >
              {getUniqueSpecies().map((species) => (
                <Option key={species} value={species}>
                  {species}
                </Option>
              ))}
            </Select>
          </div>

          {/* Run Dropdown */}
          <div css={dropdownStyle}>
            <label>Run</label>
            <Select
              value={selectedRun}
              onChange={handleRunChange}
              placeholder="Select a run..."
              disabled={!selectedSpecies}
              size="default"
            >
              {getUniqueRuns().map((run) => (
                <Option key={run} value={run}>
                  {run}
                </Option>
              ))}
            </Select>
          </div>

          {/* MPG Dropdown */}
          <div css={dropdownStyle}>
            <label>Major Population Group (MPG)</label>
            <Select
              value={selectedMPG}
              onChange={handleMPGChange}
              placeholder="Select an MPG..."
              disabled={!selectedRun}
              size="default"
            >
              {getUniqueMPGs().map((mpg) => (
                <Option key={mpg} value={mpg}>
                  {mpg}
                </Option>
              ))}
            </Select>
          </div>

          {/* Population Dropdown */}
          <div css={dropdownStyle}>
            <label>Population</label>
            <Select
              value={selectedPopulation}
              onChange={handlePopulationChange}
              placeholder="Select a population..."
              disabled={!selectedMPG || mapTransitioning}
              size="default"
            >
              {getUniquePopulations().map((pop) => (
                <Option key={pop.populationName} value={pop.populationName}>
                  {pop.populationName}
                </Option>
              ))}
            </Select>
          </div>

          {/* Action Buttons */}
          <div css={buttonGroupStyle}>
            <Button type="secondary" onClick={resetSelections} disabled={!selectedSpecies}>
              <Icon icon="esri-icon-refresh" size="s" />
              Reset
            </Button>

            {showMap && (
              <Button type="primary" onClick={() => setShowMap(false)}>
                <Icon icon="esri-icon-collapse" size="s" />
                Hide Map
              </Button>
            )}
          </div>

          {mapTransitioning && (
            <div
              css={css`
              text-align: center;
              margin-top: ${props.theme.sizes[4]};
              color: ${props.theme.colors.palette.dark[600]};
            `}
            >
              <Loading type="secondary" />
              <p>Loading map view...</p>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Map Container */}
      <div css={mapContainerStyle}>
        <JimuMapViewComponent useMapWidgetId={props.useMapWidgetIds?.[0]} onActiveViewChange={handleMapViewCreated} />
      </div>
    </div>
  )
}

export default Widget
