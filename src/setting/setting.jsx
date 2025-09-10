"use client"

/** @jsx jsx */
import { React } from "jimu-core"
import { MapWidgetSelector } from "jimu-ui/advanced/setting-components"

/**
 * @typedef {Object} WidgetConfig
 * @property {string} recoveryTrackerUrl
 * @property {string} populationDataSourceId
 * @property {string} watershedDataSourceId
 * @property {string} habitatDataSourceId
 * @property {string} monitoringSitesDataSourceId
 */

/**
 * @typedef {Object} State
 * @property {string} recoveryTrackerUrl
 * @property {string} populationDataSourceId
 * @property {string} watershedDataSourceId
 * @property {string} habitatDataSourceId
 * @property {string} monitoringSitesDataSourceId
 */

export default class Setting extends React.PureComponent {
  constructor(props) {
    super(props)
    this.state = {
      recoveryTrackerUrl: this.props.config?.recoveryTrackerUrl || "https://your-recovery-tracker.com/explorer",
      populationDataSourceId: this.props.config?.populationDataSourceId || "population_polygons_DS",
      watershedDataSourceId: this.props.config?.watershedDataSourceId || "watershed_boundaries_DS",
      habitatDataSourceId: this.props.config?.habitatDataSourceId || "fish_habitat_DS",
      monitoringSitesDataSourceId: this.props.config?.monitoringSitesDataSourceId || "monitoring_sites_DS",
    }
  }

  onMapWidgetSelected = (useMapWidgetIds) => {
    this.props.onSettingChange({
      id: this.props.id,
      useMapWidgetIds: useMapWidgetIds,
    })
  }

  onUrlChange = (event) => {
    const url = event.target.value
    this.setState({ recoveryTrackerUrl: url })

    this.props.onSettingChange({
      id: this.props.id,
      config: this.props.config.set("recoveryTrackerUrl", url),
    })
  }

  onDataSourceIdChange = (field) => (event) => {
    const value = event.target.value
    this.setState({ [field]: value })

    this.props.onSettingChange({
      id: this.props.id,
      config: this.props.config.set(field, value),
    })
  }

  render() {
    const {
      recoveryTrackerUrl,
      populationDataSourceId,
      watershedDataSourceId,
      habitatDataSourceId,
      monitoringSitesDataSourceId,
    } = this.state

    return (
      <div css={{ padding: "16px" }}>
        <h3>Recovery Tracker Map Settings</h3>

        <div css={{ marginBottom: "24px" }}>
          <label css={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>Select Map Widget:</label>
          <MapWidgetSelector onSelect={this.onMapWidgetSelected} useMapWidgetIds={this.props.useMapWidgetIds} />
          <small css={{ color: "#666", fontSize: "12px", display: "block", marginTop: "4px" }}>
            Choose the Map widget that contains your salmon and steelhead population layers
          </small>
        </div>

        <div css={{ marginBottom: "16px" }}>
          <label>Recovery Tracker URL:</label>
          <input
            type="text"
            value={recoveryTrackerUrl}
            onChange={this.onUrlChange}
            css={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </div>

        <h4 css={{ marginTop: "24px", marginBottom: "12px" }}>Data Source Configuration</h4>

        <div css={{ marginBottom: "16px" }}>
          <label>Population Polygons Data Source ID:</label>
          <input
            type="text"
            value={populationDataSourceId}
            onChange={this.onDataSourceIdChange("populationDataSourceId")}
            css={{ width: "100%", padding: "8px", marginTop: "4px" }}
            placeholder="e.g., population_polygons_DS"
          />
          <small css={{ color: "#666", fontSize: "12px" }}>
            Data source ID for the salmon/steelhead population polygons layer
          </small>
        </div>

        <div css={{ marginBottom: "16px" }}>
          <label>Watershed Boundaries Data Source ID:</label>
          <input
            type="text"
            value={watershedDataSourceId}
            onChange={this.onDataSourceIdChange("watershedDataSourceId")}
            css={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </div>

        <div css={{ marginBottom: "16px" }}>
          <label>Fish Habitat Data Source ID:</label>
          <input
            type="text"
            value={habitatDataSourceId}
            onChange={this.onDataSourceIdChange("habitatDataSourceId")}
            css={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </div>

        <div css={{ marginBottom: "16px" }}>
          <label>Monitoring Sites Data Source ID:</label>
          <input
            type="text"
            value={monitoringSitesDataSourceId}
            onChange={this.onDataSourceIdChange("monitoringSitesDataSourceId")}
            css={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </div>

        <div css={{ marginTop: "16px", padding: "12px", backgroundColor: "#f0f8ff", borderRadius: "4px" }}>
          <strong>Setup Instructions:</strong>
          <ol css={{ margin: "8px 0", paddingLeft: "20px" }}>
            <li>First, add a Map widget to your Experience Builder canvas</li>
            <li>Configure your web map with population polygon layers in that Map widget</li>
            <li>Select that Map widget in the dropdown above</li>
            <li>Enter the data source IDs that match your web map layer names</li>
          </ol>
        </div>
      </div>
    )
  }
}
