"use client"
import { SettingSection, SettingRow, MapWidgetSelector, DataSourceSelector } from "jimu-ui/advanced/setting-components"
import { TextInput, Switch, Select, Option, Label } from "jimu-ui"

const Setting = (props) => {
  const onPropertyChange = (name, value) => {
    props.onSettingChange({
      id: props.id,
      config: props.config.set(name, value),
    })
  }

  const onMapWidgetSelected = (useMapWidgetIds) => {
    props.onSettingChange({
      id: props.id,
      useMapWidgetIds: useMapWidgetIds,
    })
  }

  const onDataSourceChange = (useDataSources) => {
    props.onSettingChange({
      id: props.id,
      useDataSources: useDataSources,
    })
  }

  return (
    <div className="widget-setting-recovery-tracker">
      <SettingSection title="Map Configuration">
        <SettingRow>
          <Label>Select Map Widget</Label>
          <MapWidgetSelector onSelect={onMapWidgetSelected} useMapWidgetIds={props.useMapWidgetIds} />
        </SettingRow>
      </SettingSection>

      <SettingSection title="Data Sources">
        <SettingRow>
          <Label>Population Feature Layer</Label>
          <DataSourceSelector
            types={["FEATURE_LAYER"]}
            onSelect={onDataSourceChange}
            useDataSources={props.useDataSources}
            mustUseDataSource
            widgetId={props.id}
          />
        </SettingRow>

        {props.useDataSources && props.useDataSources.length > 0 && (
          <>
            <SettingRow>
              <Label>Species Field</Label>
              <TextInput
                value={props.config.speciesField || "Species"}
                onChange={(e) => onPropertyChange("speciesField", e.target.value)}
                placeholder="Species"
              />
            </SettingRow>

            <SettingRow>
              <Label>Run Field</Label>
              <TextInput
                value={props.config.runField || "Run"}
                onChange={(e) => onPropertyChange("runField", e.target.value)}
                placeholder="Run"
              />
            </SettingRow>

            <SettingRow>
              <Label>MPG Field</Label>
              <TextInput
                value={props.config.mpgField || "MPG"}
                onChange={(e) => onPropertyChange("mpgField", e.target.value)}
                placeholder="MPG"
              />
            </SettingRow>

            <SettingRow>
              <Label>Population Name Field</Label>
              <TextInput
                value={props.config.populationNameField || "PopulationName"}
                onChange={(e) => onPropertyChange("populationNameField", e.target.value)}
                placeholder="PopulationName"
              />
            </SettingRow>

            <SettingRow>
              <Label>Population ID Field</Label>
              <TextInput
                value={props.config.popIdField || "PopID"}
                onChange={(e) => onPropertyChange("popIdField", e.target.value)}
                placeholder="PopID"
              />
            </SettingRow>
          </>
        )}
      </SettingSection>

      <SettingSection title="Recovery Tracker Settings">
        <SettingRow>
          <Label>Recovery Tracker URL</Label>
          <TextInput
            value={props.config.recoveryTrackerUrl || ""}
            onChange={(e) => onPropertyChange("recoveryTrackerUrl", e.target.value)}
            placeholder="https://your-recovery-tracker.com/explorer"
          />
        </SettingRow>

        <SettingRow>
          <Label>Show Population Details</Label>
          <Switch
            checked={props.config.showPopulationDetails || false}
            onChange={(checked) => onPropertyChange("showPopulationDetails", checked)}
          />
        </SettingRow>

        <SettingRow>
          <Label>Enable Smooth Transitions</Label>
          <Switch
            checked={props.config.enableSmoothTransitions !== false}
            onChange={(checked) => onPropertyChange("enableSmoothTransitions", checked)}
          />
        </SettingRow>
      </SettingSection>

      <SettingSection title="Filter Options">
        <SettingRow>
          <Label>Default Species</Label>
          <Select
            value={props.config.defaultSpecies || ""}
            onChange={(value) => onPropertyChange("defaultSpecies", value)}
          >
            <Option value="">None</Option>
            <Option value="Chinook Salmon">Chinook Salmon</Option>
            <Option value="Coho Salmon">Coho Salmon</Option>
            <Option value="Steelhead">Steelhead</Option>
          </Select>
        </SettingRow>

        <SettingRow>
          <Label>Show Map Initially</Label>
          <Switch
            checked={props.config.showMapInitially || false}
            onChange={(checked) => onPropertyChange("showMapInitially", checked)}
          />
        </SettingRow>

        <SettingRow>
          <Label>Enable Client-Side Queries</Label>
          <Switch
            checked={props.config.enableClientSideQueries !== false}
            onChange={(checked) => onPropertyChange("enableClientSideQueries", checked)}
          />
        </SettingRow>

        <SettingRow>
          <Label>Cache Query Results</Label>
          <Switch
            checked={props.config.cacheQueryResults !== false}
            onChange={(checked) => onPropertyChange("cacheQueryResults", checked)}
          />
        </SettingRow>
      </SettingSection>
    </div>
  )
}

export default Setting
