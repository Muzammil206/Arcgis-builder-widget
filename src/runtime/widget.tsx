import React from "react"
import { AllWidgetProps, DataSourceManager } from "jimu-core"
import { JimuMapViewComponent, type JimuMapView } from "jimu-arcgis"
import { PopulationFilters } from "./components/population-filters"
import type { PopulationData, WidgetConfig } from "../types"

import type { FeatureLayerDataSource } from "jimu-core"
import { SqlQueryParams } from "jimu-core"

const FishIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M6.5 12C6.5 15.59 8.91 18.5 12 18.5C15.09 18.5 17.5 15.59 17.5 12C17.5 8.41 15.09 5.5 12 5.5C8.91 5.5 6.5 8.41 6.5 12Z"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
    />
    <path
      d="M12 5.5C8.5 5.5 5.5 8.5 5.5 12C5.5 15.5 8.5 18.5 12 18.5"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
    />
    <circle cx="14.5" cy="9.5" r="1.5" fill="currentColor" />
    <path d="M18.5 12L22 10V14L18.5 12Z" fill="currentColor" />
    <path d="M5.5 12L2 10V14L5.5 12Z" fill="currentColor" />
  </svg>
)

interface State {
  selectedSpecies: string
  selectedRun: string
  selectedPopulation: PopulationData | null
  filteredPopulations: PopulationData[]
  jimuMapView: JimuMapView | null
  isLoading: boolean
  populationDataSource: FeatureLayerDataSource | null
}

export default class RecoveryTrackerWidget extends React.PureComponent<AllWidgetProps<WidgetConfig>, State> {
  constructor(props: AllWidgetProps<WidgetConfig>) {
    super(props)
    this.state = {
      selectedSpecies: "",
      selectedRun: "",
      selectedPopulation: null,
      filteredPopulations: [],
      jimuMapView: null,
      isLoading: false,
      populationDataSource: null,
    }
  }

  onActiveViewChange = (jimuMapView: JimuMapView) => {
    this.setState({ jimuMapView })
    this.initializeDataSources()
  }

  initializeDataSources = () => {
    const dsManager = DataSourceManager.getInstance()

    // Replace 'population_polygons_DS' with your actual data source ID from the web map
    const populationDataSourceId = this.props.config.populationDataSourceId || "dataSource_1-19918989ca5-layer-2"
    const populationDataSource = dsManager.getDataSource(populationDataSourceId) as FeatureLayerDataSource

    if (populationDataSource) {
      this.setState({ populationDataSource })

      this.setupPopupActions(populationDataSource)
    } else {
      console.error(
        `Data source with ID '${populationDataSourceId}' not found. Make sure the web map is properly configured.`,
      )
    }
  }

  setupPopupActions = (dataSource: FeatureLayerDataSource) => {
    const mapView = this.state.jimuMapView?.view
    if (!mapView) return

    mapView.popup.on("trigger-action", (event) => {
      if (event.action.id === "view-recovery-tracker") {
        const popId = mapView.popup.selectedFeature.attributes.PopID
        if (popId) {
          const url = `${this.props.config.recoveryTrackerUrl}?popid=${popId}`
          window.open(url, "_blank")
        }
      }
    })
  }

  handleFilterChange = async (species: string, run: string, populations: PopulationData[]) => {
    this.setState({
      selectedSpecies: species,
      selectedRun: run,
      filteredPopulations: populations,
      isLoading: true,
    })

    if (this.state.populationDataSource) {
      await this.filterDataSource(species, run)
    }

    this.setState({ isLoading: false })
  }

  handlePopulationSelect = (population: PopulationData) => {
    this.setState({ selectedPopulation: population })

    if (this.state.populationDataSource && population) {
      this.zoomToPopulation(population.popId)
    }
  }

  handleSubmit = () => {
    const { selectedPopulation } = this.state
    const { config } = this.props

    if (selectedPopulation) {
      const url = `${config.recoveryTrackerUrl}?species=${encodeURIComponent(selectedPopulation.species)}&run=${encodeURIComponent(selectedPopulation.run)}&popid=${selectedPopulation.popId}`
      window.open(url, "_blank")
    }
  }

  private filterDataSource = async (species: string, run: string) => {
    const { populationDataSource } = this.state
    if (!populationDataSource) return

    // Build where clause for filtering
    let whereClause = "PopID IS NOT NULL"
    if (species) {
      whereClause += ` AND Species = '${species}'`
    }
    if (run) {
      whereClause += ` AND Run = '${run}'`
    }

    const queryParams = new SqlQueryParams({
      where: whereClause,
    })

    try {
      await populationDataSource.updateQueryParams(queryParams, this.props.id)
    } catch (error) {
      console.error("Error filtering data source:", error)
    }
  }

 private zoomToPopulation = async (popId: string) => {
    const mapView = this.state.jimuMapView?.view
    const { populationDataSource } = this.state

    if (!mapView || !populationDataSource) return

    try {
      await populationDataSource.ready()

      // Get the layer from the data source
      const layer = await populationDataSource.getLayerObject()

      if (!layer) {
        console.error("Layer not available from data source")
        return
      }

      if (typeof layer.queryFeatures !== "function") {
        console.error("Layer doesn't support queryFeatures method")
        return
      }

      const query = layer.createQuery()
      query.where = `PopID = '${popId}'`
      query.returnGeometry = true
      query.outFields = ["*"]

      console.log("[v0] Querying for PopID:", popId)
      const featureSet = await layer.queryFeatures(query)
      console.log("[v0] Query result:", featureSet)

      if (featureSet.features.length > 0) {
        const feature = featureSet.features[0]
        await mapView.goTo(feature.geometry, {
          duration: 1000,
        })

        // Show popup for selected feature
        mapView.popup.open({
          features: [feature],
          location: feature.geometry.centroid || feature.geometry,
        })

        console.log("[v0] Successfully zoomed to population:", popId)
      } else {
        console.warn(`No features found for PopID: ${popId}`)
      }
    } catch (error) {
      console.error("Error zooming to population:", error)
      this.highlightPopulationOnMap(popId)
    }
  }

  render() {
    const { selectedSpecies, selectedRun, selectedPopulation, filteredPopulations, isLoading } = this.state
    const { config } = this.props

    return (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column" }}>
        {/* <div
          style={{
            backgroundColor: "var(--color-primary)",
            color: "var(--color-primary-foreground)",
            padding: "16px 24px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            borderBottom: "2px solid var(--color-border)",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          }}
        >
          <FishIcon />
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: "20px",
                fontWeight: "700",
                letterSpacing: "0.5px",
                lineHeight: "1.2",
              }}
            >
              OREGON DEPARTMENT OF FISH & WILDLIFE
            </h1>
            <p
              style={{
                margin: 0,
                fontSize: "14px",
                opacity: 0.9,
                fontWeight: "500",
              }}
            >
              Salmon and Steelhead Recovery Tracker
            </p>
          </div>
        </div> */}

        <div style={{ display: "flex", flex: 1 }}>
          <div
            style={{
              width: "380px",
              padding: "24px",
             
              borderRight: "1px solid var(--color-border)",
              boxShadow: "2px 0 8px rgba(0,0,0,0.05)",
            }}
          >
            <PopulationFilters
              selectedSpecies={selectedSpecies}
              selectedRun={selectedRun}
              selectedPopulation={selectedPopulation}
              filteredPopulations={filteredPopulations}
              onFilterChange={this.handleFilterChange}
              onPopulationSelect={this.handlePopulationSelect}
              onSubmit={this.handleSubmit}
              config={config}
              isLoading={isLoading}
            />
          </div>

          {/* Map Component */}
          <div style={{ flex: 1, backgroundColor: "var(--color-background)" }}>
            <JimuMapViewComponent
              useMapWidgetId={this.props.useMapWidgetIds?.[0]}
              onActiveViewChange={this.onActiveViewChange}
            />
          </div>
        </div>
      </div>
    )
  }
}
