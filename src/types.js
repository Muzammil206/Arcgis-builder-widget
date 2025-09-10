/**
 * @typedef {Object} PopulationData
 * @property {string} id - Population identifier
 * @property {string} species - Fish species name
 * @property {string} run - Run type (Winter, Summer, Spring, Fall, etc.)
 * @property {string} esuDps - ESU/DPS classification
 * @property {string} populationLevel - Population level classification
 * @property {string} mpgStratum - MPG/Stratum classification
 * @property {string} populationName - Full population name
 * @property {string} popId - Population ID
 * @property {string} compilerRecordId - Compiler record identifier
 * @property {string} userSelectExplorer - User selection for explorer
 * @property {string} userSelectDownload - User selection for download
 */

/**
 * @typedef {Object} PopulationFeatureAttributes
 * @property {string} ID - Feature ID
 * @property {string} Species - Fish species name
 * @property {string} Run - Run type
 * @property {string} ESU_DPS - ESU/DPS classification
 * @property {string} Population_Level - Population level
 * @property {string} MPG_Stratum - MPG/Stratum classification
 * @property {string} Population_Name - Population name
 * @property {string} PopID - Population ID
 * @property {string} CompilerRecordID - Compiler record ID
 * @property {string} User_Select_Explorer - User explorer selection
 * @property {string} User_Select_Download - User download selection
 * @property {number} OBJECTID - Object identifier
 */

/**
 * @typedef {Object} WidgetConfig
 * @property {string} recoveryTrackerUrl - URL for recovery tracker
 * @property {boolean} enableDataAvailabilityFilter - Enable data availability filtering
 * @property {string} defaultSpecies - Default species selection
 * @property {boolean} showPopulationDetails - Show population details
 * @property {string} populationDataSourceId - Population data source ID
 * @property {string} watershedDataSourceId - Watershed data source ID
 * @property {string} habitatDataSourceId - Habitat data source ID
 * @property {string} monitoringSitesDataSourceId - Monitoring sites data source ID
 * @property {string} webMapWidgetId - Web map widget ID
 */

/**
 * @typedef {Object} ProcessedPopulationData
 * @property {PopulationData[]} populations - Array of population data
 * @property {Record<string, string[]>} speciesRunData - Species to run type mapping
 * @property {number} totalRecords - Total number of records
 */

// Export empty object to maintain module structure
export {}
