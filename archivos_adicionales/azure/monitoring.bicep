// =============================================================================
// Cineplanet Lima - Infraestructura como Código (Azure Bicep)
// Piloto de Monitoreo y Observabilidad Cloud (Azure Monitor + App Insights)
// =============================================================================

@description('Región de Azure evaluada para el piloto (p. ej., eastus o brazilsouth)')
param location string = 'eastus'

@description('Prefijo de nomenclatura para recursos del piloto')
param prefix string

@description('Correo electrónico verificado para recibir alertas del Action Group')
param alertEmail string

@description('URL opcional de webhook (Logic App / Slack / Teams / Telegram)')
param webhookUri string = ''

@description('Endpoint HTTPS seguro de lectura para la sonda sintética externa')
param healthProbeUrl string

@description('Días de retención interactiva en Log Analytics Workspace')
@minValue(30)
@maxValue(730)
param retentionInDays int = 30

@description('Tope diario de ingestión en GB para control de costos FinOps')
param dailyQuotaGb int = 2

// 1. Log Analytics Workspace (almacenamiento central de logs, trazas y eventos)
resource logWorkspace 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: '${prefix}-law'
  location: location
  properties: {
    sku: {
      name: 'PerGB2018'
    }
    retentionInDays: retentionInDays
    workspaceCapping: {
      dailyQuotaGb: dailyQuotaGb
    }
    publicNetworkAccessForIngestion: 'Enabled'
    publicNetworkAccessForQuery: 'Enabled'
  }
  tags: {
    proyecto: 'cineplanet-monitoreo-lima'
    entorno: 'piloto'
  }
}

// 2. Application Insights basado en Workspace (APM + trazas distribuidas OTel)
resource appInsights 'Microsoft.Insights/components@2020-02-02' = {
  name: '${prefix}-appi'
  location: location
  kind: 'web'
  properties: {
    Application_Type: 'web'
    WorkspaceResourceId: logWorkspace.id
    RetentionInDays: retentionInDays
    IngestionMode: 'LogAnalytics'
    DisableLocalAuth: false // En producción activar true para exigir Entra ID + Managed Identity
  }
  tags: {
    proyecto: 'cineplanet-monitoreo-lima'
    entorno: 'piloto'
  }
}

// 3. Data Collection Rule (DCR) para infraestructura (CPU, Memoria, Disco I/O y Red vía AMA)
resource infraDcr 'Microsoft.Insights/dataCollectionRules@2022-06-01' = {
  name: '${prefix}-dcr-infra'
  location: location
  kind: 'Linux'
  properties: {
    description: 'Recolección estandarizada de métricas de infraestructura base (CPU, RAM, Disco, Red) mediante Azure Monitor Agent'
    dataSources: {
      performanceCounters: [
        {
          name: 'infraBaseCounters'
          streams: ['Microsoft-Perf']
          samplingFrequencyInSeconds: 60
          counterSpecifiers: [
            'Processor(*)\\% Processor Time'
            'Memory(*)\\% Used Memory'
            'Logical Disk(*)\\Disk Transfers/sec'
            'Logical Disk(*)\\% Free Space'
            'Network(*)\\Total Bytes Transmitted'
            'Network(*)\\Total Bytes Received'
          ]
        }
      ]
    }
    destinations: {
      logAnalytics: [
        {
          workspaceResourceId: logWorkspace.id
          name: 'destinoLogAnalytics'
        }
      ]
    }
    dataFlows: [
      {
        streams: ['Microsoft-Perf']
        destinations: ['destinoLogAnalytics']
      }
    ]
  }
}

// 4. Action Group (notificación automática por correo y webhook opcional a Slack/Teams/Telegram)
resource actionGroup 'Microsoft.Insights/actionGroups@2023-01-01' = {
  name: '${prefix}-ag-guardia'
  location: 'global'
  properties: {
    groupShortName: 'CPLimaObs'
    enabled: true
    emailReceivers: [
      {
        name: 'GuardiaOperacionesEmail'
        emailAddress: alertEmail
        useCommonAlertSchema: true
      }
    ]
    webhookReceivers: empty(webhookUri)
      ? []
      : [
          {
            name: 'AdaptadorChatOpsWebhook'
            serviceUri: webhookUri
            useCommonAlertSchema: true
          }
        ]
  }
}

// 5. Regla de Alerta de Búsqueda de Logs (KQL): errores HTTP 500 (> 0 en 5 min, evaluada cada 1 min)
resource alertHttp500 'Microsoft.Insights/scheduledQueryRules@2023-03-15-preview' = {
  name: '${prefix}-alert-5xx-lab'
  location: location
  properties: {
    displayName: 'P1 - Errores HTTP 5xx en API de compra Cineplanet Lima'
    description: 'Detecta respuestas HTTP 5xx en la ventana de 5 minutos y notifica al Action Group.'
    severity: 1
    enabled: true
    evaluationFrequency: 'PT1M'
    windowSize: 'PT5M'
    scopes: [
      logWorkspace.id
    ]
    autoMitigate: true
    criteria: {
      allOf: [
        {
          query: 'AppRequests | where toint(ResultCode) >= 500'
          timeAggregation: 'Count'
          operator: 'GreaterThan'
          threshold: 0
          failingPeriods: {
            numberOfEvaluationPeriods: 1
            minFailingPeriodsToAlert: 1
          }
        }
      ]
    }
    actions: {
      actionGroups: [
        actionGroup.id
      ]
    }
  }
}

// 5b. Regla de Alerta KQL de Saturación / Alta Latencia (>= 10 solicitudes >= 1500 ms en 5 min, cada 1 min)
resource alertSaturationLatency 'Microsoft.Insights/scheduledQueryRules@2023-03-15-preview' = {
  name: '${prefix}-alert-saturacion-p2'
  location: location
  properties: {
    displayName: 'P2 - Saturación y Alta Latencia en API de compra Cineplanet Lima'
    description: 'Detecta saturación o degradación sostenida de latencia (>= 10 solicitudes con duración >= 1500 ms en 5 minutos) y notifica por correo.'
    severity: 2
    enabled: true
    evaluationFrequency: 'PT1M'
    windowSize: 'PT5M'
    skipQueryValidation: true
    scopes: [
      logWorkspace.id
    ]
    autoMitigate: true
    criteria: {
      allOf: [
        {
          query: 'AppRequests | where AppRoleName == "cineplanet-api-compra" | where DurationMs >= 1500'
          timeAggregation: 'Count'
          operator: 'GreaterThanOrEqual'
          threshold: 10
          failingPeriods: {
            numberOfEvaluationPeriods: 1
            minFailingPeriodsToAlert: 1
          }
        }
      ]
    }
    actions: {
      actionGroups: [
        actionGroup.id
      ]
    }
  }
}

// 6. Regla de Alerta Proactiva con Umbral Dinámico (Dynamic Thresholds - anomalía de latencia)
resource alertLatencyAnomaly 'Microsoft.Insights/metricAlerts@2018-03-01' = {
  name: '${prefix}-alert-latencia-dinamica'
  location: 'global'
  properties: {
    description: 'Detecta comportamiento anómalo en el tiempo de respuesta del servidor respecto al patrón histórico.'
    severity: 2
    enabled: true
    scopes: [
      appInsights.id
    ]
    evaluationFrequency: 'PT5M'
    windowSize: 'PT15M'
    criteria: {
      'odata.type': 'Microsoft.Azure.Monitor.MultipleResourceMultipleMetricCriteria'
      allOf: [
        {
          criterionType: 'DynamicThresholdCriterion'
          name: 'LatenciaAnomala'
          metricName: 'requests/duration'
          metricNamespace: 'microsoft.insights/components'
          operator: 'GreaterThan'
          timeAggregation: 'Average'
          alertSensitivity: 'Medium'
          failingPeriods: {
            numberOfEvaluationPeriods: 3
            minFailingPeriodsToAlert: 2
          }
        }
      ]
    }
    autoMitigate: true
    actions: [
      {
        actionGroupId: actionGroup.id
      }
    ]
  }
}

// 7. Standard Availability Test (sonda sintética externa HTTPS de lectura sobre /health)
resource availabilityTest 'Microsoft.Insights/webtests@2022-06-15' = {
  name: '${prefix}-sonda-health'
  location: location
  kind: 'standard'
  tags: {
    'hidden-link:${appInsights.id}': 'Resource'
  }
  properties: {
    SyntheticMonitorId: '${prefix}-sonda-health'
    Name: 'Sonda Externa Lectura API Cineplanet Lima'
    Enabled: false // Habilitar únicamente cuando exista endpoint HTTPS público de pruebas
    Frequency: 300
    Timeout: 30
    Kind: 'standard'
    RetryEnabled: true
    Locations: [
      { Id: 'latam-br-gru-edge' }
      { Id: 'us-va-ash-azr' }
      { Id: 'us-fl-mia-edge' }
    ]
    Request: {
      RequestUrl: healthProbeUrl
      HttpVerb: 'GET'
      ParseDependentRequests: false
    }
    ValidationRules: {
      ExpectedHttpStatusCode: 200
      SSLCheck: true
      SSLCertRemainingLifetimeCheck: 7
    }
  }
}

output workspaceId string = logWorkspace.id
output appInsightsName string = appInsights.name
output actionGroupId string = actionGroup.id
output infraDcrId string = infraDcr.id
