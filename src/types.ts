export interface PopulationData {
  id: string
  species: string
  run: string
  esuDps: string
  populationLevel: string
  mpgStratum: string
  populationName: string
  popId: string
  compilerRecordId: string
  userSelectExplorer: string
  userSelectDownload: string
}

export interface PopulationFeatureAttributes {
  ID: string
  Species: string
  Run: string
  ESU_DPS: string
  Population_Level: string
  MPG_Stratum: string
  Population_Name: string
  PopID: string
  CompilerRecordID: string
  User_Select_Explorer: string
  User_Select_Download: string
  OBJECTID: number
}

export interface WidgetConfig {
  recoveryTrackerUrl: string
  enableDataAvailabilityFilter: boolean
  defaultSpecies: string
  showPopulationDetails: boolean
  populationDataSourceId: string
  watershedDataSourceId: string
  habitatDataSourceId: string
  monitoringSitesDataSourceId: string
  webMapWidgetId: string
}

export interface ProcessedPopulationData {
  populations: PopulationData[]
  speciesRunData: Record<string, string[]>
  totalRecords: number
}
