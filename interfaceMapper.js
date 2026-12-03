const LEGACY_ENUM_DRAFT_HEADER = "Auto-generated enum mapping draft (fill source values on the left):";
const HEADER_GROUP_KEY = "@headers";
const SNAPSHOT_MAPPING_FORMAT = "interfaceMapper-mapping";
const SNAPSHOT_BUNDLE_FORMAT = "interfaceMapper-bundle";
const INFERRED_UPLOAD_ACCEPT = ".yaml,.yml,.json,.avsc,.avro,.sql,.ddl,.txt,.xml";
const OPENAPI_METHODS = ["get", "post", "put", "patch", "delete", "options", "head", "trace"];
const SPEC_KIND_OPENAPI = "openapi";
const SPEC_KIND_ASYNCAPI = "asyncapi";
const SPEC_KIND_AVRO = "avro";
const SPEC_KIND_SQL_DDL = "sql-ddl";
const SPEC_KIND_FIX44 = "fix44";
const SPEC_KIND_SWIFT_MX = "swift-mx";
const DEFAULT_SPEC_KIND_BY_SIDE = {
  source: SPEC_KIND_OPENAPI,
  destination: SPEC_KIND_OPENAPI,
};
const SPEC_KIND_LABELS = {
  [SPEC_KIND_OPENAPI]: "OpenAPI",
  [SPEC_KIND_ASYNCAPI]: "AsyncAPI",
  [SPEC_KIND_AVRO]: "Avro",
  [SPEC_KIND_SQL_DDL]: "SQL DDL",
  [SPEC_KIND_FIX44]: "FIX 4.4",
  [SPEC_KIND_SWIFT_MX]: "SWIFT MX",
};
const OPERATION_LABELS_BY_KIND = {
  [SPEC_KIND_AVRO]: {
    singular: "record",
    plural: "records",
  },
  [SPEC_KIND_OPENAPI]: {
    singular: "endpoint",
    plural: "endpoints",
  },
  [SPEC_KIND_ASYNCAPI]: {
    singular: "message",
    plural: "messages",
  },
  [SPEC_KIND_FIX44]: {
    singular: "message",
    plural: "messages",
  },
  [SPEC_KIND_SWIFT_MX]: {
    singular: "message",
    plural: "messages",
  },
  [SPEC_KIND_SQL_DDL]: {
    singular: "table",
    plural: "tables",
  },
};

const state = {
  specs: {
    source: null,
    destination: null,
  },
  specFiles: {
    source: "",
    destination: "",
  },
  specKinds: {
    source: "",
    destination: "",
  },
  operations: {
    source: [],
    destination: [],
  },
  selected: {
    sourceOpId: "",
    sourceOpIds: [],
    destinationOpId: "",
    destinationOpIds: [],
    mode: "request",
  },
  fields: {
    source: [],
    destination: [],
  },
  fieldOrder: {
    source: [],
    destination: [],
  },
  fieldIndex: {
    source: new Map(),
    destination: new Map(),
  },
  extractionErrors: {
    source: "",
    destination: "",
  },
  filters: {
    source: "",
    destination: "",
  },
  staticFields: [],
  staticFieldCounter: 0,
  unmatchedOnly: {
    source: false,
    destination: false,
  },
  expandedDescriptions: new Set(),
  expandedEnums: new Set(),
  expandedContainers: new Set(),
  collapsedContainers: new Set(),
  pendingCircleSelection: null,
  connections: [],
  drag: null,
  reorderDrag: null,
  editingConnectionId: "",
  toastTimer: null,
  confluenceExportModalResolver: null,
  confluenceExportScopes: {
    source: "mapped",
    destination: "mapped",
  },
};

const elements = {
  sourceSpecType: document.getElementById("sourceSpecType"),
  destinationSpecType: document.getElementById("destinationSpecType"),
  sourceFile: document.getElementById("sourceFile"),
  destinationFile: document.getElementById("destinationFile"),
  sourceFileMeta: document.getElementById("sourceFileMeta"),
  destinationFileMeta: document.getElementById("destinationFileMeta"),
  sourceFileLabel: document.getElementById("sourceFileLabel"),
  destinationFileLabel: document.getElementById("destinationFileLabel"),
  mappingMode: document.getElementById("mappingMode"),
  sourceEndpoint: document.getElementById("sourceEndpoint"),
  destinationEndpoint: document.getElementById("destinationEndpoint"),
  sourceEndpointLabel: document.getElementById("sourceEndpointLabel"),
  destinationEndpointLabel: document.getElementById("destinationEndpointLabel"),
  sourceSelectionHint: document.getElementById("sourceSelectionHint"),
  destinationSelectionHint: document.getElementById("destinationSelectionHint"),
  saveMappingBtn: document.getElementById("saveMappingBtn"),
  loadMappingBtn: document.getElementById("loadMappingBtn"),
  saveBundleBtn: document.getElementById("saveBundleBtn"),
  loadBundleBtn: document.getElementById("loadBundleBtn"),
  mappingFileInput: document.getElementById("mappingFileInput"),
  bundleFileInput: document.getElementById("bundleFileInput"),
  autoMatchBtn: document.getElementById("autoMatchBtn"),
  autoLayoutBtn: document.getElementById("autoLayoutBtn"),
  resetMappingsBtn: document.getElementById("resetMappingsBtn"),
  clearAllBtn: document.getElementById("clearAllBtn"),
  mappingStatus: document.getElementById("mappingStatus"),
  requiredStatus: document.getElementById("requiredStatus"),
  mappingBoard: document.getElementById("mappingBoard"),
  addStaticFieldBtn: document.getElementById("addStaticFieldBtn"),
  sourceFilter: document.getElementById("sourceFilter"),
  sourceFilterClearBtn: document.getElementById("sourceFilterClearBtn"),
  sourceUnmatchedBtn: document.getElementById("sourceUnmatchedBtn"),
  destinationFilter: document.getElementById("destinationFilter"),
  destinationFilterClearBtn: document.getElementById("destinationFilterClearBtn"),
  destinationUnmatchedBtn: document.getElementById("destinationUnmatchedBtn"),
  sourceFieldList: document.getElementById("sourceFieldList"),
  destinationFieldList: document.getElementById("destinationFieldList"),
  mappingEmptyState: document.getElementById("mappingEmptyState"),
  connectionSvg: document.getElementById("connectionSvg"),
  connectionEditor: document.getElementById("connectionEditor"),
  closeEditorBtn: document.getElementById("closeEditorBtn"),
  editorConnectionLabel: document.getElementById("editorConnectionLabel"),
  connectionComment: document.getElementById("connectionComment"),
  enumEditorSection: document.getElementById("enumEditorSection"),
  enumMappingTableContainer: document.getElementById("enumMappingTableContainer"),
  saveConnectionBtn: document.getElementById("saveConnectionBtn"),
  deleteConnectionBtn: document.getElementById("deleteConnectionBtn"),
  confluenceExportModal: document.getElementById("confluenceExportModal"),
  sourceExportMapped: document.getElementById("sourceExportMapped"),
  sourceExportAll: document.getElementById("sourceExportAll"),
  destinationExportMapped: document.getElementById("destinationExportMapped"),
  destinationExportAll: document.getElementById("destinationExportAll"),
  cancelConfluenceExportBtn: document.getElementById("cancelConfluenceExportBtn"),
  confirmConfluenceExportBtn: document.getElementById("confirmConfluenceExportBtn"),
  exportConfluenceBtn: document.getElementById("exportConfluenceBtn"),
  exportPortableBtn: document.getElementById("exportPortableBtn"),
  toast: document.getElementById("toast"),
};

function init() {
  if (elements.sourceSpecType) {
    elements.sourceSpecType.addEventListener("change", () => {
      handleSpecKindChange("source", elements.sourceSpecType.value);
    });
  }
  if (elements.destinationSpecType) {
    elements.destinationSpecType.addEventListener("change", () => {
      handleSpecKindChange("destination", elements.destinationSpecType.value);
    });
  }
  elements.sourceFile.addEventListener("change", (event) => handleSpecUpload("source", event));
  elements.destinationFile.addEventListener("change", (event) => handleSpecUpload("destination", event));

  elements.mappingMode.addEventListener("change", () => {
    state.selected.mode = elements.mappingMode.value;
    clearConnections();
    rebuildFieldViews();
  });

  elements.sourceEndpoint.addEventListener("change", () => onEndpointSelectionChanged("source"));
  elements.destinationEndpoint.addEventListener("change", () => onEndpointSelectionChanged("destination"));

  elements.resetMappingsBtn.addEventListener("click", () => {
    clearConnections();
    showToast("Mappings reset.");
  });
  elements.clearAllBtn.addEventListener("click", onClearAllClick);

  elements.autoLayoutBtn.addEventListener("click", onAutoLayoutClick);
  elements.autoMatchBtn.addEventListener("click", onAutoMatchNamesClick);
  elements.saveMappingBtn.addEventListener("click", onSaveMappingClick);
  elements.saveBundleBtn.addEventListener("click", onSaveBundleClick);
  elements.addStaticFieldBtn.addEventListener("click", onAddStaticFieldClick);
  elements.loadMappingBtn.addEventListener("click", () => {
    elements.mappingFileInput.click();
  });
  elements.loadBundleBtn.addEventListener("click", () => {
    elements.bundleFileInput.click();
  });
  elements.mappingFileInput.addEventListener("change", onMappingFileSelected);
  elements.bundleFileInput.addEventListener("change", onBundleFileSelected);
  elements.mappingBoard.addEventListener("click", onBoardClick);
  elements.mappingBoard.addEventListener("input", onBoardInput);
  elements.mappingBoard.addEventListener("pointerdown", onRowHandlePointerDown);
  elements.mappingBoard.addEventListener("pointerdown", onFieldDotPointerDown);
  elements.connectionSvg.addEventListener("click", onConnectionPathClick);
  elements.sourceFilter.addEventListener("input", onFilterInput);
  elements.sourceFilterClearBtn.addEventListener("click", () => clearFilter("source"));
  elements.sourceUnmatchedBtn.addEventListener("click", () => toggleUnmatchedOnly("source"));
  elements.destinationFilter.addEventListener("input", onFilterInput);
  elements.destinationFilterClearBtn.addEventListener("click", () => clearFilter("destination"));
  elements.destinationUnmatchedBtn.addEventListener("click", () => toggleUnmatchedOnly("destination"));

  elements.closeEditorBtn.addEventListener("click", closeConnectionEditor);
  elements.saveConnectionBtn.addEventListener("click", saveConnectionEdits);
  elements.deleteConnectionBtn.addEventListener("click", deleteEditingConnection);
  if (elements.cancelConfluenceExportBtn) {
    elements.cancelConfluenceExportBtn.addEventListener("click", onConfluenceExportModalCancel);
  }
  if (elements.confirmConfluenceExportBtn) {
    elements.confirmConfluenceExportBtn.addEventListener("click", onConfluenceExportModalConfirm);
  }
  if (elements.confluenceExportModal) {
    elements.confluenceExportModal.addEventListener("click", onConfluenceExportModalBackdropClick);
    elements.confluenceExportModal.addEventListener("keydown", onConfluenceExportModalKeyDown);
  }
  elements.exportConfluenceBtn.addEventListener("click", openConfluenceExportWindow);
  elements.exportPortableBtn.addEventListener("click", onExportPortableClick);

  window.addEventListener("resize", renderConnections);

  syncSpecKindSelects();
  updateSideTypeUi("source");
  updateSideTypeUi("destination");
  syncMappingModeControl();
  updateFilterControls();
  updateStaticControls();
  updateStatus();
  tryApplyPreloadedBundle();
  updatePortableExportAvailability();
}

function normalizeSpecKind(kind) {
  const value = String(kind || "").trim().toLowerCase();

  if (value === SPEC_KIND_OPENAPI
    || value === SPEC_KIND_ASYNCAPI
    || value === SPEC_KIND_AVRO
    || value === SPEC_KIND_SQL_DDL
    || value === SPEC_KIND_FIX44
    || value === SPEC_KIND_SWIFT_MX) {
    return value;
  }

  return "";
}

function detectSpecKindFromRawSpec(spec) {
  if (!spec || typeof spec !== "object") {
    return "";
  }

  if (spec.openapi || spec.swagger) {
    return SPEC_KIND_OPENAPI;
  }

  if (spec.asyncapi) {
    return SPEC_KIND_ASYNCAPI;
  }

  if (isLikelySwiftMxSchemaObject(spec)) {
    return SPEC_KIND_SWIFT_MX;
  }

  if (isLikelyFixSchemaObject(spec)) {
    return SPEC_KIND_FIX44;
  }

  if (Array.isArray(spec.tables)) {
    return SPEC_KIND_SQL_DDL;
  }

  if (Array.isArray(spec.entries) || Array.isArray(spec.types) || spec.protocol || isAvroSchemaNode(spec)) {
    return SPEC_KIND_AVRO;
  }

  if (isLikelyOpenApiObject(spec)) {
    return SPEC_KIND_OPENAPI;
  }

  return "";
}

function getSpecKindForSpec(spec) {
  const declared = normalizeSpecKind(spec?.__mapperKind);

  if (declared) {
    return declared;
  }

  const detected = detectSpecKindFromRawSpec(spec);
  return detected || SPEC_KIND_OPENAPI;
}

function getSelectedSpecKind(side) {
  const loadedKind = state.specs[side] ? getSpecKindForSpec(state.specs[side]) : "";
  return loadedKind || normalizeSpecKind(state.specKinds[side]) || "";
}

function getSpecKindDisplayLabel(kind) {
  return SPEC_KIND_LABELS[normalizeSpecKind(kind)] || "Schema";
}

function getSpecUploadLabel(side, specKind) {
  const role = side === "source" ? "Source" : "Destination";

  if (!specKind) {
    return `${role} Interface File`;
  }

  return `${role} Interface (${getSpecKindDisplayLabel(specKind)})`;
}

function getOperationLabelSingular(specKind) {
  return OPERATION_LABELS_BY_KIND[specKind]?.singular || "schema entry";
}

function getOperationLabelPlural(specKind) {
  return OPERATION_LABELS_BY_KIND[specKind]?.plural || "schema entries";
}

function getOperationCountLabel(specKind, count) {
  return count === 1 ? getOperationLabelSingular(specKind) : getOperationLabelPlural(specKind);
}

function buildDefaultSpecFilename(side, specKind) {
  const isSource = side === "source";
  const byKind = {
    [SPEC_KIND_OPENAPI]: isSource ? "source-openapi.yaml" : "destination-openapi.yaml",
    [SPEC_KIND_ASYNCAPI]: isSource ? "source-asyncapi.yaml" : "destination-asyncapi.yaml",
    [SPEC_KIND_AVRO]: isSource ? "source-schema.avsc" : "destination-schema.avsc",
    [SPEC_KIND_SQL_DDL]: isSource ? "source-schema.sql" : "destination-schema.sql",
    [SPEC_KIND_FIX44]: isSource ? "source-fix44.xml" : "destination-fix44.xml",
    [SPEC_KIND_SWIFT_MX]: isSource ? "source-swift-mx.xml" : "destination-swift-mx.xml",
  };

  return byKind[specKind] || (isSource ? "source-interface.json" : "destination-interface.json");
}

function buildUploadPlaceholderText(side, specKind) {
  if (!specKind) {
    return `Upload ${capitalize(side)} input first`;
  }

  return `Upload ${capitalize(side)} ${getSpecKindDisplayLabel(specKind)} input first`;
}

function getFileAcceptForSpecKind(specKind) {
  return INFERRED_UPLOAD_ACCEPT;
}

function sideAllowsMultiSelection(side, specKind = getSelectedSpecKind(side)) {
  return specKind === SPEC_KIND_AVRO || specKind === SPEC_KIND_SQL_DDL || specKind === SPEC_KIND_SWIFT_MX;
}

function isResponseModeAvailable() {
  return getSelectedSpecKind("source") === SPEC_KIND_OPENAPI
    || getSelectedSpecKind("destination") === SPEC_KIND_OPENAPI;
}

function syncMappingModeControl() {
  if (!elements.mappingMode) {
    return false;
  }

  const previousMode = state.selected.mode;
  const allowResponseMode = isResponseModeAvailable();
  const hasResponseOption = Array.from(elements.mappingMode.options || []).some((option) => option.value === "response");

  if (!hasResponseOption) {
    const responseOption = document.createElement("option");
    responseOption.value = "response";
    responseOption.textContent = "Response Fields to Response Fields";
    elements.mappingMode.appendChild(responseOption);
  }

  elements.mappingMode.disabled = !allowResponseMode;

  if (state.selected.mode !== "request" && state.selected.mode !== "response") {
    state.selected.mode = "request";
  }

  if (!allowResponseMode && state.selected.mode !== "request") {
    state.selected.mode = "request";
  }

  elements.mappingMode.value = state.selected.mode;
  return previousMode !== state.selected.mode;
}

function getEndpointElement(side) {
  return side === "source" ? elements.sourceEndpoint : elements.destinationEndpoint;
}

function getFileElement(side) {
  return side === "source" ? elements.sourceFile : elements.destinationFile;
}

function clearSelectedOperationIds(side) {
  if (side === "source") {
    state.selected.sourceOpId = "";
    state.selected.sourceOpIds = [];
    return;
  }

  state.selected.destinationOpId = "";
  state.selected.destinationOpIds = [];
}

function getSelectedOperationIds(side) {
  if (side === "source") {
    if (Array.isArray(state.selected.sourceOpIds) && state.selected.sourceOpIds.length) {
      return [...state.selected.sourceOpIds];
    }

    if (state.selected.sourceOpId) {
      return [state.selected.sourceOpId];
    }

    return [];
  }

  if (Array.isArray(state.selected.destinationOpIds) && state.selected.destinationOpIds.length) {
    return [...state.selected.destinationOpIds];
  }

  if (state.selected.destinationOpId) {
    return [state.selected.destinationOpId];
  }

  return [];
}

function normalizeOperationIds(candidateIds, operations, fallbackToFirst = false) {
  const validIds = new Set((operations || []).map((item) => item.id));
  const normalized = [];
  const seen = new Set();

  for (const id of candidateIds || []) {
    if (!validIds.has(id) || seen.has(id)) {
      continue;
    }

    seen.add(id);
    normalized.push(id);
  }

  if (!normalized.length && fallbackToFirst && operations?.length) {
    normalized.push(operations[0].id);
  }

  return normalized;
}

function setSelectedOperationIds(side, ids, options = {}) {
  const syncElement = options.syncElement !== false;
  const normalized = normalizeOperationIds(ids, state.operations[side], false);

  if (side === "source") {
    state.selected.sourceOpIds = normalized;
    state.selected.sourceOpId = normalized[0] || "";
  } else {
    state.selected.destinationOpIds = normalized;
    state.selected.destinationOpId = normalized[0] || "";
  }

  if (!syncElement) {
    return;
  }

  const select = getEndpointElement(side);

  if (!select) {
    return;
  }

  if (sideAllowsMultiSelection(side)) {
    const selectedSet = new Set(normalized);

    for (const option of Array.from(select.options || [])) {
      option.selected = selectedSet.has(option.value);
    }

    return;
  }

  select.value = normalized[0] || "";
}

function syncSpecKindSelects() {
  if (elements.sourceSpecType) {
    elements.sourceSpecType.value = getSelectedSpecKind("source");
  }

  if (elements.destinationSpecType) {
    elements.destinationSpecType.value = getSelectedSpecKind("destination");
  }
}

function syncEndpointSelectionMode(side) {
  const select = getEndpointElement(side);

  if (!select) {
    return;
  }

  const allowMultiple = sideAllowsMultiSelection(side);
  select.multiple = allowMultiple;
  select.size = allowMultiple ? 5 : 1;
}

function updateSideTypeUi(side) {
  const loadedKind = state.specs[side] ? getSpecKindForSpec(state.specs[side]) : "";
  const specKind = loadedKind || normalizeSpecKind(state.specKinds[side]) || "";
  const fileInput = getFileElement(side);
  const endpointLabel = side === "source" ? elements.sourceEndpointLabel : elements.destinationEndpointLabel;
  const fileLabel = side === "source" ? elements.sourceFileLabel : elements.destinationFileLabel;
  const allowMultiple = sideAllowsMultiSelection(side, specKind);

  if (fileLabel) {
    fileLabel.textContent = getSpecUploadLabel(side, specKind);
  }

  if (fileInput) {
    fileInput.accept = getFileAcceptForSpecKind(specKind);
  }

  if (endpointLabel) {
    if (!specKind) {
      endpointLabel.textContent = `${capitalize(side)} Selection`;
    } else if (allowMultiple) {
      endpointLabel.textContent = `${capitalize(side)} ${capitalize(getOperationLabelPlural(specKind))} (multi-select)`;
    } else {
      endpointLabel.textContent = `${capitalize(side)} ${capitalize(getOperationLabelSingular(specKind))}`;
    }
  }

  const selectionHint = side === "source" ? elements.sourceSelectionHint : elements.destinationSelectionHint;

  if (selectionHint) {
    selectionHint.style.display = allowMultiple ? "block" : "none";
  }

  syncEndpointSelectionMode(side);

  if (!state.specs[side]) {
    resetEndpointSelector(side, buildUploadPlaceholderText(side, specKind));
  }
}

function handleSpecKindChange(side, requestedKind) {
  const nextKind = normalizeSpecKind(requestedKind) || DEFAULT_SPEC_KIND_BY_SIDE[side];
  const currentKind = getSelectedSpecKind(side);

  if (nextKind === currentKind) {
    updateSideTypeUi(side);
    return;
  }

  state.specKinds[side] = nextKind;
  state.specs[side] = null;
  state.specFiles[side] = "";
  state.operations[side] = [];
  state.extractionErrors[side] = "";
  clearSelectedOperationIds(side);

  const input = getFileElement(side);

  if (input) {
    input.value = "";
  }

  if (side === "source") {
    elements.sourceFileMeta.textContent = "No file selected";
  } else {
    elements.destinationFileMeta.textContent = "No file selected";
  }

  syncSpecKindSelects();
  updateSideTypeUi(side);
  syncMappingModeControl();
  clearConnections();
  rebuildFieldViews();
}

function onEndpointSelectionChanged(side) {
  const select = getEndpointElement(side);

  if (!select) {
    return;
  }

  if (sideAllowsMultiSelection(side)) {
    setSelectedOperationIds(side, readMultiSelectValues(select), { syncElement: false });
  } else {
    const id = String(select.value || "").trim();
    setSelectedOperationIds(side, id ? [id] : [], { syncElement: false });
  }

  clearConnections();
  rebuildFieldViews();
}

async function handleSpecUpload(side, event) {
  const input = event.target;
  const file = input.files?.[0];

  if (!file) {
    return;
  }

  try {
    const content = await file.text();
    const spec = parseSpecForSide(side, content, file.name);

    state.specs[side] = spec;
    state.specKinds[side] = getSpecKindForSpec(spec);
    state.specFiles[side] = file.name;
    state.operations[side] = collectOperationsForSide(spec);

    syncSpecKindSelects();
    updateSideTypeUi(side);
    syncMappingModeControl();
    updateFileMeta(side, file, spec);
    populateEndpointSelector(side);
    clearConnections();
    rebuildFieldViews();

    showToast(`${capitalize(side)} ${getSpecKindDisplayLabel(getSpecKindForSpec(spec))} loaded.`);
  } catch (error) {
    state.specs[side] = null;
    state.specKinds[side] = "";
    state.specFiles[side] = "";
    state.operations[side] = [];
    updateSideTypeUi(side);
    syncMappingModeControl();
    updateFileMeta(side, file, null, error?.message || "Invalid file");
    populateEndpointSelector(side);
    clearConnections();
    rebuildFieldViews();

    showToast(`Could not parse ${capitalize(side)} input.`);
  }
}

function parseSpecForSide(side, content, fileName = "") {
  const lowerName = String(fileName || "").toLowerCase();
  const sqlByName = /\.sql$|\.ddl$/.test(lowerName);
  const avroByName = /\.avsc$|\.avro$/.test(lowerName);
  const xmlByName = /\.xml$/.test(lowerName);
  const sqlByContent = looksLikeSqlText(content);
  const fixByContent = looksLikeFixXmlText(content);
  const swiftByContent = looksLikeSwiftMxXmlText(content);
  const tryFixFirst = fixByContent;
  const trySwiftFirst = swiftByContent || xmlByName;
  const trySqlFirst = sqlByName || sqlByContent;
  const errors = [];
  let parsed = null;
  let parsedAvailable = false;

  const getParsed = () => {
    if (parsedAvailable) {
      return parsed;
    }

    parsedAvailable = true;
    parsed = parseYamlOrJson(content);
    return parsed;
  };

  // Fast-path likely FIX/XML inputs first to avoid YAML/JSON parser noise on large dictionaries.
  if (tryFixFirst) {
    try {
      return parseFixInput(content);
    } catch (error) {
      errors.push(error?.message || "FIX XML parsing failed.");
    }
  }

  if (trySwiftFirst) {
    try {
      return parseSwiftMxInput(content);
    } catch (error) {
      errors.push(error?.message || "SWIFT MX XML parsing failed.");
    }
  }

  if (trySqlFirst) {
    try {
      return parseSqlInput(content);
    } catch (error) {
      errors.push(error?.message || "SQL parsing failed.");
    }
  }

  try {
    const candidate = getParsed();
    const validators = [];

    if (isLikelyOpenApiObject(candidate)) {
      validators.push(validateOpenApiObject);
    }

    if (candidate?.asyncapi !== undefined) {
      validators.push(validateAsyncApiObject);
    }

    if (isLikelySwiftMxSchemaObject(candidate)) {
      validators.push(validateSwiftMxSchemaObject);
    }

    if (isLikelyFixSchemaObject(candidate)) {
      validators.push(validateFixSchemaObject);
    }

    if (Array.isArray(candidate?.tables)) {
      validators.push(validateSqlSchemaObject);
    }

    if (avroByName || isLikelyAvroSchemaObject(candidate)) {
      validators.push(validateAvroSchemaObject);
    }

    if (!validators.length) {
      validators.push(
        validateOpenApiObject,
        validateAsyncApiObject,
        validateSwiftMxSchemaObject,
        validateFixSchemaObject,
        validateSqlSchemaObject,
        validateAvroSchemaObject,
      );
    }

    for (const validator of validators) {
      try {
        return validator(candidate);
      } catch (error) {
        errors.push(error?.message || "Schema validation failed.");
      }
    }
  } catch (error) {
    errors.push(error?.message || "YAML/JSON parsing failed.");
  }

  if (!trySqlFirst) {
    try {
      return parseSqlInput(content);
    } catch (error) {
      errors.push(error?.message || "SQL parsing failed.");
    }
  }

  if (!trySwiftFirst) {
    try {
      return parseSwiftMxInput(content);
    } catch (error) {
      errors.push(error?.message || "SWIFT MX XML parsing failed.");
    }
  }

  const details = errors.filter(Boolean).join(" | ");
  throw new Error(details || `Could not infer ${capitalize(side)} schema type from the file.`);
}

function parseSqlInput(content) {
  try {
    return parseSqlSchemaDocument(content);
  } catch (sqlError) {
    let parsed;

    try {
      parsed = parseYamlOrJson(content);
    } catch (_parseError) {
      throw sqlError;
    }

    return validateSqlSchemaObject(parsed);
  }
}

function parseFixInput(content) {
  return validateFixSchemaObject(parseFixDictionaryDocument(content));
}

function parseSwiftMxInput(content) {
  return validateSwiftMxSchemaObject(parseSwiftMxDocument(content));
}

function looksLikeSqlText(content) {
  const text = String(content || "");
  return /\bCREATE\s+(?:GLOBAL\s+TEMPORARY\s+)?TABLE\b/i.test(text);
}

function looksLikeFixXmlText(content) {
  const text = String(content || "");
  return /<\s*fix\b/i.test(text) && /<\s*messages\b/i.test(text);
}

function looksLikeSwiftMxXmlText(content) {
  const text = String(content || "");
  return /urn:iso:std:iso:20022:tech:xsd:/i.test(text) || /<\s*(?:[\w-]+:)?schema\b/i.test(text);
}

function isLikelySwiftMxSchemaObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  if (String(value.__mapperKind || "").toLowerCase() === SPEC_KIND_SWIFT_MX) {
    return true;
  }

  return value.standard === "SWIFT MX" && Array.isArray(value.messages);
}

function isLikelyFixSchemaObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  if (String(value.__mapperKind || "").toLowerCase() === SPEC_KIND_FIX44) {
    return true;
  }

  if (value.standard === "FIX" && Array.isArray(value.messages)) {
    return true;
  }

  return Array.isArray(value.messages)
    && isPlainObject(value.components)
    && isPlainObject(value.fieldDefinitions);
}

function parseFixDictionaryDocument(content) {
  const text = String(content || "").trim();

  if (!text) {
    throw new Error("FIX XML file is empty.");
  }

  if (!window.DOMParser) {
    throw new Error("XML parser unavailable in this browser.");
  }

  const parser = new window.DOMParser();
  const xml = parser.parseFromString(text, "application/xml");
  const parserError = xml.querySelector("parsererror");

  if (parserError) {
    throw new Error("Invalid XML document.");
  }

  const root = xml.documentElement;

  if (!root || String(root.tagName || "").toLowerCase() !== "fix") {
    throw new Error("Root <fix> element not found.");
  }

  const major = String(root.getAttribute("major") || "").trim();
  const minor = String(root.getAttribute("minor") || "").trim();
  const version = [major, minor].filter(Boolean).join(".");

  return {
    __mapperKind: SPEC_KIND_FIX44,
    standard: "FIX",
    major,
    minor,
    version,
    title: version ? `FIX ${version}` : "FIX Dictionary",
    headerEntries: parseFixEntryChildren(getFirstChildElementByTag(root, "header")),
    trailerEntries: parseFixEntryChildren(getFirstChildElementByTag(root, "trailer")),
    messages: parseFixMessageDefinitions(root),
    components: parseFixComponentDefinitions(root),
    fieldDefinitions: parseFixFieldDefinitions(root),
  };
}

function parseSwiftMxDocument(content) {
  const text = String(content || "").trim();

  if (!text) {
    throw new Error("SWIFT MX XML file is empty.");
  }

  if (!window.DOMParser) {
    throw new Error("XML parser unavailable in this browser.");
  }

  const parser = new window.DOMParser();
  const xml = parser.parseFromString(text, "application/xml");
  const parserError = xml.querySelector("parsererror");

  if (parserError) {
    throw new Error("Invalid XML document.");
  }

  const root = xml.documentElement;

  if (!root) {
    throw new Error("XML document has no root element.");
  }

  if (isXsdSchemaElement(root)) {
    return parseSwiftMxXsdDocument(root);
  }

  return parseSwiftMxInstanceDocument(root);
}

function validateSwiftMxSchemaObject(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("SWIFT MX content must be an object.");
  }

  const messages = Array.isArray(parsed.messages)
    ? parsed.messages.filter((message) => message && typeof message === "object")
    : [];

  if (!messages.length) {
    throw new Error("No SWIFT MX messages were found.");
  }

  const normalizedMessages = messages
    .map((message, index) => {
      const name = String(message.name || message.path || message.id || `message_${index + 1}`).trim();
      const schema = normalizeSwiftMxMessageSchema(message.schema);

      if (!name || !schema) {
        return null;
      }

      return {
        ...message,
        name,
        path: String(message.path || name),
        label: String(message.label || buildSwiftMxMessageLabel(message)),
        schema,
      };
    })
    .filter(Boolean);

  if (!normalizedMessages.length) {
    throw new Error("No SWIFT MX messages could be resolved.");
  }

  return {
    ...parsed,
    __mapperKind: SPEC_KIND_SWIFT_MX,
    standard: "SWIFT MX",
    title: String(parsed.title || "SWIFT MX"),
    messages: normalizedMessages,
  };
}

function normalizeSwiftMxMessageSchema(schema) {
  if (!schema || typeof schema !== "object" || Array.isArray(schema)) {
    return null;
  }

  const normalized = { ...schema };

  if (normalized.properties && !isPlainObject(normalized.properties)) {
    normalized.properties = {};
  }

  if (normalized.required && !Array.isArray(normalized.required)) {
    normalized.required = [];
  }

  if (!normalized.type) {
    normalized.type = normalized.properties ? "object" : "string";
  }

  return normalized;
}

function parseSwiftMxXsdDocument(root) {
  const registry = buildSwiftMxXsdRegistry(root);

  if (!isSwiftMxNamespace(registry.targetNamespace)) {
    throw new Error("XSD targetNamespace is not an ISO 20022 / SWIFT MX namespace.");
  }

  const messageCode = getSwiftMxMessageCodeFromNamespace(registry.targetNamespace);
  const messages = Array.from(registry.elements.values())
    .map((elementNode, index) => buildSwiftMxMessageFromXsdElement(elementNode, registry, index))
    .filter(Boolean);

  if (!messages.length) {
    throw new Error("No global SWIFT MX XSD elements were found.");
  }

  return {
    __mapperKind: SPEC_KIND_SWIFT_MX,
    standard: "SWIFT MX",
    title: messageCode ? `SWIFT MX ${messageCode}` : "SWIFT MX Schema",
    namespace: registry.targetNamespace,
    messages,
  };
}

function parseSwiftMxInstanceDocument(root) {
  const messageRoots = collectSwiftMxInstanceMessageRoots(root);
  const messages = messageRoots
    .map((messageRoot, index) => buildSwiftMxMessageFromInstanceElement(messageRoot, index))
    .filter(Boolean);

  if (!messages.length) {
    throw new Error("No SWIFT MX message elements were found.");
  }

  const primaryCode = messages.find((entry) => entry.swiftMessageCode)?.swiftMessageCode || "";

  return {
    __mapperKind: SPEC_KIND_SWIFT_MX,
    standard: "SWIFT MX",
    title: primaryCode ? `SWIFT MX ${primaryCode}` : "SWIFT MX Message",
    namespace: messages[0]?.namespace || "",
    messages,
  };
}

function buildSwiftMxXsdRegistry(root) {
  const registry = {
    targetNamespace: String(root.getAttribute("targetNamespace") || "").trim(),
    elements: new Map(),
    complexTypes: new Map(),
    simpleTypes: new Map(),
  };

  getElementChildren(root).forEach((child) => {
    const name = String(child.getAttribute?.("name") || "").trim();

    if (!name) {
      return;
    }

    if (isXsdElementNode(child, "element")) {
      registry.elements.set(name, child);
      return;
    }

    if (isXsdElementNode(child, "complexType")) {
      registry.complexTypes.set(name, child);
      return;
    }

    if (isXsdElementNode(child, "simpleType")) {
      registry.simpleTypes.set(name, child);
    }
  });

  return registry;
}

function buildSwiftMxMessageFromXsdElement(elementNode, registry, index) {
  const elementName = String(elementNode.getAttribute("name") || "").trim();

  if (!elementName) {
    return null;
  }

  const schema = convertSwiftMxXsdElementToSchema(elementNode, registry, new Set());
  const namespace = registry.targetNamespace;
  const swiftMessageCode = getSwiftMxMessageCodeFromNamespace(namespace);
  const message = {
    id: `swift-message::${swiftMessageCode || elementName}::${index + 1}`,
    name: elementName,
    path: elementName,
    namespace,
    swiftMessageCode,
    schema,
  };

  return {
    ...message,
    label: buildSwiftMxMessageLabel(message),
  };
}

function buildSwiftMxMessageFromInstanceElement(element, index) {
  const elementName = getXmlLocalName(element);

  if (!elementName) {
    return null;
  }

  const namespace = String(element.namespaceURI || "").trim();
  const swiftMessageCode = getSwiftMxMessageCodeFromNamespace(namespace);
  const message = {
    id: `swift-message::${swiftMessageCode || elementName}::${index + 1}`,
    name: elementName,
    path: elementName,
    namespace,
    swiftMessageCode,
    schema: convertSwiftMxInstanceElementToSchema(element),
  };

  return {
    ...message,
    label: buildSwiftMxMessageLabel(message),
  };
}

function buildSwiftMxMessageLabel(message) {
  const parts = [String(message?.name || "Message").trim() || "Message"];
  const code = String(message?.swiftMessageCode || "").trim();

  if (code) {
    parts.push(`[${code}]`);
  }

  return parts.join(" ");
}

function collectSwiftMxMessages(spec) {
  const messages = Array.isArray(spec?.messages) ? spec.messages : [];

  return messages
    .map((message, index) => {
      const name = String(message?.name || message?.path || "").trim();

      if (!name) {
        return null;
      }

      const swiftMessageCode = String(message?.swiftMessageCode || getSwiftMxMessageCodeFromNamespace(message?.namespace || "")).trim();
      const label = String(message?.label || buildSwiftMxMessageLabel({
        name,
        swiftMessageCode,
      }));

      return {
        id: String(message.id || `swift-message::${swiftMessageCode || name}::${index + 1}`),
        label,
        method: "message",
        path: String(message.path || name),
        swiftMessage: message,
        swiftMessageCode,
        specKind: SPEC_KIND_SWIFT_MX,
      };
    })
    .filter(Boolean)
    .sort((left, right) => left.label.localeCompare(right.label));
}

function collectSwiftMxInstanceMessageRoots(root) {
  const directIsoChildren = getElementChildren(root).filter((child) => isSwiftMxNamespace(child.namespaceURI));

  if (isSwiftMxNamespace(root.namespaceURI)) {
    return [root];
  }

  if (directIsoChildren.length) {
    return directIsoChildren;
  }

  const descendants = Array.from(root.querySelectorAll("*"))
    .filter((node) => isSwiftMxNamespace(node.namespaceURI) && ["document", "apphdr"].includes(getXmlLocalName(node).toLowerCase()));

  if (descendants.length) {
    return uniqueBy(descendants, (node) => `${node.namespaceURI || ""}|${getXmlLocalName(node)}`);
  }

  return [];
}

function convertSwiftMxInstanceElementToSchema(element) {
  const children = getElementChildren(element);
  const attributes = Array.from(element.attributes || []).filter((attribute) => !/^xmlns(?::|$)/i.test(attribute.name));
  const textValue = readDirectXmlText(element);

  if (!children.length && !attributes.length) {
    return buildSwiftMxScalarSchema(textValue, {
      description: `SWIFT MX element ${getXmlLocalName(element)}`,
      example: textValue,
    });
  }

  const properties = {};
  const required = [];

  if (textValue && (children.length || attributes.length)) {
    properties.value = buildSwiftMxScalarSchema(textValue, { example: textValue });
    required.push("value");
  }

  attributes.forEach((attribute) => {
    properties[attribute.name] = buildSwiftMxScalarSchema(attribute.value, {
      description: `XML attribute ${attribute.name}`,
      example: attribute.value,
    });
  });

  const childrenByName = new Map();

  children.forEach((child) => {
    const name = getXmlLocalName(child);

    if (!childrenByName.has(name)) {
      childrenByName.set(name, []);
    }

    childrenByName.get(name).push(child);
  });

  for (const [name, nodes] of childrenByName.entries()) {
    const schemas = nodes.map((node) => convertSwiftMxInstanceElementToSchema(node));
    const merged = mergeSwiftMxSchemas(schemas);

    properties[name] = nodes.length > 1
      ? { type: "array", items: merged }
      : merged;
    required.push(name);
  }

  return {
    type: "object",
    description: `SWIFT MX element ${getXmlLocalName(element)}`,
    properties,
    required: unique(required),
  };
}

function mergeSwiftMxSchemas(schemas) {
  const normalized = schemas
    .filter((schema) => schema && typeof schema === "object" && !Array.isArray(schema))
    .map((schema) => cloneSchema(schema));

  if (!normalized.length) {
    return { type: "string" };
  }

  if (normalized.length === 1) {
    return normalized[0];
  }

  const type = inferSchemaType(normalized[0]);

  if (normalized.every((schema) => inferSchemaType(schema) === type) && type !== "object") {
    return normalized[0];
  }

  if (type === "object" && normalized.every((schema) => inferSchemaType(schema) === "object")) {
    const merged = {
      type: "object",
      properties: {},
      required: [],
    };
    const propertyNames = unique(normalized.flatMap((schema) => Object.keys(schema.properties || {})));
    const requiredIntersection = propertyNames.filter((name) => normalized.every((schema) => Array.isArray(schema.required) && schema.required.includes(name)));

    propertyNames.forEach((name) => {
      const childSchemas = normalized
        .map((schema) => schema.properties?.[name])
        .filter(Boolean);
      merged.properties[name] = mergeSwiftMxSchemas(childSchemas);
    });

    if (requiredIntersection.length) {
      merged.required = requiredIntersection;
    }

    const description = normalized.map((schema) => String(schema.description || "").trim()).find(Boolean);

    if (description) {
      merged.description = description;
    }

    return merged;
  }

  return normalized[0];
}

function convertSwiftMxXsdElementToSchema(elementNode, registry, trail) {
  const refName = stripXmlNamespacePrefix(elementNode.getAttribute("ref"));
  const typeName = stripXmlNamespacePrefix(elementNode.getAttribute("type"));
  let schema = null;

  if (refName && registry.elements.has(refName)) {
    schema = convertSwiftMxXsdElementToSchema(registry.elements.get(refName), registry, trail);
  } else if (typeName) {
    schema = convertSwiftMxXsdTypeReference(typeName, registry, trail);
  } else {
    const inlineComplexType = getFirstChildElementByLocalName(elementNode, "complexType");
    const inlineSimpleType = getFirstChildElementByLocalName(elementNode, "simpleType");

    if (inlineComplexType) {
      schema = convertSwiftMxXsdComplexType(inlineComplexType, registry, trail);
    } else if (inlineSimpleType) {
      schema = convertSwiftMxXsdSimpleType(inlineSimpleType, registry, trail);
    }
  }

  const normalized = cloneSchema(schema || { type: "string" });
  const description = readXsdAnnotationText(elementNode);

  if (description && !normalized.description) {
    normalized.description = description;
  }

  return applySwiftMxElementCardinality(normalized, elementNode);
}

function convertSwiftMxXsdTypeReference(typeName, registry, trail) {
  const builtIn = mapSwiftMxBuiltInType(typeName);

  if (builtIn) {
    return builtIn;
  }

  if (registry.simpleTypes.has(typeName)) {
    return convertSwiftMxXsdSimpleType(registry.simpleTypes.get(typeName), registry, trail);
  }

  if (registry.complexTypes.has(typeName)) {
    return convertSwiftMxXsdComplexType(registry.complexTypes.get(typeName), registry, trail);
  }

  return { type: "string", description: `Unresolved SWIFT MX type (${typeName})` };
}

function convertSwiftMxXsdComplexType(typeNode, registry, trail) {
  const typeName = String(typeNode.getAttribute("name") || "").trim();

  if (typeName && trail.has(typeName)) {
    return {
      type: "object",
      description: `Recursive SWIFT MX type (${typeName})`,
    };
  }

  const nextTrail = new Set(trail);

  if (typeName) {
    nextTrail.add(typeName);
  }

  const simpleContent = getFirstChildElementByLocalName(typeNode, "simpleContent");

  if (simpleContent) {
    return convertSwiftMxXsdSimpleContent(simpleContent, registry, nextTrail, typeNode);
  }

  const complexContent = getFirstChildElementByLocalName(typeNode, "complexContent");

  if (complexContent) {
    return convertSwiftMxXsdComplexContent(complexContent, registry, nextTrail, typeNode);
  }

  const schema = {
    type: "object",
    properties: {},
    required: [],
  };
  const description = readXsdAnnotationText(typeNode);

  if (description) {
    schema.description = description;
  }

  getElementChildren(typeNode).forEach((child) => {
    const localName = getXmlLocalName(child).toLowerCase();

    if (["sequence", "choice", "all"].includes(localName)) {
      appendSwiftMxModelGroup(schema, child, registry, nextTrail, localName === "choice");
      return;
    }

    if (localName === "attribute") {
      appendSwiftMxAttribute(schema, child, registry, nextTrail);
    }
  });

  if (!schema.required.length) {
    delete schema.required;
  }

  return schema;
}

function convertSwiftMxXsdComplexContent(contentNode, registry, trail, typeNode) {
  const extension = getFirstChildElementByLocalName(contentNode, "extension")
    || getFirstChildElementByLocalName(contentNode, "restriction");
  const baseSchema = extension
    ? convertSwiftMxXsdTypeReference(stripXmlNamespacePrefix(extension.getAttribute("base")), registry, trail)
    : { type: "object" };
  const schema = ensureObjectSchema(baseSchema);
  const description = readXsdAnnotationText(typeNode) || readXsdAnnotationText(extension);

  if (description && !schema.description) {
    schema.description = description;
  }

  getElementChildren(extension || contentNode).forEach((child) => {
    const localName = getXmlLocalName(child).toLowerCase();

    if (["sequence", "choice", "all"].includes(localName)) {
      appendSwiftMxModelGroup(schema, child, registry, trail, localName === "choice");
      return;
    }

    if (localName === "attribute") {
      appendSwiftMxAttribute(schema, child, registry, trail);
    }
  });

  if (!schema.required?.length) {
    delete schema.required;
  }

  return schema;
}

function convertSwiftMxXsdSimpleContent(contentNode, registry, trail, typeNode) {
  const extension = getFirstChildElementByLocalName(contentNode, "extension")
    || getFirstChildElementByLocalName(contentNode, "restriction");
  const baseSchema = extension
    ? convertSwiftMxXsdTypeReference(stripXmlNamespacePrefix(extension.getAttribute("base")), registry, trail)
    : { type: "string" };
  const schema = {
    type: "object",
    properties: {
      value: cloneSchema(baseSchema),
    },
    required: ["value"],
  };
  const description = readXsdAnnotationText(typeNode) || readXsdAnnotationText(extension);

  if (description) {
    schema.description = description;
  }

  getChildElementsByLocalName(extension || contentNode, "attribute").forEach((attributeNode) => {
    appendSwiftMxAttribute(schema, attributeNode, registry, trail);
  });

  return schema;
}

function convertSwiftMxXsdSimpleType(typeNode, registry, trail) {
  const restriction = getFirstChildElementByLocalName(typeNode, "restriction");
  const list = getFirstChildElementByLocalName(typeNode, "list");
  const union = getFirstChildElementByLocalName(typeNode, "union");

  if (list) {
    const itemType = stripXmlNamespacePrefix(list.getAttribute("itemType"));
    return {
      type: "array",
      items: convertSwiftMxXsdTypeReference(itemType || "string", registry, trail),
      description: readXsdAnnotationText(typeNode) || "SWIFT MX list",
    };
  }

  if (union) {
    const memberTypes = String(union.getAttribute("memberTypes") || "")
      .split(/\s+/)
      .map(stripXmlNamespacePrefix)
      .filter(Boolean);

    if (memberTypes.length) {
      return convertSwiftMxXsdTypeReference(memberTypes[0], registry, trail);
    }
  }

  if (!restriction) {
    return {
      type: "string",
      description: readXsdAnnotationText(typeNode) || "SWIFT MX simple type",
    };
  }

  const baseType = stripXmlNamespacePrefix(restriction.getAttribute("base"));
  const schema = cloneSchema(convertSwiftMxXsdTypeReference(baseType || "string", registry, trail));
  const enumValues = getChildElementsByLocalName(restriction, "enumeration")
    .map((entry) => String(entry.getAttribute("value") || "").trim())
    .filter(Boolean);
  const patternNode = getFirstChildElementByLocalName(restriction, "pattern");
  const description = readXsdAnnotationText(typeNode) || readXsdAnnotationText(restriction);

  if (enumValues.length) {
    schema.enum = unique(enumValues);
  }

  if (patternNode?.getAttribute("value")) {
    schema.pattern = String(patternNode.getAttribute("value"));
  }

  if (description) {
    schema.description = description;
  }

  return schema;
}

function appendSwiftMxModelGroup(targetSchema, groupNode, registry, trail, optionalOnly = false) {
  getElementChildren(groupNode).forEach((child) => {
    const localName = getXmlLocalName(child).toLowerCase();

    if (localName === "element") {
      const propertyName = String(child.getAttribute("name") || stripXmlNamespacePrefix(child.getAttribute("ref")) || "").trim();

      if (!propertyName) {
        return;
      }

      targetSchema.properties[propertyName] = convertSwiftMxXsdElementToSchema(child, registry, trail);

      if (!optionalOnly && readXsdMinOccurs(child, 1) > 0) {
        targetSchema.required.push(propertyName);
      }

      targetSchema.required = unique(targetSchema.required);
      return;
    }

    if (["sequence", "choice", "all"].includes(localName)) {
      appendSwiftMxModelGroup(targetSchema, child, registry, trail, optionalOnly || localName === "choice");
    }
  });
}

function appendSwiftMxAttribute(targetSchema, attributeNode, registry, trail) {
  const attributeName = String(attributeNode.getAttribute("name") || stripXmlNamespacePrefix(attributeNode.getAttribute("ref")) || "").trim();

  if (!attributeName) {
    return;
  }

  const typeName = stripXmlNamespacePrefix(attributeNode.getAttribute("type"));
  const inlineSimpleType = getFirstChildElementByLocalName(attributeNode, "simpleType");
  const attributeSchema = inlineSimpleType
    ? convertSwiftMxXsdSimpleType(inlineSimpleType, registry, trail)
    : convertSwiftMxXsdTypeReference(typeName || "string", registry, trail);

  targetSchema.properties[attributeName] = attributeSchema;

  if (String(attributeNode.getAttribute("use") || "").toLowerCase() === "required") {
    targetSchema.required.push(attributeName);
    targetSchema.required = unique(targetSchema.required);
  }
}

function ensureObjectSchema(schema) {
  const cloned = cloneSchema(schema);

  if (inferSchemaType(cloned) === "object") {
    if (!isPlainObject(cloned.properties)) {
      cloned.properties = {};
    }

    if (!Array.isArray(cloned.required)) {
      cloned.required = [];
    }

    return cloned;
  }

  return {
    type: "object",
    properties: {
      value: cloned,
    },
    required: ["value"],
  };
}

function applySwiftMxElementCardinality(schema, elementNode) {
  const maxOccurs = readXsdMaxOccurs(elementNode, 1);

  if (maxOccurs === 1) {
    return schema;
  }

  return {
    type: "array",
    items: cloneSchema(schema),
    description: schema.description || "Repeating SWIFT MX element",
  };
}

function readXsdMinOccurs(node, fallback = 1) {
  const value = node?.getAttribute?.("minOccurs");
  const parsed = Number.parseInt(String(value || ""), 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function readXsdMaxOccurs(node, fallback = 1) {
  const value = String(node?.getAttribute?.("maxOccurs") || "").trim();

  if (!value) {
    return fallback;
  }

  if (value === "unbounded") {
    return Number.POSITIVE_INFINITY;
  }

  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function mapSwiftMxBuiltInType(typeName) {
  const value = stripXmlNamespacePrefix(typeName).toLowerCase();

  switch (value) {
    case "string":
    case "normalizedstring":
    case "token":
    case "anyuri":
    case "base64binary":
      return { type: "string" };
    case "boolean":
      return { type: "boolean" };
    case "decimal":
    case "float":
    case "double":
      return { type: "number" };
    case "byte":
    case "short":
    case "int":
    case "integer":
    case "long":
    case "nonnegativeinteger":
    case "positiveinteger":
      return { type: "integer" };
    case "date":
      return { type: "string", format: "date" };
    case "datetime":
      return { type: "string", format: "date-time" };
    case "time":
      return { type: "string", format: "time" };
    default:
      return null;
  }
}

function buildSwiftMxScalarSchema(value, options = {}) {
  const text = String(value || "").trim();
  const schema = inferSwiftMxScalarSchemaFromValue(text);

  if (options.description) {
    schema.description = options.description;
  }

  if (options.example !== undefined && options.example !== "") {
    schema.example = options.example;
  }

  return schema;
}

function inferSwiftMxScalarSchemaFromValue(value) {
  if (/^(true|false)$/i.test(value)) {
    return { type: "boolean" };
  }

  if (/^-?\d+$/.test(value)) {
    return { type: "integer" };
  }

  if (/^-?\d+\.\d+$/.test(value)) {
    return { type: "number" };
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return { type: "string", format: "date" };
  }

  if (/^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return { type: "string", format: "date-time" };
  }

  return { type: "string" };
}

function getSwiftMxMessageCodeFromNamespace(namespaceUri) {
  const value = String(namespaceUri || "").trim();
  const match = value.match(/urn:iso:std:iso:20022:tech:xsd:([A-Za-z0-9.]+)/i);
  return match ? match[1] : "";
}

function isSwiftMxNamespace(namespaceUri) {
  return /^urn:iso:std:iso:20022:tech:xsd:/i.test(String(namespaceUri || "").trim());
}

function isXsdSchemaElement(node) {
  return isXsdElementNode(node, "schema");
}

function isXsdElementNode(node, localName = "") {
  if (!node || node.nodeType !== 1) {
    return false;
  }

  const name = getXmlLocalName(node).toLowerCase();

  if (localName && name !== String(localName).toLowerCase()) {
    return false;
  }

  return String(node.namespaceURI || "") === "http://www.w3.org/2001/XMLSchema"
    || /^(xs|xsd):/i.test(String(node.tagName || ""));
}

function getElementChildren(node) {
  return Array.from(node?.children || []).filter((child) => child?.nodeType === 1);
}

function getFirstChildElementByLocalName(node, localName) {
  const expected = String(localName || "").toLowerCase();
  return getElementChildren(node).find((child) => getXmlLocalName(child).toLowerCase() === expected) || null;
}

function getChildElementsByLocalName(node, localName) {
  const expected = String(localName || "").toLowerCase();
  return getElementChildren(node).filter((child) => getXmlLocalName(child).toLowerCase() === expected);
}

function getXmlLocalName(node) {
  const raw = String(node?.localName || node?.tagName || "").trim();
  return raw.includes(":") ? raw.split(":").pop() : raw;
}

function stripXmlNamespacePrefix(value) {
  const text = String(value || "").trim();
  return text.includes(":") ? text.split(":").pop() : text;
}

function readXsdAnnotationText(node) {
  const annotationNode = getFirstChildElementByLocalName(node, "annotation");
  const documentationNodes = getChildElementsByLocalName(annotationNode, "documentation");
  const text = documentationNodes
    .map((entry) => normalizeXmlText(entry.textContent))
    .filter(Boolean)
    .join(" ");

  return text.trim();
}

function normalizeXmlText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function readDirectXmlText(element) {
  if (!element) {
    return "";
  }

  const text = Array.from(element.childNodes || [])
    .filter((node) => node?.nodeType === Node.TEXT_NODE || node?.nodeType === Node.CDATA_SECTION_NODE)
    .map((node) => node.nodeValue || "")
    .join(" ");

  return normalizeXmlText(text);
}

function cloneSchema(schema) {
  if (!schema || typeof schema !== "object") {
    return schema;
  }

  return JSON.parse(JSON.stringify(schema));
}

function uniqueBy(values, selector) {
  const seen = new Set();
  const result = [];

  (values || []).forEach((value) => {
    const key = selector(value);

    if (seen.has(key)) {
      return;
    }

    seen.add(key);
    result.push(value);
  });

  return result;
}

function getFirstChildElementByTag(node, tagName) {
  if (!node || !tagName) {
    return null;
  }

  const expected = String(tagName).toLowerCase();

  for (const child of Array.from(node.children || [])) {
    if (String(child.tagName || "").toLowerCase() === expected) {
      return child;
    }
  }

  return null;
}

function parseFixFieldDefinitions(root) {
  const fieldsNode = getFirstChildElementByTag(root, "fields");
  const definitions = {};

  if (!fieldsNode) {
    return definitions;
  }

  for (const fieldNode of Array.from(fieldsNode.children || [])) {
    if (String(fieldNode.tagName || "").toLowerCase() !== "field") {
      continue;
    }

    const name = String(fieldNode.getAttribute("name") || "").trim();

    if (!name) {
      continue;
    }

    const enumValues = Array.from(fieldNode.children || [])
      .filter((child) => String(child.tagName || "").toLowerCase() === "value")
      .map((valueNode) => ({
        enum: String(valueNode.getAttribute("enum") || "").trim(),
        description: String(valueNode.getAttribute("description") || "").trim(),
      }))
      .filter((entry) => entry.enum);

    definitions[name] = {
      name,
      number: String(fieldNode.getAttribute("number") || "").trim(),
      type: String(fieldNode.getAttribute("type") || "STRING").trim().toUpperCase(),
      values: enumValues,
    };
  }

  return definitions;
}

function parseFixMessageDefinitions(root) {
  const messagesNode = getFirstChildElementByTag(root, "messages");

  if (!messagesNode) {
    return [];
  }

  return Array.from(messagesNode.children || [])
    .filter((messageNode) => String(messageNode.tagName || "").toLowerCase() === "message")
    .map((messageNode) => ({
      name: String(messageNode.getAttribute("name") || "").trim(),
      msgtype: String(messageNode.getAttribute("msgtype") || "").trim(),
      msgcat: String(messageNode.getAttribute("msgcat") || "").trim(),
      entries: parseFixEntryChildren(messageNode),
    }))
    .filter((message) => message.name);
}

function parseFixComponentDefinitions(root) {
  const componentsNode = getFirstChildElementByTag(root, "components");
  const components = {};

  if (!componentsNode) {
    return components;
  }

  for (const componentNode of Array.from(componentsNode.children || [])) {
    if (String(componentNode.tagName || "").toLowerCase() !== "component") {
      continue;
    }

    const name = String(componentNode.getAttribute("name") || "").trim();

    if (!name) {
      continue;
    }

    components[name] = {
      name,
      entries: parseFixEntryChildren(componentNode),
    };
  }

  return components;
}

function parseFixEntryChildren(parentNode) {
  if (!parentNode) {
    return [];
  }

  const entries = [];

  for (const node of Array.from(parentNode.children || [])) {
    const tagName = String(node.tagName || "").toLowerCase();

    if (tagName !== "field" && tagName !== "component" && tagName !== "group") {
      continue;
    }

    const name = String(node.getAttribute("name") || "").trim();

    if (!name) {
      continue;
    }

    const entry = {
      kind: tagName,
      name,
      required: String(node.getAttribute("required") || "").trim().toUpperCase() === "Y",
      entries: parseFixEntryChildren(node),
    };

    entries.push(entry);
  }

  return entries;
}

function isLikelyOpenApiObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  if (value.openapi !== undefined || value.swagger !== undefined) {
    return true;
  }

  if (!value.paths || typeof value.paths !== "object" || Array.isArray(value.paths)) {
    return false;
  }

  for (const pathItemRaw of Object.values(value.paths || {})) {
    if (!pathItemRaw || typeof pathItemRaw !== "object") {
      continue;
    }

    if (OPENAPI_METHODS.some((method) => pathItemRaw[method] !== undefined)) {
      return true;
    }
  }

  return Boolean(Object.keys(value.paths).length && (value.info || value.components || value.servers));
}

function isLikelyAvroSchemaObject(value) {
  if (!value || typeof value !== "object") {
    return false;
  }

  if (Array.isArray(value)) {
    return value.some((entry) => isAvroSchemaNode(entry));
  }

  if (isAvroSchemaNode(value)) {
    return true;
  }

  return Array.isArray(value.types)
    || Array.isArray(value.entries)
    || value.protocol !== undefined
    || value.schema !== undefined
    || value.namedTypes !== undefined;
}

function parseYamlOrJson(content) {
  const trimmed = (content || "").trim();

  if (!trimmed) {
    throw new Error("File is empty.");
  }

  let parsed;

  try {
    parsed = JSON.parse(trimmed);
  } catch (_jsonError) {
    if (!window.jsyaml || typeof window.jsyaml.load !== "function") {
      throw new Error(
        "YAML parser unavailable. Ensure yaml-local-parser.js is present or allow jsDelivr/unpkg/cdnjs access, or upload JSON.",
      );
    }

    parsed = window.jsyaml.load(trimmed);
  }

  return parsed;
}

function validateOpenApiObject(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("OpenAPI content must be an object.");
  }

  if (!parsed.paths || typeof parsed.paths !== "object" || Array.isArray(parsed.paths)) {
    throw new Error("OpenAPI paths section is missing.");
  }

  const operations = collectOpenApiOperations({
    ...parsed,
    __mapperKind: SPEC_KIND_OPENAPI,
  });

  if (!operations.length) {
    throw new Error("No endpoints were found in the OpenAPI file.");
  }

  return {
    ...parsed,
    __mapperKind: SPEC_KIND_OPENAPI,
  };
}

function validateAsyncApiObject(parsed) {
  if (!parsed || typeof parsed !== "object") {
    throw new Error("AsyncAPI content must be an object.");
  }

  if (!parsed.asyncapi || (typeof parsed.asyncapi !== "string" && typeof parsed.asyncapi !== "number")) {
    throw new Error("AsyncAPI version is missing.");
  }

  const hasMessages = hasAsyncApiMessages(parsed);

  if (!hasMessages) {
    throw new Error("No messages were found in the AsyncAPI file.");
  }

  return {
    ...parsed,
    __mapperKind: SPEC_KIND_ASYNCAPI,
  };
}

function validateAvroSchemaObject(parsed) {
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Avro content must be an object or an array.");
  }

  const entries = extractAvroEntrySchemas(parsed);

  if (!entries.length) {
    throw new Error("No Avro schema entries were found.");
  }

  const namedTypes = buildAvroNamedTypeRegistry(parsed);
  const operationCount = collectAvroSchemas({ entries }).length;

  if (!operationCount) {
    throw new Error("No Avro records or schema entries could be resolved.");
  }

  return {
    __mapperKind: SPEC_KIND_AVRO,
    title: readAvroDocumentTitle(parsed),
    entries,
    namedTypes,
  };
}

function validateFixSchemaObject(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("FIX schema content must be an object.");
  }

  const messages = Array.isArray(parsed.messages)
    ? parsed.messages
      .filter((message) => message && typeof message === "object")
      .map((message) => ({
        name: String(message.name || "").trim(),
        msgtype: String(message.msgtype || "").trim(),
        msgcat: String(message.msgcat || "").trim(),
        entries: sanitizeFixEntryList(message.entries),
      }))
      .filter((message) => message.name)
    : [];

  if (!messages.length) {
    throw new Error("No FIX messages were found in the file.");
  }

  const components = isPlainObject(parsed.components)
    ? Object.entries(parsed.components).reduce((accumulator, [key, value]) => {
      const componentName = String(key || value?.name || "").trim();

      if (!componentName || !value || typeof value !== "object") {
        return accumulator;
      }

      accumulator[componentName] = {
        name: componentName,
        entries: sanitizeFixEntryList(value.entries),
      };

      return accumulator;
    }, {})
    : {};

  const fieldDefinitions = isPlainObject(parsed.fieldDefinitions)
    ? Object.entries(parsed.fieldDefinitions).reduce((accumulator, [key, value]) => {
      const fieldName = String(key || value?.name || "").trim();

      if (!fieldName || !value || typeof value !== "object") {
        return accumulator;
      }

      const values = Array.isArray(value.values)
        ? value.values
          .filter((item) => item && typeof item === "object")
          .map((item) => ({
            enum: String(item.enum || "").trim(),
            description: String(item.description || "").trim(),
          }))
          .filter((item) => item.enum)
        : [];

      accumulator[fieldName] = {
        name: fieldName,
        number: String(value.number || "").trim(),
        type: String(value.type || "STRING").trim().toUpperCase(),
        values,
      };

      return accumulator;
    }, {})
    : {};

  const major = String(parsed.major || "").trim();
  const minor = String(parsed.minor || "").trim();
  const version = String(parsed.version || [major, minor].filter(Boolean).join(".")).trim();
  const title = String(parsed.title || (version ? `FIX ${version}` : "FIX Dictionary")).trim() || "FIX Dictionary";

  return {
    __mapperKind: SPEC_KIND_FIX44,
    standard: "FIX",
    major,
    minor,
    version,
    title,
    headerEntries: sanitizeFixEntryList(parsed.headerEntries),
    trailerEntries: sanitizeFixEntryList(parsed.trailerEntries),
    messages,
    components,
    fieldDefinitions,
  };
}

function sanitizeFixEntryList(entries, depth = 0) {
  if (!Array.isArray(entries) || depth > 24) {
    return [];
  }

  const sanitized = [];

  for (const entry of entries) {
    if (!entry || typeof entry !== "object") {
      continue;
    }

    const kind = String(entry.kind || "").trim().toLowerCase();

    if (kind !== "field" && kind !== "component" && kind !== "group") {
      continue;
    }

    const name = String(entry.name || "").trim();

    if (!name) {
      continue;
    }

    sanitized.push({
      kind,
      name,
      required: Boolean(entry.required),
      entries: sanitizeFixEntryList(entry.entries, depth + 1),
    });
  }

  return sanitized;
}

function buildFileMetaText(specKind, spec, fileName) {
  const builders = {
    [SPEC_KIND_OPENAPI]: () => {
      const version = spec?.openapi || spec?.swagger || "unknown";
      const title = spec?.info?.title || "Untitled API";
      const endpointCount = collectOpenApiOperations(spec).length;
      return `${fileName} | ${title} | OpenAPI ${version} | ${endpointCount} endpoint(s)`;
    },
    [SPEC_KIND_ASYNCAPI]: () => {
      const version = spec?.asyncapi || "unknown";
      const title = spec?.info?.title || "Untitled Stream";
      const messageCount = collectAsyncApiMessages(spec).length;
      return `${fileName} | ${title} | AsyncAPI ${version} | ${messageCount} message(s)`;
    },
    [SPEC_KIND_AVRO]: () => {
      const title = readAvroDocumentTitle(spec);
      const schemaCount = collectAvroSchemas(spec).length;
      return `${fileName} | ${title} | Avro | ${schemaCount} schema entr${schemaCount === 1 ? "y" : "ies"}`;
    },
    [SPEC_KIND_SWIFT_MX]: () => {
      const title = spec?.title || "SWIFT MX";
      const messageCount = collectSwiftMxMessages(spec).length;
      const code = getSwiftMxMessageCodeFromNamespace(spec?.namespace || "");
      return `${fileName} | ${title}${code ? ` | ${code}` : ""} | SWIFT MX | ${messageCount} message(s)`;
    },
    [SPEC_KIND_FIX44]: () => {
      const version = spec?.version || [spec?.major, spec?.minor].filter(Boolean).join(".") || "4.4";
      const title = spec?.title || `FIX ${version}`;
      const messageCount = collectFixMessages(spec).length;
      return `${fileName} | ${title} | FIX ${version} | ${messageCount} message(s)`;
    },
    [SPEC_KIND_SQL_DDL]: () => {
      const tableCount = Array.isArray(spec?.tables) ? spec.tables.length : 0;
      return `${fileName} | SQL DDL | ${tableCount} table(s)`;
    },
  };

  return (builders[specKind] || builders[SPEC_KIND_SQL_DDL])();
}

function updateFileMeta(side, fileOrName, spec, errorMessage = "") {
  const target = side === "source" ? elements.sourceFileMeta : elements.destinationFileMeta;
  const specKind = spec ? getSpecKindForSpec(spec) : getSelectedSpecKind(side);
  const fileName = typeof fileOrName === "string"
    ? fileOrName
    : (fileOrName?.name || buildDefaultSpecFilename(side, specKind));

  if (errorMessage) {
    target.textContent = `${fileName}: ${errorMessage}`;
    return;
  }

  target.textContent = buildFileMetaText(specKind, spec, fileName);
}

function collectOperationsForSide(spec) {
  if (!spec || typeof spec !== "object") {
    return [];
  }

  const specKind = getSpecKindForSpec(spec);
  const collectors = {
    [SPEC_KIND_OPENAPI]: collectOpenApiOperations,
    [SPEC_KIND_ASYNCAPI]: collectAsyncApiMessages,
    [SPEC_KIND_AVRO]: collectAvroSchemas,
    [SPEC_KIND_FIX44]: collectFixMessages,
    [SPEC_KIND_SWIFT_MX]: collectSwiftMxMessages,
    [SPEC_KIND_SQL_DDL]: collectSqlTables,
  };
  const collect = collectors[specKind] || collectSqlTables;
  return collect(spec);
}

function collectOpenApiOperations(spec) {
  const operations = [];
  const seen = new Set();

  for (const [path, rawPathItem] of Object.entries(spec?.paths || {})) {
    const pathItem = resolveObject(rawPathItem, spec, new Set()) || rawPathItem;

    if (!pathItem || typeof pathItem !== "object") {
      continue;
    }

    for (const method of OPENAPI_METHODS) {
      const operationRaw = pathItem[method];

      if (!operationRaw) {
        continue;
      }

      const operation = resolveObject(operationRaw, spec, new Set()) || operationRaw;

      if (!operation || typeof operation !== "object") {
        continue;
      }

      const id = `${method}::${path}`;

      if (seen.has(id)) {
        continue;
      }

      seen.add(id);

      const labelSummary = String(operation.summary || operation.operationId || "").trim();
      const label = `${method.toUpperCase()} ${path}${labelSummary ? ` - ${labelSummary}` : ""}`;

      operations.push({
        id,
        label,
        method,
        path,
        pathItem,
        operation,
        specKind: SPEC_KIND_OPENAPI,
      });
    }
  }

  return operations.sort((left, right) => left.label.localeCompare(right.label));
}

function collectAsyncApiMessages(spec) {
  const operations = [];
  const seen = new Set();

  const addMessage = (params) => {
    const {
      messageRaw,
      operationName = "",
      channelName = "",
      channelAddress = "",
      fallbackIndex = 0,
    } = params;

    const message = resolveObject(messageRaw, spec, new Set());

    if (!message || typeof message !== "object") {
      return;
    }

    const refName = readRefTail(messageRaw?.$ref || "");
    const messageName = String(message.name || refName || `${operationName || channelName || "message"}_${fallbackIndex + 1}`);
    const channelLabel = channelAddress || channelName || "";
    const uniqueSeed = [operationName, channelName, channelAddress, refName, messageName].join("|");

    if (seen.has(uniqueSeed)) {
      return;
    }

    seen.add(uniqueSeed);

    const suffix = operations.filter((entry) => entry.path === messageName).length + 1;
    const id = suffix > 1 ? `message::${messageName}::${suffix}` : `message::${messageName}`;
    const labelParts = [messageName];

    if (channelLabel) {
      labelParts.push(`@ ${channelLabel}`);
    }

    if (operationName) {
      labelParts.push(`(${operationName})`);
    }

    operations.push({
      id,
      label: labelParts.join(" "),
      method: "message",
      path: messageName,
      message,
      channelName,
      channelAddress,
      operationName,
      specKind: SPEC_KIND_ASYNCAPI,
    });
  };

  for (const [operationName, operationRaw] of Object.entries(spec.operations || {})) {
    const operation = resolveObject(operationRaw, spec, new Set()) || {};
    const channel = resolveObject(operation.channel, spec, new Set()) || {};
    const channelName = readRefTail(operation.channel?.$ref || "") || findChannelNameByAddress(spec, channel.address);
    const channelAddress = String(channel.address || "");
    const messages = [];

    if (Array.isArray(operation.messages) && operation.messages.length) {
      messages.push(...operation.messages);
    } else if (channel.messages && typeof channel.messages === "object") {
      messages.push(...Object.values(channel.messages));
    }

    messages.forEach((messageRaw, index) => {
      addMessage({
        messageRaw,
        operationName,
        channelName,
        channelAddress,
        fallbackIndex: index,
      });
    });
  }

  for (const [channelName, channelRaw] of Object.entries(spec.channels || {})) {
    const channel = resolveObject(channelRaw, spec, new Set()) || {};
    const channelAddress = String(channel.address || "");
    const messages = channel.messages && typeof channel.messages === "object"
      ? Object.values(channel.messages)
      : [];

    messages.forEach((messageRaw, index) => {
      addMessage({
        messageRaw,
        channelName,
        channelAddress,
        fallbackIndex: index,
      });
    });
  }

  if (!operations.length) {
    for (const [messageName, messageRaw] of Object.entries(spec.components?.messages || {})) {
      addMessage({
        messageRaw,
        operationName: "",
        channelName: "",
        channelAddress: "",
        fallbackIndex: 0,
      });

      if (!operations.some((item) => item.path === messageName)) {
        const message = resolveObject(messageRaw, spec, new Set()) || messageRaw;
        operations.push({
          id: `message::${messageName}`,
          label: messageName,
          method: "message",
          path: messageName,
          message,
          channelName: "",
          channelAddress: "",
          operationName: "",
          specKind: SPEC_KIND_ASYNCAPI,
        });
      }
    }
  }

  return operations.sort((left, right) => left.label.localeCompare(right.label));
}

function collectFixMessages(spec) {
  const messages = Array.isArray(spec?.messages) ? spec.messages : [];

  return messages
    .map((message, index) => {
      const name = String(message?.name || "").trim();
      const msgtype = String(message?.msgtype || "").trim();
      const msgcat = String(message?.msgcat || "").trim();

      if (!name) {
        return null;
      }

      const labelParts = [name];

      if (msgtype) {
        labelParts.push(`[${msgtype}]`);
      }

      if (msgcat) {
        labelParts.push(`(${msgcat})`);
      }

      return {
        id: `fix-message::${msgtype || name}::${index + 1}`,
        label: labelParts.join(" "),
        method: "message",
        path: name,
        fixMessage: message,
        msgtype,
        msgcat,
        specKind: SPEC_KIND_FIX44,
      };
    })
    .filter(Boolean)
    .sort((left, right) => left.label.localeCompare(right.label));
}

function collectAvroSchemas(spec) {
  const entries = Array.isArray(spec?.entries)
    ? spec.entries.filter((entry) => isAvroSchemaNode(entry))
    : extractAvroEntrySchemas(spec);
  const namedTypes = isPlainObject(spec?.namedTypes) && Object.keys(spec.namedTypes).length
    ? spec.namedTypes
    : buildAvroNamedTypeRegistry(spec);
  const schemaEntries = [...entries];
  const seenSchemas = new Set(schemaEntries.filter((entry) => entry && typeof entry === "object"));
  const registeredNames = new Map();

  for (const [typeName, schema] of Object.entries(namedTypes)) {
    if (!schema || typeof schema !== "object" || schema.type !== "record") {
      continue;
    }

    if (!registeredNames.has(schema)) {
      registeredNames.set(schema, typeName);
    }

    if (!seenSchemas.has(schema)) {
      seenSchemas.add(schema);
      schemaEntries.push(schema);
    }
  }

  const operations = [];
  const seenPathCount = new Map();

  schemaEntries.forEach((schemaEntry, index) => {
    const basePath = registeredNames.get(schemaEntry) || inferAvroSchemaPath(schemaEntry, index);
    const nextCount = (seenPathCount.get(basePath) || 0) + 1;
    seenPathCount.set(basePath, nextCount);
    const path = nextCount > 1 ? `${basePath}#${nextCount}` : basePath;

    operations.push({
      id: `schema::${path}::${index + 1}`,
      label: String(schemaEntry?.name || path),
      method: "schema",
      path,
      avroSchema: schemaEntry,
      specKind: SPEC_KIND_AVRO,
    });
  });

  return operations.sort((left, right) => left.label.localeCompare(right.label));
}

function collectSqlTables(spec) {
  const tables = Array.isArray(spec?.tables) ? spec.tables : [];

  return tables.map((table) => {
    const fullName = table.schema ? `${table.schema}.${table.name}` : table.name;
    const label = `${fullName} (${table.columns.length} columns)`;

    return {
      id: `table::${fullName}`,
      label,
      method: "table",
      path: fullName,
      table,
      specKind: SPEC_KIND_SQL_DDL,
    };
  });
}

function readAvroDocumentTitle(parsed) {
  if (!parsed || typeof parsed !== "object") {
    return "Avro Schema";
  }

  return String(parsed.title || parsed.protocol || parsed.name || "Avro Schema");
}

function extractAvroEntrySchemas(parsed) {
  const candidates = [];

  if (Array.isArray(parsed)) {
    candidates.push(...parsed);
  } else if (parsed && typeof parsed === "object") {
    if (Array.isArray(parsed.entries)) {
      candidates.push(...parsed.entries);
    }

    if (isAvroSchemaNode(parsed)) {
      candidates.push(parsed);
    }

    if (Array.isArray(parsed.types)) {
      candidates.push(...parsed.types);
    }

    if (parsed.schema !== undefined) {
      candidates.push(parsed.schema);
    }
  }

  return candidates.filter((entry) => isAvroSchemaNode(entry));
}

function isAvroSchemaNode(node) {
  if (typeof node === "string") {
    return Boolean(node.trim());
  }

  if (Array.isArray(node)) {
    return node.length > 0;
  }

  if (!node || typeof node !== "object") {
    return false;
  }

  if (typeof node.type === "string" || Array.isArray(node.type) || (node.type && typeof node.type === "object")) {
    return true;
  }

  return Array.isArray(node.fields)
    || Array.isArray(node.symbols)
    || node.items !== undefined
    || node.values !== undefined
    || typeof node.name === "string";
}

function inferAvroSchemaPath(schemaEntry, index) {
  if (typeof schemaEntry === "string") {
    return schemaEntry;
  }

  if (Array.isArray(schemaEntry)) {
    return `union_${index + 1}`;
  }

  if (!schemaEntry || typeof schemaEntry !== "object") {
    return `schema_${index + 1}`;
  }

  if (typeof schemaEntry.name === "string" && schemaEntry.name.trim()) {
    if (schemaEntry.name.includes(".")) {
      return schemaEntry.name;
    }

    const namespace = String(schemaEntry.namespace || "").trim();
    return namespace ? `${namespace}.${schemaEntry.name}` : schemaEntry.name;
  }

  if (typeof schemaEntry.type === "string" && schemaEntry.type.trim()) {
    return `${schemaEntry.type}_${index + 1}`;
  }

  if (schemaEntry.type && typeof schemaEntry.type === "object") {
    return inferAvroSchemaPath(schemaEntry.type, index);
  }

  return `schema_${index + 1}`;
}

function buildAvroNamedTypeRegistry(root) {
  const registry = {};
  const visited = new Set();
  registerAvroNamedTypes(root, registry, "", visited);
  return registry;
}

function registerAvroNamedTypes(node, registry, inheritedNamespace, visited) {
  if (!node || typeof node !== "object") {
    return;
  }

  if (visited.has(node)) {
    return;
  }

  visited.add(node);

  if (Array.isArray(node)) {
    node.forEach((entry) => registerAvroNamedTypes(entry, registry, inheritedNamespace, visited));
    return;
  }

  const localNamespace = String(node.namespace || inheritedNamespace || "").trim();
  const rawType = node.type;
  const normalizedType = typeof rawType === "string" ? rawType : "";

  if ((normalizedType === "record" || normalizedType === "enum" || normalizedType === "fixed")
    && typeof node.name === "string" && node.name.trim()) {
    const fullName = toAvroFullName(node.name, localNamespace);
    registry[fullName] = node;

    if (!registry[node.name]) {
      registry[node.name] = node;
    }
  }

  if (Array.isArray(node.fields)) {
    node.fields.forEach((field) => {
      registerAvroNamedTypes(field?.type, registry, localNamespace, visited);
    });
  }

  if (node.items !== undefined) {
    registerAvroNamedTypes(node.items, registry, localNamespace, visited);
  }

  if (node.values !== undefined) {
    registerAvroNamedTypes(node.values, registry, localNamespace, visited);
  }

  if (Array.isArray(node.types)) {
    node.types.forEach((entry) => registerAvroNamedTypes(entry, registry, localNamespace, visited));
  }

  if (Array.isArray(node.entries)) {
    node.entries.forEach((entry) => registerAvroNamedTypes(entry, registry, localNamespace, visited));
  }

  if (node.namedTypes && typeof node.namedTypes === "object") {
    Object.values(node.namedTypes).forEach((entry) => {
      registerAvroNamedTypes(entry, registry, localNamespace, visited);
    });
  }

  if (node.schema !== undefined) {
    registerAvroNamedTypes(node.schema, registry, localNamespace, visited);
  }

  if (rawType && typeof rawType === "object") {
    registerAvroNamedTypes(rawType, registry, localNamespace, visited);
  }

  if (Array.isArray(rawType)) {
    rawType.forEach((entry) => registerAvroNamedTypes(entry, registry, localNamespace, visited));
  }
}

function toAvroFullName(name, namespace) {
  const cleanName = String(name || "").trim();
  const cleanNamespace = String(namespace || "").trim();

  if (!cleanName) {
    return "";
  }

  if (cleanName.includes(".")) {
    return cleanName;
  }

  return cleanNamespace ? `${cleanNamespace}.${cleanName}` : cleanName;
}

function hasAsyncApiMessages(spec) {
  if (spec.components?.messages && Object.keys(spec.components.messages).length) {
    return true;
  }

  for (const operationRaw of Object.values(spec.operations || {})) {
    const operation = resolveObject(operationRaw, spec, new Set()) || {};

    if (Array.isArray(operation.messages) && operation.messages.length) {
      return true;
    }
  }

  for (const channelRaw of Object.values(spec.channels || {})) {
    const channel = resolveObject(channelRaw, spec, new Set()) || {};

    if (channel.messages && Object.keys(channel.messages).length) {
      return true;
    }
  }

  return false;
}

function findChannelNameByAddress(spec, address) {
  if (!address) {
    return "";
  }

  for (const [channelName, channelRaw] of Object.entries(spec.channels || {})) {
    const channel = resolveObject(channelRaw, spec, new Set()) || {};

    if (channel.address === address) {
      return channelName;
    }
  }

  return "";
}

function readRefTail(ref) {
  const input = String(ref || "");

  if (!input.startsWith("#/")) {
    return "";
  }

  const parts = input.split("/");
  return parts[parts.length - 1] || "";
}

function parseSqlSchemaDocument(content) {
  const text = String(content || "");

  if (!text.trim()) {
    throw new Error("SQL file is empty.");
  }

  const tables = extractSqlTables(text);

  if (!tables.length) {
    throw new Error("No CREATE TABLE statements were found.");
  }

  return validateSqlSchemaObject({
    __mapperKind: SPEC_KIND_SQL_DDL,
    tables,
  });
}

function validateSqlSchemaObject(parsed) {
  if (!parsed || typeof parsed !== "object") {
    throw new Error("SQL schema content must be an object.");
  }

  if (!Array.isArray(parsed.tables) || !parsed.tables.length) {
    throw new Error("SQL schema must include at least one table.");
  }

  const tables = parsed.tables
    .filter((table) => table && typeof table === "object")
    .map((table) => ({
      schema: String(table.schema || ""),
      name: String(table.name || "").trim(),
      columns: Array.isArray(table.columns)
        ? table.columns
          .filter((column) => column && typeof column === "object")
          .map((column) => ({
            name: String(column.name || "").trim(),
            type: String(column.type || "").trim(),
            required: Boolean(column.required),
            defaultValue: String(column.defaultValue || ""),
          }))
          .filter((column) => column.name && column.type)
        : [],
    }))
    .filter((table) => table.name && table.columns.length);

  if (!tables.length) {
    throw new Error("SQL schema did not contain valid table definitions.");
  }

  return {
    __mapperKind: SPEC_KIND_SQL_DDL,
    tables,
  };
}

function extractSqlTables(sqlText) {
  const tables = [];
  const createTablePattern = /CREATE\s+(?:GLOBAL\s+TEMPORARY\s+)?TABLE\b/gi;
  let match;

  while ((match = createTablePattern.exec(sqlText)) !== null) {
    const tableNameStart = createTablePattern.lastIndex;
    const openParenIndex = findNextUnquotedChar(sqlText, "(", tableNameStart);

    if (openParenIndex < 0) {
      continue;
    }

    const tableNameExpression = sqlText.slice(tableNameStart, openParenIndex).trim();
    const columnsBlock = readSqlParenthesizedBlock(sqlText, openParenIndex);

    if (!columnsBlock) {
      continue;
    }

    const tableIdentity = parseSqlTableIdentity(tableNameExpression);

    if (!tableIdentity.name) {
      continue;
    }

    const columns = parseSqlColumns(columnsBlock.text);

    if (!columns.length) {
      continue;
    }

    tables.push({
      schema: tableIdentity.schema,
      name: tableIdentity.name,
      columns,
    });

    createTablePattern.lastIndex = columnsBlock.endIndex + 1;
  }

  return tables;
}

function findNextUnquotedChar(text, char, startIndex) {
  let inSingleQuote = false;
  let inDoubleQuote = false;

  for (let index = startIndex; index < text.length; index += 1) {
    const current = text[index];
    const next = text[index + 1];

    if (!inDoubleQuote && current === "'" && next === "'") {
      index += 1;
      continue;
    }

    if (!inDoubleQuote && current === "'") {
      inSingleQuote = !inSingleQuote;
      continue;
    }

    if (!inSingleQuote && current === "\"") {
      inDoubleQuote = !inDoubleQuote;
      continue;
    }

    if (!inSingleQuote && !inDoubleQuote && current === char) {
      return index;
    }
  }

  return -1;
}

function readSqlParenthesizedBlock(text, openIndex) {
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let depth = 0;

  for (let index = openIndex; index < text.length; index += 1) {
    const current = text[index];
    const next = text[index + 1];

    if (!inDoubleQuote && current === "'" && next === "'") {
      index += 1;
      continue;
    }

    if (!inDoubleQuote && current === "'") {
      inSingleQuote = !inSingleQuote;
      continue;
    }

    if (!inSingleQuote && current === "\"") {
      inDoubleQuote = !inDoubleQuote;
      continue;
    }

    if (inSingleQuote || inDoubleQuote) {
      continue;
    }

    if (current === "(") {
      depth += 1;
      continue;
    }

    if (current === ")") {
      depth -= 1;

      if (depth === 0) {
        return {
          text: text.slice(openIndex + 1, index),
          endIndex: index,
        };
      }
    }
  }

  return null;
}

function parseSqlTableIdentity(tableNameExpression) {
  const identifiers = [];
  const pattern = /"([^"]+)"|([A-Za-z_][A-Za-z0-9_$#]*)/g;
  let match;

  while ((match = pattern.exec(tableNameExpression)) !== null) {
    identifiers.push(match[1] || match[2]);
  }

  if (!identifiers.length) {
    return { schema: "", name: "" };
  }

  if (identifiers.length === 1) {
    return { schema: "", name: identifiers[0] };
  }

  return {
    schema: identifiers[identifiers.length - 2],
    name: identifiers[identifiers.length - 1],
  };
}

function parseSqlColumns(columnsBlock) {
  const definitions = splitSqlByTopLevelComma(columnsBlock);
  const columns = [];

  for (const definition of definitions) {
    const trimmed = definition.trim();

    if (!trimmed) {
      continue;
    }

    if (/^(CONSTRAINT|PRIMARY\s+KEY|UNIQUE|FOREIGN\s+KEY|CHECK)\b/i.test(trimmed)) {
      continue;
    }

    const columnMatch = trimmed.match(/^"([^"]+)"\s+([\s\S]+)$/)
      || trimmed.match(/^([A-Za-z_][A-Za-z0-9_$#]*)\s+([\s\S]+)$/);

    if (!columnMatch) {
      continue;
    }

    const name = columnMatch[1];
    const definitionTail = columnMatch[2].trim();
    const type = extractSqlColumnType(definitionTail);

    if (!type) {
      continue;
    }

    const defaultValue = extractSqlDefaultValue(definitionTail);
    const required = /\bNOT\s+NULL\b/i.test(definitionTail);

    columns.push({
      name,
      type,
      required,
      defaultValue,
    });
  }

  return columns;
}

function splitSqlByTopLevelComma(input) {
  const parts = [];
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let depth = 0;
  let current = "";

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    const next = input[index + 1];

    if (!inDoubleQuote && char === "'" && next === "'") {
      current += "''";
      index += 1;
      continue;
    }

    if (!inDoubleQuote && char === "'") {
      inSingleQuote = !inSingleQuote;
      current += char;
      continue;
    }

    if (!inSingleQuote && char === "\"") {
      inDoubleQuote = !inDoubleQuote;
      current += char;
      continue;
    }

    if (!inSingleQuote && !inDoubleQuote) {
      if (char === "(") {
        depth += 1;
      } else if (char === ")" && depth > 0) {
        depth -= 1;
      } else if (char === "," && depth === 0) {
        parts.push(current);
        current = "";
        continue;
      }
    }

    current += char;
  }

  if (current.trim()) {
    parts.push(current);
  }

  return parts;
}

function extractSqlColumnType(definitionTail) {
  const stop = definitionTail.search(
    /\s+(DEFAULT|NOT\s+NULL|NULL|CONSTRAINT|PRIMARY|UNIQUE|REFERENCES|CHECK)\b/i,
  );
  const rawType = stop >= 0 ? definitionTail.slice(0, stop) : definitionTail;

  return rawType.replace(/\s+/g, " ").trim();
}

function extractSqlDefaultValue(definitionTail) {
  const match = definitionTail.match(
    /\bDEFAULT\b\s+([\s\S]+?)(?=\s+(?:NOT\s+NULL|NULL|CONSTRAINT|PRIMARY|UNIQUE|REFERENCES|CHECK)\b|$)/i,
  );

  if (!match) {
    return "";
  }

  return match[1].trim();
}

function populateEndpointSelector(side) {
  const select = getEndpointElement(side);
  const operations = state.operations[side];
  const previousSelection = getSelectedOperationIds(side);
  const specKind = getSelectedSpecKind(side);
  const allowMultiple = sideAllowsMultiSelection(side, specKind);

  syncEndpointSelectionMode(side);

  select.innerHTML = "";

  if (!operations.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = `No ${getOperationLabelPlural(specKind)} found`;
    select.appendChild(option);
    select.disabled = true;
    clearSelectedOperationIds(side);
    return;
  }

  select.disabled = false;

  for (const operation of operations) {
    const option = document.createElement("option");
    option.value = operation.id;
    option.textContent = operation.label;
    select.appendChild(option);
  }

  if (!allowMultiple) {
    const fallbackId = operations[0].id;
    const valueToUse = operations.some((item) => item.id === previousSelection[0]) ? previousSelection[0] : fallbackId;
    setSelectedOperationIds(side, valueToUse ? [valueToUse] : [], { syncElement: true });
    return;
  }

  let candidateSelection = previousSelection;

  if (specKind === SPEC_KIND_AVRO && !candidateSelection.length) {
    const rootSchema = state.specs[side]?.entries?.[0];
    const rootOperation = operations.find((operation) => operation.avroSchema === rootSchema);
    candidateSelection = rootOperation ? [rootOperation.id] : candidateSelection;
  }

  const normalizedIds = normalizeOperationIds(candidateSelection, operations, true);
  setSelectedOperationIds(side, normalizedIds, { syncElement: true });
}

function resetEndpointSelector(side, placeholderText) {
  const select = getEndpointElement(side);
  const option = document.createElement("option");

  option.value = "";
  option.textContent = placeholderText;

  syncEndpointSelectionMode(side);
  select.innerHTML = "";
  select.appendChild(option);
  select.value = "";
  select.disabled = true;
  clearSelectedOperationIds(side);
}

function rebuildFieldViews() {
  const sourceResult = extractFieldsForSide("source");
  const destinationResult = extractFieldsForSide("destination");

  state.fields.source = sourceResult.fields;
  state.fields.destination = destinationResult.fields;
  state.extractionErrors.source = sourceResult.error;
  state.extractionErrors.destination = destinationResult.error;
  state.expandedDescriptions.clear();
  state.expandedEnums.clear();
  state.expandedContainers.clear();
  state.collapsedContainers.clear();
  state.pendingCircleSelection = null;

  for (const field of state.fields.destination) {
    if (field.scope === "table-container") {
      state.expandedContainers.add(`destination:${field.key}`);
    }
  }

  state.fieldIndex.source = new Map(state.fields.source.map((field) => [field.key, field]));
  state.fieldIndex.destination = new Map(state.fields.destination.map((field) => [field.key, field]));
  pruneInvalidConnections();
  syncFieldOrder("source");
  syncFieldOrder("destination");

  renderFieldColumns();
  renderConnections();
  updateStatus();
}

function extractFieldsForSide(side) {
  const spec = state.specs[side];
  const sourceStaticFields = side === "source" ? buildStaticSourceFields() : [];

  if (!spec) {
    return { fields: [], error: `${capitalize(side)} input is not loaded.` };
  }

  const specKind = getSpecKindForSpec(spec);

  if (sideAllowsMultiSelection(side, specKind)) {
    const multiSelectionResult = extractMultiSelectionFieldsForSide(side, spec, specKind);

    if (side === "source" && sourceStaticFields.length) {
      multiSelectionResult.fields = [...multiSelectionResult.fields, ...sourceStaticFields];
    }

    if (!multiSelectionResult.fields.length && sourceStaticFields.length) {
      return { fields: [...sourceStaticFields], error: multiSelectionResult.error };
    }

    return multiSelectionResult;
  }

  const selectedOperationId = getSelectedOperationIds(side)[0] || "";
  const singularLabel = getOperationLabelSingular(specKind);

  if (!selectedOperationId) {
    return { fields: [], error: `${capitalize(side)} ${singularLabel} selection is not set.` };
  }

  const operationRecord = state.operations[side].find((item) => item.id === selectedOperationId);

  if (!operationRecord) {
    return { fields: [], error: `${capitalize(side)} ${singularLabel} selection could not be found.` };
  }

  const schemaContext = getSchemaContextForOperation(spec, operationRecord, state.selected.mode);
  const bodyFields = schemaContext.schema
    ? flattenSchemaFields(schemaContext.schema, spec, schemaContext.example, "body")
    : [];
  const headerFields = flattenHeaderFields(schemaContext.headers, spec);
  const fields = [...bodyFields, ...headerFields, ...sourceStaticFields];

  if (!fields.length) {
    return {
      fields: [],
      error: schemaContext.error || `${capitalize(side)} selection has no mappable fields.`,
    };
  }

  return { fields, error: "" };
}

function extractMultiSelectionFieldsForSide(side, spec, specKind) {
  const selectedOperationIds = getSelectedOperationIds(side);
  const sideLabel = capitalize(side);
  const singularLabel = getOperationLabelSingular(specKind);

  if (!selectedOperationIds.length) {
    return { fields: [], error: `Select at least one ${side.toLowerCase()} ${singularLabel}.` };
  }

  const operationMap = new Map(state.operations[side].map((item) => [item.id, item]));
  const fields = [];
  const errors = [];

  for (const operationId of selectedOperationIds) {
    const operationRecord = operationMap.get(operationId);

    if (!operationRecord) {
      errors.push(`${capitalize(singularLabel)} ${operationId} could not be found.`);
      continue;
    }

    const schemaContext = getSchemaContextForOperation(spec, operationRecord, state.selected.mode);
    const containerKey = `${specKind}:${operationRecord.id}`;
    const containerPath = specKind === SPEC_KIND_AVRO
      ? operationRecord.label
      : (operationRecord.path || operationRecord.label || operationRecord.id);
    const containerTypeLabel = getMultiSelectionContainerTypeLabel(specKind);

    fields.push({
      key: containerKey,
      path: containerPath,
      parentKey: "",
      name: containerPath,
      description: `${sideLabel} ${containerTypeLabel} ${containerPath}`,
      type: "object",
      typeLabel: containerTypeLabel,
      required: false,
      depth: 0,
      isArray: false,
      isObject: true,
      isEnum: false,
      enumValues: [],
      example: "",
      scope: "table-container",
    });

    if (!schemaContext.schema) {
      if (schemaContext.error) {
        errors.push(`${containerPath}: ${schemaContext.error}`);
      }
      continue;
    }

    const bodyFields = flattenSchemaFields(schemaContext.schema, spec, schemaContext.example, "body");

    for (const field of bodyFields) {
      fields.push(prefixFieldWithSelectionContainer(field, containerKey, containerPath));
    }
  }

  const hasConnectable = fields.some((field) => isFieldConnectable(field));

  if (!hasConnectable) {
    const missingLabel = specKind === SPEC_KIND_SQL_DDL ? "columns" : "fields";
    return {
      fields: [],
      error: errors[0] || `Selected ${side.toLowerCase()} ${getOperationLabelPlural(specKind)} have no mappable ${missingLabel}.`,
    };
  }

  return { fields, error: errors[0] || "" };
}

function getMultiSelectionContainerTypeLabel(specKind) {
  if (specKind === SPEC_KIND_AVRO) {
    return "record";
  }

  if (specKind === SPEC_KIND_SQL_DDL) {
    return "table";
  }

  if (specKind === SPEC_KIND_SWIFT_MX) {
    return "message part";
  }

  return "group";
}

function prefixFieldWithSelectionContainer(field, containerKey, containerPath) {
  const key = `${containerKey}.${field.key}`;
  const parentKey = field.parentKey ? `${containerKey}.${field.parentKey}` : containerKey;
  const path = `${containerPath}.${field.path}`;

  return {
    ...field,
    key,
    parentKey,
    path,
    depth: field.depth + 1,
  };
}

function readMultiSelectValues(select) {
  if (!select) {
    return [];
  }

  return Array.from(select.selectedOptions || [])
    .map((option) => option.value)
    .filter(Boolean);
}

function getSelectedDestinationOperationIds() {
  return getSelectedOperationIds("destination");
}

function normalizeDestinationOperationIds(candidateIds, operations, fallbackToFirst = false) {
  return normalizeOperationIds(candidateIds, operations, fallbackToFirst);
}

function setSelectedDestinationOperationIds(ids, options = {}) {
  setSelectedOperationIds("destination", ids, options);
}

function buildStaticSourceFields() {
  return state.staticFields.map((entry, index) => {
    const label = String(entry?.label || `Static ${index + 1}`).trim() || `Static ${index + 1}`;
    const staticId = String(entry?.id || `entry_${index + 1}`);
    const value = String(entry?.value || "");

    return {
      key: `static:${staticId}`,
      path: `static.${slugifyStaticLabel(label)}`,
      parentKey: "",
      name: label,
      description: "Static string value provided manually.",
      type: "string",
      typeLabel: "string static",
      required: false,
      depth: 0,
      isArray: false,
      isObject: false,
      isEnum: false,
      enumValues: [],
      example: value,
      scope: "static",
      isStatic: true,
      staticId,
      staticValue: value,
    };
  });
}

function slugifyStaticLabel(label) {
  return String(label || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    || "value";
}

function pruneInvalidConnections() {
  const validSourceKeys = new Set(
    state.fields.source.filter((field) => isFieldConnectable(field)).map((field) => field.key),
  );
  const validDestinationKeys = new Set(
    state.fields.destination.filter((field) => isFieldConnectable(field)).map((field) => field.key),
  );

  state.connections = state.connections.filter(
    (connection) => validSourceKeys.has(connection.sourceKey) && validDestinationKeys.has(connection.destinationKey),
  );
}

function getSchemaContextForOperation(spec, operationRecord, mode) {
  const specKind = getSpecKindForSpec(spec);
  const operationKind = normalizeSpecKind(operationRecord?.specKind);
  const effectiveKind = operationKind || specKind;

  if (effectiveKind === SPEC_KIND_OPENAPI) {
    const operation = resolveObject(operationRecord?.operation, spec, new Set()) || operationRecord?.operation;
    const pathItem = resolveObject(operationRecord?.pathItem, spec, new Set()) || operationRecord?.pathItem;
    const modeToUse = mode === "response" ? "response" : "request";

    if (!operation || typeof operation !== "object") {
      return { schema: null, example: undefined, headers: [], error: "Selected endpoint could not be resolved." };
    }

    if (modeToUse === "request") {
      const requestHeaders = collectRequestHeaderParameters(spec, operation, pathItem);
      const requestBody = resolveObject(operation.requestBody, spec, new Set());

      if (!requestBody || !requestBody.content) {
        if (requestHeaders.length) {
          return {
            schema: null,
            example: undefined,
            headers: requestHeaders,
            error: "",
          };
        }

        return {
          schema: null,
          example: undefined,
          headers: [],
          error: "No request body content was found for the selected endpoint.",
        };
      }

      const mediaResult = pickMediaType(requestBody.content, spec);

      if (!mediaResult || !mediaResult.media?.schema) {
        if (requestHeaders.length) {
          return {
            schema: null,
            example: undefined,
            headers: requestHeaders,
            error: "",
          };
        }

        return {
          schema: null,
          example: undefined,
          headers: [],
          error: "No request schema was found in the selected endpoint content.",
        };
      }

      return {
        schema: normalizeSchema(mediaResult.media.schema, spec, new Set()),
        example: readMediaExample(mediaResult.media),
        headers: requestHeaders,
        error: "",
      };
    }

    const responses = operation.responses || {};
    const responseEntries = Object.entries(responses).map(([statusCode, value]) => ({
      statusCode,
      response: resolveObject(value, spec, new Set()),
    }));

    responseEntries.sort((left, right) => responseRank(left.statusCode) - responseRank(right.statusCode));

    let fallback = null;

    for (const entry of responseEntries) {
      if (!entry.response) {
        continue;
      }

      const responseHeaders = collectResponseHeaders(spec, entry.response);

      if (!entry.response.content) {
        if (!fallback && responseHeaders.length) {
          fallback = {
            schema: null,
            example: undefined,
            headers: responseHeaders,
            error: "",
          };
        }

        continue;
      }

      const mediaResult = pickMediaType(entry.response.content, spec);

      if (!mediaResult || !mediaResult.media?.schema) {
        if (!fallback && responseHeaders.length) {
          fallback = {
            schema: null,
            example: undefined,
            headers: responseHeaders,
            error: "",
          };
        }

        continue;
      }

      return {
        schema: normalizeSchema(mediaResult.media.schema, spec, new Set()),
        example: readMediaExample(mediaResult.media),
        headers: responseHeaders,
        error: "",
      };
    }

    if (fallback) {
      return fallback;
    }

    return {
      schema: null,
      example: undefined,
      headers: [],
      error: "No response body or header schema content was found for the selected endpoint.",
    };
  }

  if (effectiveKind === SPEC_KIND_ASYNCAPI) {
    const message = resolveObject(operationRecord?.message, spec, new Set()) || operationRecord?.message;

    if (!message || typeof message !== "object") {
      return { schema: null, example: undefined, headers: [], error: "Selected message could not be resolved." };
    }

    const payloadSchema = message.payload
      ? normalizeSchema(message.payload, spec, new Set())
      : null;
    const headers = collectAsyncApiHeaderParameters(message, spec);
    const payloadExample = readAsyncApiPayloadExample(message);

    if (!payloadSchema && !headers.length) {
      return {
        schema: null,
        example: undefined,
        headers: [],
        error: "Selected message has no payload or headers to map.",
      };
    }

    return {
      schema: payloadSchema,
      example: payloadExample,
      headers,
      error: "",
    };
  }

  if (effectiveKind === SPEC_KIND_AVRO) {
    const avroSchema = operationRecord?.avroSchema;

    if (!avroSchema) {
      return { schema: null, example: undefined, headers: [], error: "Selected Avro schema could not be resolved." };
    }

    return {
      schema: avroSchemaToJsonSchema(avroSchema, spec),
      example: undefined,
      headers: [],
      error: "",
    };
  }

  if (effectiveKind === SPEC_KIND_SWIFT_MX) {
    const swiftMessage = operationRecord?.swiftMessage;
    const schema = normalizeSwiftMxMessageSchema(swiftMessage?.schema);

    if (!swiftMessage || !schema) {
      return { schema: null, example: undefined, headers: [], error: "Selected SWIFT MX message could not be resolved." };
    }

    return {
      schema,
      example: undefined,
      headers: [],
      error: "",
    };
  }

  if (effectiveKind === SPEC_KIND_FIX44) {
    const fixMessage = operationRecord?.fixMessage;

    if (!fixMessage || typeof fixMessage !== "object") {
      return { schema: null, example: undefined, headers: [], error: "Selected FIX message could not be resolved." };
    }

    const schema = buildFixMessageSchema(spec, fixMessage);

    if (!schema || !isPlainObject(schema.properties) || !Object.keys(schema.properties).length) {
      return {
        schema: null,
        example: undefined,
        headers: [],
        error: "Selected FIX message has no mappable fields.",
      };
    }

    return {
      schema,
      example: undefined,
      headers: [],
      error: "",
    };
  }

  if (effectiveKind === SPEC_KIND_SQL_DDL) {
    const table = operationRecord?.table;

    if (!table || !Array.isArray(table.columns)) {
      return { schema: null, example: undefined, headers: [], error: "Selected table could not be resolved." };
    }

    const schema = buildSqlTableSchema(table);

    return {
      schema,
      example: undefined,
      headers: [],
      error: table.columns.length ? "" : "Selected table has no columns to map.",
    };
  }

  return { schema: null, example: undefined, headers: [], error: "Unsupported operation type." };
}

function avroSchemaToJsonSchema(avroSchema, spec) {
  const namedTypes = isPlainObject(spec?.namedTypes) && Object.keys(spec.namedTypes).length
    ? spec.namedTypes
    : buildAvroNamedTypeRegistry(spec || avroSchema);
  const namespace = String(spec?.namespace || "").trim();
  return convertAvroNodeToJsonSchema(avroSchema, namedTypes, namespace, new Set());
}

function convertAvroNodeToJsonSchema(node, namedTypes, namespace, trail) {
  if (typeof node === "string") {
    const primitive = mapAvroPrimitiveTypeToSchema(node);

    if (primitive) {
      return primitive;
    }

    const resolved = resolveAvroNamedType(node, namedTypes, namespace);

    if (!resolved?.schema) {
      return {
        type: "object",
        description: `Unresolved Avro type (${node})`,
      };
    }

    if (trail.has(resolved.key)) {
      return {
        type: "object",
        description: `Recursive Avro reference (${resolved.key})`,
      };
    }

    return convertAvroNodeToJsonSchema(resolved.schema, namedTypes, resolved.namespace, trail);
  }

  if (Array.isArray(node)) {
    return convertAvroUnionToJsonSchema(node, namedTypes, namespace, trail);
  }

  if (!node || typeof node !== "object") {
    return {};
  }

  if (Array.isArray(node.type)) {
    return convertAvroUnionToJsonSchema(node.type, namedTypes, namespace, trail);
  }

  if (node.type && typeof node.type === "object") {
    const nested = convertAvroNodeToJsonSchema(node.type, namedTypes, namespace, trail);
    return applyAvroSchemaMetadata(nested, node);
  }

  const localNamespace = String(node.namespace || namespace || "").trim();
  const nodeType = String(node.type || "").trim();

  if (nodeType === "record") {
    const recordName = toAvroFullName(node.name, localNamespace) || String(node.name || "record");

    if (recordName && trail.has(recordName)) {
      return {
        type: "object",
        description: `Recursive Avro record (${recordName})`,
      };
    }

    const nextTrail = new Set(trail);

    if (recordName) {
      nextTrail.add(recordName);
    }

    const properties = {};
    const required = [];

    for (const field of node.fields || []) {
      const fieldName = String(field?.name || "").trim();

      if (!fieldName) {
        continue;
      }

      const fieldSchema = convertAvroNodeToJsonSchema(field.type, namedTypes, localNamespace, nextTrail);
      properties[fieldName] = applyAvroSchemaMetadata(fieldSchema, field);

      const isOptional = field?.default !== undefined || avroTypeAllowsNull(field?.type);

      if (!isOptional) {
        required.push(fieldName);
      }
    }

    const schema = {
      type: "object",
      properties,
      required,
      description: String(node.doc || `Avro record ${recordName || "record"}`),
    };

    return applyAvroSchemaMetadata(schema, node);
  }

  if (nodeType === "array") {
    const schema = {
      type: "array",
      items: convertAvroNodeToJsonSchema(node.items, namedTypes, localNamespace, trail),
    };

    return applyAvroSchemaMetadata(schema, node);
  }

  if (nodeType === "map") {
    const schema = {
      type: "object",
      additionalProperties: convertAvroNodeToJsonSchema(node.values, namedTypes, localNamespace, trail),
    };

    return applyAvroSchemaMetadata(schema, node);
  }

  if (nodeType === "enum") {
    const schema = {
      type: "string",
      enum: Array.isArray(node.symbols) ? node.symbols.map((value) => String(value)) : [],
      description: String(node.doc || ""),
    };

    return applyAvroSchemaMetadata(schema, node);
  }

  if (nodeType === "fixed") {
    const schema = {
      type: "string",
      description: String(node.doc || "Avro fixed type"),
    };

    return applyAvroSchemaMetadata(schema, node);
  }

  const primitive = mapAvroPrimitiveTypeToSchema(nodeType);

  if (primitive) {
    return applyAvroSchemaMetadata(primitive, node);
  }

  if (nodeType) {
    const resolved = resolveAvroNamedType(nodeType, namedTypes, localNamespace);

    if (resolved?.schema) {
      if (resolved.key && trail.has(resolved.key)) {
        return applyAvroSchemaMetadata({
          type: "object",
          description: `Recursive Avro reference (${resolved.key})`,
        }, node);
      }

      const resolvedSchema = convertAvroNodeToJsonSchema(resolved.schema, namedTypes, resolved.namespace, trail);
      return applyAvroSchemaMetadata(resolvedSchema, node);
    }
  }

  return applyAvroSchemaMetadata({ type: "object" }, node);
}

function convertAvroUnionToJsonSchema(unionTypes, namedTypes, namespace, trail) {
  const members = (unionTypes || []).filter((entry) => entry !== undefined && entry !== null);
  const nonNullMembers = members.filter((entry) => !isAvroNullType(entry));

  if (!nonNullMembers.length) {
    return { type: "null" };
  }

  if (nonNullMembers.length === 1) {
    const schema = convertAvroNodeToJsonSchema(nonNullMembers[0], namedTypes, namespace, trail);

    if (members.some((entry) => isAvroNullType(entry))) {
      schema.nullable = true;
    }

    return schema;
  }

  return {
    oneOf: nonNullMembers.map((entry) => convertAvroNodeToJsonSchema(entry, namedTypes, namespace, trail)),
    nullable: members.some((entry) => isAvroNullType(entry)),
  };
}

function resolveAvroNamedType(typeName, namedTypes, namespace) {
  const cleanName = String(typeName || "").trim();

  if (!cleanName) {
    return null;
  }

  const candidates = cleanName.includes(".")
    ? [cleanName]
    : [toAvroFullName(cleanName, namespace), cleanName];

  for (const key of candidates) {
    if (!key) {
      continue;
    }

    if (namedTypes[key]) {
      const resolvedNamespace = key.includes(".")
        ? key.split(".").slice(0, -1).join(".")
        : namespace;

      return {
        key,
        namespace: resolvedNamespace,
        schema: namedTypes[key],
      };
    }
  }

  return null;
}

function mapAvroPrimitiveTypeToSchema(typeName) {
  const normalized = String(typeName || "").trim().toLowerCase();

  if (!normalized) {
    return null;
  }

  if (normalized === "null") {
    return { type: "null" };
  }

  if (normalized === "boolean") {
    return { type: "boolean" };
  }

  if (normalized === "int" || normalized === "long") {
    return { type: "integer" };
  }

  if (normalized === "float" || normalized === "double") {
    return { type: "number" };
  }

  if (normalized === "string" || normalized === "bytes") {
    return { type: "string" };
  }

  return null;
}

function applyAvroSchemaMetadata(schema, node) {
  const next = {
    ...(schema || {}),
  };
  const description = String(node?.doc || "").trim();
  const logicalType = String(node?.logicalType || "").trim().toLowerCase();

  if (node?.default !== undefined && next.example === undefined) {
    next.example = node.default;
  }

  if (description && !next.description) {
    next.description = description;
  }

  if (!logicalType) {
    return next;
  }

  if (logicalType === "date") {
    next.type = "string";
    next.format = "date";
  } else if (logicalType === "timestamp-millis" || logicalType === "timestamp-micros") {
    next.type = "string";
    next.format = "date-time";
  } else if (logicalType === "time-millis" || logicalType === "time-micros") {
    next.type = "string";
    next.format = "time";
  } else if (logicalType === "uuid") {
    next.type = "string";
    next.format = "uuid";
  } else if (logicalType === "decimal") {
    next.type = "number";
  }

  return next;
}

function avroTypeAllowsNull(typeNode) {
  if (isAvroNullType(typeNode)) {
    return true;
  }

  if (Array.isArray(typeNode)) {
    return typeNode.some((entry) => avroTypeAllowsNull(entry));
  }

  if (!typeNode || typeof typeNode !== "object") {
    return false;
  }

  if (Array.isArray(typeNode.type)) {
    return typeNode.type.some((entry) => avroTypeAllowsNull(entry));
  }

  return isAvroNullType(typeNode.type);
}

function isAvroNullType(typeNode) {
  if (typeNode === null) {
    return true;
  }

  if (typeof typeNode === "string") {
    return typeNode.trim().toLowerCase() === "null";
  }

  if (!typeNode || typeof typeNode !== "object") {
    return false;
  }

  return String(typeNode.type || "").trim().toLowerCase() === "null";
}

function readMediaExample(media) {
  if (!media || typeof media !== "object") {
    return undefined;
  }

  if (media.example !== undefined) {
    return media.example;
  }

  return extractFirstExampleValue(media.examples);
}

function extractFirstExampleValue(examplesObject) {
  if (!examplesObject || typeof examplesObject !== "object") {
    return undefined;
  }

  const first = Object.values(examplesObject)[0];

  if (first === undefined) {
    return undefined;
  }

  if (first && typeof first === "object" && first.value !== undefined) {
    return first.value;
  }

  return first;
}

function pickMediaType(content, spec) {
  const entries = Object.entries(content || {});

  if (!entries.length) {
    return null;
  }

  const preferred = entries.find(([mediaType]) => mediaType.toLowerCase() === "application/json")
    || entries.find(([mediaType]) => mediaType.toLowerCase().includes("json"))
    || entries[0];

  if (!preferred) {
    return null;
  }

  const [mediaType, mediaRaw] = preferred;

  return {
    mediaType,
    media: resolveObject(mediaRaw, spec, new Set()),
  };
}

function responseRank(code) {
  if (code === "200") {
    return 0;
  }

  if (/^2\d\d$/.test(code)) {
    return 1;
  }

  if (code === "default") {
    return 2;
  }

  return 3;
}

function collectRequestHeaderParameters(spec, operation, pathItem) {
  const pathParameters = Array.isArray(pathItem?.parameters) ? pathItem.parameters : [];
  const operationParameters = Array.isArray(operation?.parameters) ? operation.parameters : [];
  const merged = new Map();
  const order = [];

  for (const parameterRaw of [...pathParameters, ...operationParameters]) {
    const parameter = resolveObject(parameterRaw, spec, new Set());

    if (!parameter || parameter.in !== "header" || !parameter.name) {
      continue;
    }

    const key = `header:${String(parameter.name).toLowerCase()}`;

    if (!merged.has(key)) {
      order.push(key);
    }

    merged.set(key, parameter);
  }

  return order
    .map((key) => {
      const parameter = merged.get(key);
      const schemaInfo = extractSchemaAndExample(parameter, spec);

      if (!schemaInfo.schema) {
        return null;
      }

      return {
        name: String(parameter.name),
        required: Boolean(parameter.required),
        description: (parameter.description || "").trim(),
        schema: schemaInfo.schema,
        example: schemaInfo.example,
      };
    })
    .filter(Boolean);
}

function collectResponseHeaders(spec, response) {
  if (!response?.headers || typeof response.headers !== "object") {
    return [];
  }

  return Object.entries(response.headers)
    .map(([headerName, headerRaw]) => {
      const headerObject = resolveObject(headerRaw, spec, new Set());
      const schemaInfo = extractSchemaAndExample(headerObject, spec);

      if (!schemaInfo.schema) {
        return null;
      }

      return {
        name: String(headerName),
        required: Boolean(headerObject?.required),
        description: (headerObject?.description || "").trim(),
        schema: schemaInfo.schema,
        example: schemaInfo.example,
      };
    })
    .filter(Boolean);
}

function extractSchemaAndExample(node, spec) {
  const resolved = resolveObject(node, spec, new Set()) || {};
  const directExample = resolved.example !== undefined ? resolved.example : extractFirstExampleValue(resolved.examples);

  if (resolved.schema) {
    return {
      schema: normalizeSchema(resolved.schema, spec, new Set()),
      example: directExample,
    };
  }

  if (!resolved.content) {
    return { schema: null, example: directExample };
  }

  const mediaResult = pickMediaType(resolved.content, spec);

  if (!mediaResult?.media?.schema) {
    return { schema: null, example: directExample };
  }

  const contentExample = readMediaExample(mediaResult.media);

  return {
    schema: normalizeSchema(mediaResult.media.schema, spec, new Set()),
    example: directExample !== undefined ? directExample : contentExample,
  };
}

function collectAsyncApiHeaderParameters(message, spec) {
  const headers = resolveObject(message?.headers, spec, new Set());

  if (!headers || typeof headers !== "object") {
    return [];
  }

  const schema = normalizeSchema(headers, spec, new Set());
  const requiredSet = new Set(schema.required || []);
  const properties = schema.properties || {};

  return Object.entries(properties).map(([name, propertySchema]) => ({
    name,
    required: requiredSet.has(name),
    description: (propertySchema?.description || "").trim(),
    schema: propertySchema,
    example: propertySchema?.example,
  }));
}

function readAsyncApiPayloadExample(message) {
  const payloadExamples = message?.examples;

  if (Array.isArray(payloadExamples) && payloadExamples.length) {
    const first = payloadExamples[0];

    if (first?.payload !== undefined) {
      return first.payload;
    }

    if (first?.value !== undefined) {
      return first.value;
    }
  }

  if (message?.payload?.example !== undefined) {
    return message.payload.example;
  }

  return extractFirstExampleValue(message?.payload?.examples);
}

function buildFixMessageSchema(spec, message) {
  const properties = {};
  const required = [];

  appendFixEntriesToObjectSchema({
    properties,
    required,
    entries: message?.entries || [],
    spec,
    requiredGate: true,
    componentTrail: new Set(),
  });

  return {
    type: "object",
    properties,
    required: unique(required),
    description: `FIX message ${String(message?.name || "").trim() || "message"}`,
  };
}

function appendFixEntriesToObjectSchema(params) {
  const {
    properties,
    required,
    entries,
    spec,
    requiredGate,
    componentTrail,
  } = params;

  // FIX messages can nest components and repeating groups recursively.
  for (const entry of entries || []) {
    if (!entry || typeof entry !== "object") {
      continue;
    }

    const kind = String(entry.kind || "").toLowerCase();
    const name = String(entry.name || "").trim();

    if (!name) {
      continue;
    }

    if (kind === "field") {
      if (!properties[name]) {
        properties[name] = buildFixFieldSchema(name, spec);
      }

      if (requiredGate && entry.required) {
        required.push(name);
      }

      continue;
    }

    if (kind === "group") {
      if (!properties[name]) {
        properties[name] = buildFixGroupSchema(
          name,
          entry.entries || [],
          spec,
          Boolean(requiredGate && entry.required),
          componentTrail,
        );
      }

      if (requiredGate && entry.required) {
        required.push(name);
      }

      continue;
    }

    if (kind !== "component") {
      continue;
    }

    const componentName = name;

    if (componentName && componentTrail.has(componentName)) {
      continue;
    }

    const componentSpec = spec?.components?.[componentName];
    const componentEntries = Array.isArray(componentSpec?.entries) && componentSpec.entries.length
      ? componentSpec.entries
      : (entry.entries || []);

    if (!componentEntries.length) {
      continue;
    }

    const nextTrail = new Set(componentTrail);

    if (componentName) {
      nextTrail.add(componentName);
    }

    appendFixEntriesToObjectSchema({
      properties,
      required,
      entries: componentEntries,
      spec,
      requiredGate: Boolean(requiredGate && entry.required),
      componentTrail: nextTrail,
    });
  }
}

function buildFixGroupSchema(groupName, entries, spec, requiredGate, componentTrail) {
  const itemProperties = {};
  const itemRequired = [];

  appendFixEntriesToObjectSchema({
    properties: itemProperties,
    required: itemRequired,
    entries,
    spec,
    requiredGate,
    componentTrail: new Set(componentTrail),
  });

  return {
    type: "array",
    items: {
      type: "object",
      properties: itemProperties,
      required: unique(itemRequired),
      description: `FIX repeating group ${groupName}`,
    },
    description: `FIX repeating group ${groupName}`,
  };
}

function buildFixFieldSchema(fieldName, spec) {
  const definition = spec?.fieldDefinitions?.[fieldName];
  const enumValues = Array.isArray(definition?.values)
    ? definition.values.map((entry) => String(entry?.enum || "").trim()).filter(Boolean)
    : [];
  const typeMeta = mapFixTypeToSchema(definition?.type, enumValues);
  const typeLabel = String(definition?.type || "STRING").trim().toUpperCase();
  const tagNumber = String(definition?.number || "").trim();
  const documentationUrl = buildFixTagDocumentationUrl(spec, tagNumber);
  const descriptionParts = [`FIX field ${fieldName}`];

  if (tagNumber) {
    descriptionParts.push(`(Tag ${tagNumber})`);
  }

  if (typeLabel) {
    descriptionParts.push(`[${typeLabel}]`);
  }

  if (documentationUrl) {
    descriptionParts.push(`Reference: ${documentationUrl}`);
  }

  const schema = {
    type: typeMeta.type,
    description: descriptionParts.join(" "),
  };

  if (typeMeta.format) {
    schema.format = typeMeta.format;
  }

  if (enumValues.length) {
    schema.enum = unique(enumValues);
  }

  return schema;
}

function mapFixTypeToSchema(rawType, enumValues) {
  if (Array.isArray(enumValues) && enumValues.length) {
    return { type: "string" };
  }

  const normalized = String(rawType || "STRING").trim().toUpperCase();

  if (normalized === "INT" || normalized === "LENGTH" || normalized === "NUMINGROUP"
    || normalized === "SEQNUM" || normalized === "DAYOFMONTH") {
    return { type: "integer" };
  }

  if (normalized === "FLOAT" || normalized === "QTY" || normalized === "PRICE"
    || normalized === "PRICEOFFSET" || normalized === "AMT" || normalized === "PERCENTAGE") {
    return { type: "number" };
  }

  if (normalized === "UTCTIMESTAMP" || normalized === "TZTIMESTAMP") {
    return { type: "string", format: "date-time" };
  }

  if (normalized === "UTCDATEONLY" || normalized === "LOCALMKTDATE") {
    return { type: "string", format: "date" };
  }

  if (normalized === "UTCTIMEONLY" || normalized === "TZTIMEONLY") {
    return { type: "string", format: "time" };
  }

  return { type: "string" };
}

function buildFixTagDocumentationUrl(spec, tagNumber) {
  const tag = String(tagNumber || "").trim();

  if (!/^\d+$/.test(tag)) {
    return "";
  }

  const major = String(spec?.major || "4").trim() || "4";
  const minor = String(spec?.minor || "4").trim() || "4";

  return `https://fiximate.fixtrading.org/legacy/en/FIX.${major}.${minor}/tag${tag}.html`;
}

function buildSqlTableSchema(table) {
  const properties = {};
  const required = [];

  for (const column of table.columns || []) {
    const columnSchema = mapSqlColumnToSchema(column);
    properties[column.name] = columnSchema;

    if (column.required) {
      required.push(column.name);
    }
  }

  return {
    type: "object",
    properties,
    required,
    description: `SQL table ${table.schema ? `${table.schema}.` : ""}${table.name}`,
  };
}

function mapSqlColumnToSchema(column) {
  const rawType = String(column?.type || "").trim();
  const upperType = rawType.toUpperCase();
  const schema = {
    type: mapSqlTypeToJsonType(upperType),
    description: rawType || "SQL column",
  };

  if (upperType.includes("TIMESTAMP")) {
    schema.format = "date-time";
  } else if (upperType === "DATE" || upperType.startsWith("DATE ")) {
    schema.format = "date";
  }

  if (column?.defaultValue) {
    schema.example = column.defaultValue;
  }

  return schema;
}

function mapSqlTypeToJsonType(upperType) {
  if (
    upperType.includes("CHAR")
    || upperType.includes("CLOB")
    || upperType.includes("TEXT")
    || upperType.includes("RAW")
    || upperType.includes("BLOB")
  ) {
    return "string";
  }

  if (
    /\bINTEGER\b|\bINT\b|\bSMALLINT\b|\bBIGINT\b/.test(upperType)
    || /\bNUMBER\([^,]+,\s*0\)/.test(upperType)
  ) {
    return "integer";
  }

  if (
    upperType.includes("NUMBER")
    || upperType.includes("DECIMAL")
    || upperType.includes("NUMERIC")
    || upperType.includes("FLOAT")
    || upperType.includes("DOUBLE")
    || upperType.includes("REAL")
  ) {
    return "number";
  }

  if (upperType.includes("BOOLEAN") || /\bBIT\b/.test(upperType)) {
    return "boolean";
  }

  if (upperType.includes("DATE") || upperType.includes("TIME")) {
    return "string";
  }

  return "string";
}

function flattenHeaderFields(headers, spec) {
  const fields = [];
  const headerEntries = (headers || []).filter((header) => header?.name && header?.schema);

  if (!headerEntries.length) {
    return fields;
  }

  fields.push({
    key: HEADER_GROUP_KEY,
    path: "headers",
    parentKey: "",
    name: "headers",
    description: "Header attributes",
    type: "object",
    typeLabel: "object",
    required: false,
    depth: 0,
    isArray: false,
    isObject: true,
    isEnum: false,
    enumValues: [],
    example: "",
    scope: "header",
  });

  for (const header of headerEntries) {
    const headerFields = [];

    const schemaWithMeta = {
      ...header.schema,
      description: header.schema.description || header.description || "",
    };

    if (schemaWithMeta.example === undefined && header.example !== undefined) {
      schemaWithMeta.example = header.example;
    }

    walkSchemaNode({
      fields: headerFields,
      spec,
      nodeName: header.name,
      path: `headers.${header.name}`,
      parentKey: null,
      schemaNode: schemaWithMeta,
      depth: 1,
      required: header.required,
      inheritedExample: header.example,
      scope: "header",
    });

    for (const headerField of headerFields) {
      const relativePath = String(headerField.path || "").replace(/^headers\./, "");
      const relativeParent = String(headerField.parentKey || "").replace(/^headers\./, "");

      headerField.key = `${HEADER_GROUP_KEY}.${relativePath}`;
      headerField.parentKey = relativeParent ? `${HEADER_GROUP_KEY}.${relativeParent}` : HEADER_GROUP_KEY;
      fields.push(headerField);
    }
  }

  return fields;
}

function flattenSchemaFields(schema, spec, rootExample, scope = "body") {
  const normalized = normalizeSchema(schema, spec, new Set());
  const fields = [];

  const rootType = inferSchemaType(normalized);

  if (rootType === "object" && normalized.properties) {
    const requiredSet = new Set(normalized.required || []);

    for (const propertyName of Object.keys(normalized.properties)) {
      const childSchema = normalized.properties[propertyName];
      const childExample = isPlainObject(rootExample) ? rootExample[propertyName] : undefined;

      walkSchemaNode({
        fields,
        spec,
        nodeName: propertyName,
        path: propertyName,
        parentKey: null,
        schemaNode: childSchema,
        depth: 0,
        required: requiredSet.has(propertyName),
        inheritedExample: childExample,
        scope,
      });
    }

    return fields;
  }

  walkSchemaNode({
    fields,
    spec,
    nodeName: "body",
    path: "body",
    parentKey: null,
    schemaNode: normalized,
    depth: 0,
    required: true,
    inheritedExample: rootExample,
    scope,
  });

  return fields;
}

function walkSchemaNode(params) {
  const {
    fields,
    spec,
    nodeName,
    path,
    parentKey,
    schemaNode,
    depth,
    required,
    inheritedExample,
    scope = "body",
  } = params;

  const normalizedNode = normalizeSchema(schemaNode, spec, new Set());
  const nodeType = inferSchemaType(normalizedNode);
  const enumValues = Array.isArray(normalizedNode.enum) ? normalizedNode.enum.map((value) => String(value)) : [];
  const nodeExample = selectNodeExample(normalizedNode, inheritedExample);

  fields.push({
    key: path,
    path,
    parentKey: parentKey || "",
    name: nodeName,
    description: (normalizedNode.description || "").trim(),
    type: nodeType,
    typeLabel: buildTypeLabel(nodeType, normalizedNode.format, enumValues.length > 0),
    required: Boolean(required),
    depth,
    isArray: nodeType === "array",
    isObject: nodeType === "object",
    nullable: schemaAllowsNull(normalizedNode),
    isEnum: enumValues.length > 0,
    enumValues,
    example: formatExample(nodeExample),
    scope,
  });

  if (nodeType === "object") {
    const requiredSet = new Set(normalizedNode.required || []);

    for (const propertyName of Object.keys(normalizedNode.properties || {})) {
      const propertySchema = normalizedNode.properties[propertyName];
      const childPath = `${path}.${propertyName}`;
      const childExample = isPlainObject(nodeExample) ? nodeExample[propertyName] : undefined;

      walkSchemaNode({
        fields,
        spec,
        nodeName: propertyName,
        path: childPath,
        parentKey: path,
        schemaNode: propertySchema,
        depth: depth + 1,
        required: requiredSet.has(propertyName),
        inheritedExample: childExample,
        scope,
      });
    }

    if (normalizedNode.additionalProperties && typeof normalizedNode.additionalProperties === "object") {
      const additionalPath = `${path}.{*}`;

      walkSchemaNode({
        fields,
        spec,
        nodeName: "{*}",
        path: additionalPath,
        parentKey: path,
        schemaNode: normalizedNode.additionalProperties,
        depth: depth + 1,
        required: false,
        inheritedExample: undefined,
        scope,
      });
    }

    return;
  }

  if (nodeType === "array") {
    const itemSchema = normalizeSchema(normalizedNode.items || {}, spec, new Set());
    const itemExample = Array.isArray(nodeExample) ? nodeExample[0] : undefined;
    const itemType = inferSchemaType(itemSchema);

    if (itemType === "object") {
      const requiredSet = new Set(itemSchema.required || []);

      for (const propertyName of Object.keys(itemSchema.properties || {})) {
        const propertySchema = itemSchema.properties[propertyName];
        const childPath = `${path}[].${propertyName}`;
        const childExample = isPlainObject(itemExample) ? itemExample[propertyName] : undefined;

        walkSchemaNode({
          fields,
          spec,
          nodeName: propertyName,
          path: childPath,
          parentKey: path,
          schemaNode: propertySchema,
          depth: depth + 1,
          required: requiredSet.has(propertyName),
          inheritedExample: childExample,
          scope,
        });
      }

      if (itemSchema.additionalProperties && typeof itemSchema.additionalProperties === "object") {
        const additionalPath = `${path}[].{*}`;

        walkSchemaNode({
          fields,
          spec,
          nodeName: "{*}",
          path: additionalPath,
          parentKey: path,
          schemaNode: itemSchema.additionalProperties,
          depth: depth + 1,
          required: false,
          inheritedExample: undefined,
          scope,
        });
      }

      return;
    }

    walkSchemaNode({
      fields,
      spec,
      nodeName: "item",
      path: `${path}[]`,
      parentKey: path,
      schemaNode: itemSchema,
      depth: depth + 1,
      required: false,
      inheritedExample: itemExample,
      scope,
    });
  }
}

function selectNodeExample(schemaNode, inheritedExample) {
  if (!schemaNode || typeof schemaNode !== "object") {
    return inheritedExample;
  }

  if (schemaNode.example !== undefined) {
    return schemaNode.example;
  }

  const sampleFromExamples = extractFirstExampleValue(schemaNode.examples);

  if (sampleFromExamples !== undefined) {
    return sampleFromExamples;
  }

  return inheritedExample;
}

function inferSchemaType(schemaNode) {
  if (!schemaNode || typeof schemaNode !== "object") {
    return "any";
  }

  if (Array.isArray(schemaNode.type)) {
    return schemaNode.type.find((type) => type !== "null") || schemaNode.type[0] || "any";
  }

  if (schemaNode.type) {
    return schemaNode.type;
  }

  if (schemaNode.properties || schemaNode.additionalProperties) {
    return "object";
  }

  if (schemaNode.items) {
    return "array";
  }

  if (schemaNode.enum) {
    return "enum";
  }

  return "any";
}

function schemaAllowsNull(schemaNode) {
  if (!schemaNode || typeof schemaNode !== "object") {
    return false;
  }

  if (schemaNode.nullable === true || schemaNode.type === "null") {
    return true;
  }

  if (Array.isArray(schemaNode.type) && schemaNode.type.includes("null")) {
    return true;
  }

  return [schemaNode.oneOf, schemaNode.anyOf]
    .filter(Array.isArray)
    .some((alternatives) => alternatives.some((alternative) => schemaAllowsNull(alternative)));
}

function buildTypeLabel(type, format, hasEnum) {
  const base = type || "any";
  const withFormat = format ? `${base}:${format}` : base;

  if (hasEnum) {
    if (/\benum\b/i.test(withFormat)) {
      return withFormat;
    }

    return `${withFormat} enum`;
  }

  return withFormat;
}

function formatExample(value) {
  if (value === undefined || value === null) {
    return "";
  }

  if (typeof value === "object") {
    try {
      const serialized = JSON.stringify(value);
      return serialized.length > 90 ? `${serialized.slice(0, 87)}...` : serialized;
    } catch (_error) {
      return "[object]";
    }
  }

  const asString = String(value);
  return asString.length > 90 ? `${asString.slice(0, 87)}...` : asString;
}

function normalizeSchema(schemaNode, spec, trail) {
  if (!schemaNode || typeof schemaNode !== "object") {
    return {};
  }

  let normalized = schemaNode;

  if (normalized.$ref) {
    const ref = normalized.$ref;

    if (trail.has(ref)) {
      return {
        type: normalized.type || "object",
        description: normalized.description || `Recursive reference (${ref})`,
      };
    }

    const resolved = resolveRef(spec, ref);

    if (!resolved) {
      return {
        ...normalized,
        description: normalized.description || `Unresolved reference (${ref})`,
      };
    }

    const nextTrail = new Set(trail);
    nextTrail.add(ref);

    normalized = {
      ...normalizeSchema(resolved, spec, nextTrail),
      ...normalized,
    };
    delete normalized.$ref;
  }

  if (Array.isArray(normalized.allOf) && normalized.allOf.length > 0) {
    let merged = {};

    for (const partial of normalized.allOf) {
      const partialSchema = normalizeSchema(partial, spec, new Set(trail));
      merged = mergeSchemas(merged, partialSchema);
    }

    const withoutAllOf = { ...normalized };
    delete withoutAllOf.allOf;

    normalized = mergeSchemas(merged, withoutAllOf);
  }

  if (Array.isArray(normalized.oneOf) && normalized.oneOf.length > 0) {
    const alternatives = normalized.oneOf;
    const rest = { ...normalized };
    delete rest.oneOf;
    normalized = mergeAlternativeSchemas(alternatives, rest, spec, trail);
  }

  if (Array.isArray(normalized.anyOf) && normalized.anyOf.length > 0) {
    const alternatives = normalized.anyOf;
    const rest = { ...normalized };
    delete rest.anyOf;
    normalized = mergeAlternativeSchemas(alternatives, rest, spec, trail);
  }

  if (normalized.items) {
    normalized = {
      ...normalized,
      items: normalizeSchema(normalized.items, spec, new Set(trail)),
    };
  }

  if (normalized.properties && typeof normalized.properties === "object") {
    const nextProperties = {};

    for (const [propertyName, propertySchema] of Object.entries(normalized.properties)) {
      nextProperties[propertyName] = normalizeSchema(propertySchema, spec, new Set(trail));
    }

    normalized = {
      ...normalized,
      properties: nextProperties,
    };
  }

  if (normalized.additionalProperties && typeof normalized.additionalProperties === "object") {
    normalized = {
      ...normalized,
      additionalProperties: normalizeSchema(normalized.additionalProperties, spec, new Set(trail)),
    };
  }

  return normalized;
}

function mergeAlternativeSchemas(alternatives, rest, spec, trail) {
  const normalizedAlternatives = alternatives.map((alternative) => (
    normalizeSchema(alternative, spec, new Set(trail))
  ));
  const preferredAlternative = normalizedAlternatives.find((alternative) => inferSchemaType(alternative) !== "null")
    || normalizedAlternatives[0]
    || {};
  const preferred = { ...preferredAlternative };
  const objectAlternatives = normalizedAlternatives.filter((alternative) => (
    inferSchemaType(alternative) === "object"
  ));

  if (objectAlternatives.length > 1) {
    preferred.type = "object";
    preferred.properties = Object.assign(
      {},
      ...objectAlternatives.map((alternative) => alternative.properties || {}),
    );
  }

  const requiredCandidates = unique(normalizedAlternatives.flatMap((alternative) => alternative.required || []));
  const requiredIntersection = requiredCandidates.filter((name) => (
    normalizedAlternatives.every((alternative) => (alternative.required || []).includes(name))
  ));

  if (requiredIntersection.length) {
    preferred.required = requiredIntersection;
  } else {
    delete preferred.required;
  }

  const merged = mergeSchemas(preferred, rest);

  if (alternatives.some((alternative) => schemaAllowsNull(alternative))) {
    merged.nullable = true;
  }

  return merged;
}

function mergeSchemas(primary, secondary) {
  const merged = {
    ...primary,
    ...secondary,
  };

  if (primary.properties || secondary.properties) {
    merged.properties = {
      ...(primary.properties || {}),
      ...(secondary.properties || {}),
    };
  } else {
    delete merged.properties;
  }

  if (primary.required || secondary.required) {
    merged.required = unique([...(primary.required || []), ...(secondary.required || [])]);
  } else {
    delete merged.required;
  }

  if (primary.enum || secondary.enum) {
    merged.enum = secondary.enum || primary.enum;
  } else {
    delete merged.enum;
  }

  if (primary.items || secondary.items) {
    merged.items = secondary.items || primary.items;
  } else {
    delete merged.items;
  }

  return merged;
}

function resolveObject(objectOrRef, spec, trail) {
  if (!objectOrRef || typeof objectOrRef !== "object") {
    return objectOrRef;
  }

  if (!objectOrRef.$ref) {
    return objectOrRef;
  }

  const ref = objectOrRef.$ref;

  if (trail.has(ref)) {
    return {};
  }

  const resolved = resolveRef(spec, ref);

  if (!resolved) {
    return objectOrRef;
  }

  const nextTrail = new Set(trail);
  nextTrail.add(ref);

  const hydrated = {
    ...resolveObject(resolved, spec, nextTrail),
    ...objectOrRef,
  };

  delete hydrated.$ref;

  return hydrated;
}

function resolveRef(root, ref) {
  if (!ref || typeof ref !== "string") {
    return null;
  }

  if (!ref.startsWith("#/")) {
    return null;
  }

  const parts = ref
    .slice(2)
    .split("/")
    .map((segment) => segment.replace(/~1/g, "/").replace(/~0/g, "~"));

  let cursor = root;

  for (const part of parts) {
    if (!cursor || typeof cursor !== "object" || !(part in cursor)) {
      return null;
    }

    cursor = cursor[part];
  }

  return cursor;
}

function renderFieldColumns() {
  renderFieldColumn("source");
  renderFieldColumn("destination");
  updateFilterControls();
  updateStaticControls();

  const hasRows = state.fields.source.length > 0 && state.fields.destination.length > 0;
  elements.mappingEmptyState.classList.toggle("hidden", hasRows);
}

function renderFieldColumn(side) {
  const container = side === "source" ? elements.sourceFieldList : elements.destinationFieldList;
  const fields = getRenderedFields(side);
  const visibility = buildFieldVisibilityState(side, fields);
  const connectedKeys = getConnectedFieldKeySet(side);
  const containerCompletionMap = visibility.containerCompletionMap || new Map();
  const hiddenConnectionCounts = buildHiddenConnectionCounts(side, visibility.visibleKeys, connectedKeys);
  const containersWithUnmappedRequiredDescendants = side === "destination"
    ? buildContainersWithUnmappedRequiredDescendants(fields, connectedKeys)
    : new Set();

  container.innerHTML = "";

  if (!fields.length) {
    return;
  }

  let renderedCount = 0;

  for (const field of fields) {
    if (!visibility.visibleKeys.has(field.key)) {
      continue;
    }

    renderedCount += 1;

    const row = document.createElement("article");
    row.className = `field-row ${side}`;
    row.dataset.side = side;
    row.dataset.key = field.key;
    const isReorderDragging = state.reorderDrag
      && state.reorderDrag.side === side
      && state.reorderDrag.key === field.key;

    if (field.isStatic) {
      row.classList.add("static");
    }

    if (isReorderDragging) {
      row.classList.add("reorder-dragging");
    }

    const isConnectable = isFieldConnectable(field);

    if (side === "destination" && field.required && isConnectable && !isDestinationMapped(field.key)) {
      row.classList.add("required-unmapped");
    }

    const isDescriptionExpanded = state.expandedDescriptions.has(`${side}:${field.key}`);
    const isEnumExpanded = state.expandedEnums.has(`${side}:${field.key}`);
    const isMapped = connectedKeys.has(field.key);
    const isContainerComplete = Boolean(containerCompletionMap.get(field.key)?.complete);
    const containedConnectionCount = field.isObject || field.isArray ? hiddenConnectionCounts.get(field.key) || 0 : 0;
    const isPending = state.pendingCircleSelection
      && state.pendingCircleSelection.side === side
      && state.pendingCircleSelection.key === field.key;
    const isContainer = field.isObject || field.isArray;
    const isContainerExpanded = isContainer && visibility.expandedContainerKeys.has(field.key);
    const hasDescription = Boolean(field.description);
    const description = field.description || "No description";
    const descriptionClass = field.description ? "field-description" : "field-description empty";
    const badgesHtml = renderBadges(side, field, isEnumExpanded, containedConnectionCount);
    const enumValuesHtml = renderEnumValuesPanel(side, field, isEnumExpanded);
    const staticValueEditorHtml = renderStaticValueEditor(field);
    const containerToggleHtml = renderContainerToggle(side, field, isContainerExpanded);

    if (isMapped || isContainerComplete) {
      row.classList.add("mapped");
    }

    if (containedConnectionCount > 0) {
      row.classList.add("has-contained-connections");
    }

    if (side === "destination"
      && isContainer
      && containersWithUnmappedRequiredDescendants.has(field.key)) {
      row.classList.add("required-unmapped-contained");
    }

    if (side === "source") {
      const sourceHandleHtml = isConnectable
        ? `
          <button
            type="button"
            class="field-dot ${field.required ? "required" : ""} ${field.isArray ? "array" : ""} ${field.isStatic ? "static" : ""} ${isMapped ? "mapped" : ""} ${isPending ? "pending" : ""}"
            data-side="source"
            data-key="${escapeHtml(field.key)}"
            aria-label="Map source field ${escapeHtml(field.path)}"
          ></button>
        `
        : '<span class="field-dot-spacer" aria-hidden="true"></span>';

      row.innerHTML = `
        <div class="field-main" style="--depth:${field.depth}">
          <button
            type="button"
            class="row-drag-handle"
            data-side="source"
            data-key="${escapeHtml(field.key)}"
            aria-label="Move source field ${escapeHtml(field.path)}"
            title="Drag to reorder"
          >⋮⋮</button>
          <button
            type="button"
            class="description-toggle ${isDescriptionExpanded ? "expanded" : ""}"
            data-side="source"
            data-key="${escapeHtml(field.key)}"
            aria-label="Toggle source description for ${escapeHtml(field.path)}"
            aria-expanded="${isDescriptionExpanded ? "true" : "false"}"
          >Desc</button>
          ${containerToggleHtml}
          <div class="field-text">
            <span class="field-name">${escapeHtml(field.name)}</span>
            <span class="field-path">${escapeHtml(field.path)}</span>
            <div class="badges">${badgesHtml}</div>
            ${enumValuesHtml}
            ${staticValueEditorHtml}
          </div>
          ${sourceHandleHtml}
        </div>
        <div class="field-description-panel ${isDescriptionExpanded ? "expanded" : ""}">
          <p class="${descriptionClass}">${formatDescriptionHtml(description)}</p>
        </div>
      `;
    } else {
      const unmappedRequiredClass = field.required && isConnectable && !isDestinationMapped(field.key)
        ? "required-unmapped"
        : "";
      const destinationContainerControlHtml = isContainer ? containerToggleHtml : "";
      const destinationHandleHtml = isConnectable
        ? `
          <button
            type="button"
            class="field-dot ${field.required ? "required" : ""} ${field.isArray ? "array" : ""} ${unmappedRequiredClass} ${isMapped ? "mapped" : ""} ${isPending ? "pending" : ""}"
            data-side="destination"
            data-key="${escapeHtml(field.key)}"
            aria-label="Map destination field ${escapeHtml(field.path)}"
          ></button>
        `
        : '<span class="field-dot-spacer" aria-hidden="true"></span>';

      row.innerHTML = `
        <div class="field-main" style="--depth:${field.depth}">
          <button
            type="button"
            class="row-drag-handle"
            data-side="destination"
            data-key="${escapeHtml(field.key)}"
            aria-label="Move destination field ${escapeHtml(field.path)}"
            title="Drag to reorder"
          >⋮⋮</button>
          ${destinationHandleHtml}
          ${destinationContainerControlHtml}
          <div class="field-text">
            <span class="field-name">${escapeHtml(field.name)}</span>
            <span class="field-path">${escapeHtml(field.path)}</span>
            <div class="badges">${badgesHtml}</div>
            ${enumValuesHtml}
          </div>
          <button
            type="button"
            class="description-toggle ${isDescriptionExpanded ? "expanded" : ""} ${hasDescription ? "" : "empty"}"
            data-side="destination"
            data-key="${escapeHtml(field.key)}"
            aria-label="Toggle destination description for ${escapeHtml(field.path)}"
            aria-expanded="${isDescriptionExpanded ? "true" : "false"}"
          >Desc</button>
        </div>
        <div class="field-description-panel ${isDescriptionExpanded ? "expanded" : ""}">
          <p class="${descriptionClass}">${formatDescriptionHtml(description)}</p>
        </div>
      `;
    }

    container.appendChild(row);
  }

  if (renderedCount === 0) {
    const empty = document.createElement("p");
    empty.className = "filter-empty";
    empty.textContent = "No fields match the current filter.";
    container.appendChild(empty);
  }
}

function buildFieldVisibilityState(side, orderedFields) {
  const fieldMap = state.fieldIndex[side];
  const filterQuery = (state.filters[side] || "").trim().toLowerCase();
  const isFilterActive = Boolean(filterQuery);
  const unmatchedOnly = Boolean(state.unmatchedOnly[side]);
  const autoExpandAncestors = isFilterActive || unmatchedOnly;
  const connectedKeys = getConnectedFieldKeySet(side);
  const containerCompletionMap = buildContainerCompletionMap(orderedFields, connectedKeys);
  const matchOrAncestorKeys = new Set();
  const expandedContainerKeys = new Set();

  for (const field of orderedFields) {
    if (!isFieldSelectedByViewFilters(field, filterQuery, isFilterActive, unmatchedOnly, connectedKeys, containerCompletionMap)) {
      continue;
    }

    matchOrAncestorKeys.add(field.key);

    let ancestorKey = field.parentKey;

    while (ancestorKey) {
      matchOrAncestorKeys.add(ancestorKey);

      if (autoExpandAncestors) {
        const token = `${side}:${ancestorKey}`;

        if (!state.collapsedContainers.has(token)) {
          expandedContainerKeys.add(ancestorKey);
        }
      }

      ancestorKey = fieldMap.get(ancestorKey)?.parentKey || "";
    }
  }

  for (const token of state.expandedContainers) {
    if (!token.startsWith(`${side}:`)) {
      continue;
    }

    if (!state.collapsedContainers.has(token)) {
      expandedContainerKeys.add(token.slice(side.length + 1));
    }
  }

  const visibleKeys = new Set();

  for (const field of orderedFields) {
    if (!matchOrAncestorKeys.has(field.key)) {
      continue;
    }

    if (isFieldVisibleGivenAncestors(field, fieldMap, expandedContainerKeys)) {
      visibleKeys.add(field.key);
    }
  }

  return {
    isFilterActive,
    unmatchedOnly,
    visibleKeys,
    expandedContainerKeys,
    containerCompletionMap,
  };
}

function isFieldSelectedByViewFilters(
  field,
  filterQuery,
  isFilterActive,
  unmatchedOnly,
  connectedKeys,
  containerCompletionMap,
) {
  if (isFilterActive && !fieldMatchesFilter(field, filterQuery)) {
    return false;
  }

  if (!unmatchedOnly) {
    return true;
  }

  if (isFieldConnectable(field)) {
    return !connectedKeys.has(field.key);
  }

  const containerCompletion = containerCompletionMap.get(field.key);

  if (!containerCompletion || containerCompletion.total === 0) {
    return true;
  }

  return !containerCompletion.complete;
}

function buildContainerCompletionMap(orderedFields, connectedKeys) {
  const completion = new Map();

  for (const field of orderedFields) {
    if (!isContainerField(field)) {
      continue;
    }

    const descendants = orderedFields.filter(
      (candidate) => isFieldConnectable(candidate) && isDescendantFieldKey(candidate.key, field.key),
    );

    const total = descendants.length;
    const connected = descendants.filter((candidate) => connectedKeys.has(candidate.key)).length;
    const complete = total > 0 && connected === total;

    completion.set(field.key, {
      total,
      connected,
      complete,
    });
  }

  return completion;
}

function buildContainersWithUnmappedRequiredDescendants(orderedFields, connectedKeys) {
  const fieldMap = state.fieldIndex.destination;
  const containerKeys = new Set();

  for (const field of orderedFields) {
    if (!field.required || !isFieldConnectable(field) || connectedKeys.has(field.key)) {
      continue;
    }

    let ancestorKey = field.parentKey;

    while (ancestorKey) {
      const ancestor = fieldMap.get(ancestorKey);

      if (!isContainerField(ancestor)) {
        break;
      }

      const isSyntheticGrouping = ancestor.scope === "table-container" || ancestor.key === HEADER_GROUP_KEY;

      if ((!ancestor.required || ancestor.nullable) && !isSyntheticGrouping) {
        break;
      }

      containerKeys.add(ancestorKey);
      ancestorKey = ancestor?.parentKey || "";
    }
  }

  return containerKeys;
}

function buildHiddenConnectionCounts(side, visibleKeys, connectedKeys) {
  const fieldMap = state.fieldIndex[side];
  const counts = new Map();

  for (const key of connectedKeys) {
    if (visibleKeys.has(key)) {
      continue;
    }

    let ancestorKey = fieldMap.get(key)?.parentKey || "";

    while (ancestorKey) {
      if (visibleKeys.has(ancestorKey)) {
        const ancestor = fieldMap.get(ancestorKey);

        if (ancestor?.isObject || ancestor?.isArray) {
          counts.set(ancestorKey, (counts.get(ancestorKey) || 0) + 1);
        }

        break;
      }

      ancestorKey = fieldMap.get(ancestorKey)?.parentKey || "";
    }
  }

  return counts;
}

function isFieldVisibleGivenAncestors(field, fieldMap, expandedContainerKeys) {
  let ancestorKey = field.parentKey;

  while (ancestorKey) {
    if (!expandedContainerKeys.has(ancestorKey)) {
      return false;
    }

    ancestorKey = fieldMap.get(ancestorKey)?.parentKey || "";
  }

  return true;
}

function fieldMatchesFilter(field, query) {
  const haystack = [
    field.path,
    field.name,
    field.description,
    field.typeLabel,
    field.scope,
    field.example,
    (field.enumValues || []).join(" "),
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(query);
}

function isContainerField(field) {
  return Boolean(field && (field.isObject || field.isArray));
}

function isFieldConnectable(field) {
  if (!field) {
    return false;
  }

  return !isContainerField(field);
}

function renderContainerToggle(side, field, isExpanded) {
  const isContainer = field.isObject || field.isArray;

  if (!isContainer) {
    return '<span class="container-toggle-spacer" aria-hidden="true"></span>';
  }

  return `
    <button
      type="button"
      class="container-toggle ${isExpanded ? "expanded" : ""}"
      data-side="${escapeHtml(side)}"
      data-key="${escapeHtml(field.key)}"
      aria-expanded="${isExpanded ? "true" : "false"}"
      aria-label="${isExpanded ? "Collapse" : "Expand"} ${escapeHtml(field.path)}"
      title="${isExpanded ? "Collapse" : "Expand"}"
    >${isExpanded ? "▾" : "▸"}</button>
  `;
}

function getRenderedFields(side) {
  const natural = state.fields[side];
  const order = state.fieldOrder[side] || [];

  if (!order.length) {
    return natural;
  }

  const byKey = state.fieldIndex[side];
  const normalizedOrder = normalizeFieldOrderHierarchy(order, byKey);

  if (!isSameOrder(order, normalizedOrder)) {
    state.fieldOrder[side] = normalizedOrder;
  }

  return buildOrderedFieldsFromOrder(side, normalizedOrder);
}

function buildOrderedFieldsFromOrder(side, order) {
  const natural = state.fields[side];
  const byKey = state.fieldIndex[side];
  const rendered = [];
  const seen = new Set();

  for (const key of order || []) {
    const field = byKey.get(key);

    if (!field || seen.has(key)) {
      continue;
    }

    rendered.push(field);
    seen.add(key);
  }

  for (const field of natural) {
    if (!seen.has(field.key)) {
      rendered.push(field);
    }
  }

  return rendered;
}

function normalizeFieldOrderHierarchy(order, byKey) {
  const childrenByParent = new Map();
  const roots = [];

  for (const key of order) {
    const field = byKey.get(key);

    if (!field) {
      continue;
    }

    const parentKey = field.parentKey || "";

    if (parentKey && byKey.has(parentKey)) {
      if (!childrenByParent.has(parentKey)) {
        childrenByParent.set(parentKey, []);
      }

      childrenByParent.get(parentKey).push(key);
    } else {
      roots.push(key);
    }
  }

  const normalized = [];
  const seen = new Set();

  const emit = (key) => {
    if (seen.has(key) || !byKey.has(key)) {
      return;
    }

    seen.add(key);
    normalized.push(key);

    const children = childrenByParent.get(key) || [];

    for (const childKey of children) {
      emit(childKey);
    }
  };

  for (const rootKey of roots) {
    emit(rootKey);
  }

  for (const key of order) {
    emit(key);
  }

  return normalized;
}

function isSameOrder(left, right) {
  if (left.length !== right.length) {
    return false;
  }

  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) {
      return false;
    }
  }

  return true;
}

function syncFieldOrder(side) {
  const naturalKeys = state.fields[side].map((field) => field.key);
  const currentOrder = state.fieldOrder[side] || [];
  const available = new Set(naturalKeys);
  const nextOrder = [];
  const seen = new Set();

  for (const key of currentOrder) {
    if (!available.has(key) || seen.has(key)) {
      continue;
    }

    nextOrder.push(key);
    seen.add(key);
  }

  for (const key of naturalKeys) {
    if (!seen.has(key)) {
      nextOrder.push(key);
      seen.add(key);
    }
  }

  state.fieldOrder[side] = nextOrder;
}

function renderBadges(side, field, isEnumExpanded, containedConnectionCount = 0) {
  const badges = [];
  const typeLabel = String(field.typeLabel || "").trim();
  const normalizedTypeLabel = typeLabel.toLowerCase();
  const typeIsArray = normalizedTypeLabel === "array" || normalizedTypeLabel.startsWith("array:");
  const typeIsObject = normalizedTypeLabel === "object" || normalizedTypeLabel.startsWith("object:");
  const showTypeBadge = !(field.isArray && typeIsArray) && !(field.isObject && typeIsObject);

  if (field.scope === "header") {
    badges.push('<span class="badge scope">header</span>');
  }

  if (field.scope === "static") {
    badges.push('<span class="badge static">static</span>');
  }

  if (showTypeBadge) {
    badges.push(`<span class="badge type">${escapeHtml(typeLabel)}</span>`);
  }

  if (field.isArray) {
    badges.push('<span class="badge array">array</span>');
  }

  if (field.isObject) {
    badges.push('<span class="badge object">object</span>');
  }

  if (field.isEnum) {
    badges.push(`
      <button
        type="button"
        class="badge enum-pill ${isEnumExpanded ? "expanded" : ""}"
        data-side="${escapeHtml(side)}"
        data-key="${escapeHtml(field.key)}"
        aria-expanded="${isEnumExpanded ? "true" : "false"}"
      >enum (${field.enumValues.length})</button>
    `);
  }

  if (field.required) {
    badges.push('<span class="badge required">required</span>');
  }

  if (containedConnectionCount > 0) {
    badges.push(`<span class="badge contained-connection">↳ ${containedConnectionCount} mapped</span>`);
  }

  return badges.join("");
}

function renderEnumValuesPanel(side, field, isExpanded) {
  if (!field.isEnum) {
    return "";
  }

  const values = field.enumValues
    .map((value) => `<li>${escapeHtml(value)}</li>`)
    .join("");

  return `
    <div class="enum-values-panel ${isExpanded ? "expanded" : ""}" data-side="${escapeHtml(side)}" data-key="${escapeHtml(field.key)}">
      <ul>${values}</ul>
    </div>
  `;
}

function renderStaticValueEditor(field) {
  if (!field.isStatic) {
    return "";
  }

  return `
    <div class="static-value-editor">
      <span>Static value</span>
      <div class="static-value-row">
        <input
          type="text"
          class="static-value-input"
          data-static-id="${escapeHtml(field.staticId || "")}"
          value="${escapeHtml(field.staticValue || "")}"
          placeholder="Enter static string value"
        />
        <button
          type="button"
          class="ghost static-delete-btn"
          data-static-delete-id="${escapeHtml(field.staticId || "")}"
          aria-label="Delete static field ${escapeHtml(field.name)}"
        >Delete</button>
      </div>
    </div>
  `;
}

function onFilterInput(event) {
  const input = event.target;
  const side = input.id === "sourceFilter" ? "source" : "destination";
  state.filters[side] = input.value || "";
  clearCollapsedContainerOverrides(side);
  updateFilterControls();

  renderFieldColumns();
  renderConnections();
}

function onAddStaticFieldClick() {
  if (!state.specs.source) {
    showToast("Upload a source input before adding static fields.");
    return;
  }

  state.staticFieldCounter += 1;

  state.staticFields.push({
    id: generateId(),
    label: `Static ${state.staticFieldCounter}`,
    value: "",
  });

  rebuildFieldViews();
  showToast("Static source field added.");
}

function onBoardInput(event) {
  const staticValueInput = event.target.closest(".static-value-input");

  if (!staticValueInput) {
    return;
  }

  const staticId = staticValueInput.dataset.staticId;

  if (!staticId) {
    return;
  }

  const nextValue = staticValueInput.value || "";
  const staticEntry = state.staticFields.find((entry) => entry.id === staticId);

  if (!staticEntry) {
    return;
  }

  staticEntry.value = nextValue;

  const field = state.fieldIndex.source.get(`static:${staticId}`);

  if (field) {
    field.staticValue = nextValue;
    field.example = nextValue;
  }
}

function clearFilter(side) {
  state.filters[side] = "";
  clearCollapsedContainerOverrides(side);

  if (side === "source") {
    elements.sourceFilter.value = "";
  } else {
    elements.destinationFilter.value = "";
  }

  updateFilterControls();
  renderFieldColumns();
  renderConnections();
}

function toggleUnmatchedOnly(side) {
  clearCollapsedContainerOverrides(side);
  state.unmatchedOnly[side] = !state.unmatchedOnly[side];
  updateFilterControls();
  renderFieldColumns();
  renderConnections();
}

function clearCollapsedContainerOverrides(side) {
  for (const token of state.collapsedContainers) {
    if (token.startsWith(`${side}:`)) {
      state.collapsedContainers.delete(token);
    }
  }
}

function updateFilterControls() {
  updateFilterControl("source");
  updateFilterControl("destination");
}

function updateFilterControl(side) {
  const isSource = side === "source";
  const input = isSource ? elements.sourceFilter : elements.destinationFilter;
  const clearBtn = isSource ? elements.sourceFilterClearBtn : elements.destinationFilterClearBtn;
  const unmatchedBtn = isSource ? elements.sourceUnmatchedBtn : elements.destinationUnmatchedBtn;
  const hasQuery = Boolean((state.filters[side] || "").trim());
  const unmatchedOnly = Boolean(state.unmatchedOnly[side]);

  if (input && input.value !== state.filters[side]) {
    input.value = state.filters[side];
  }

  if (clearBtn) {
    clearBtn.disabled = !hasQuery;
  }

  if (unmatchedBtn) {
    unmatchedBtn.classList.toggle("active", unmatchedOnly);
    unmatchedBtn.setAttribute("aria-pressed", unmatchedOnly ? "true" : "false");
  }
}

function updateStaticControls() {
  if (!elements.addStaticFieldBtn) {
    return;
  }

  const canAdd = Boolean(state.specs.source);
  elements.addStaticFieldBtn.disabled = !canAdd;
}

function onBoardClick(event) {
  const staticDeleteBtn = event.target.closest(".static-delete-btn");

  if (staticDeleteBtn) {
    const staticId = staticDeleteBtn.dataset.staticDeleteId;

    if (staticId) {
      deleteStaticField(staticId);
    }

    return;
  }

  const descriptionToggle = event.target.closest(".description-toggle");

  if (descriptionToggle) {
    const side = descriptionToggle.dataset.side;
    const key = descriptionToggle.dataset.key;

    if (side && key) {
      const token = `${side}:${key}`;

      if (state.expandedDescriptions.has(token)) {
        state.expandedDescriptions.delete(token);
      } else {
        state.expandedDescriptions.add(token);
      }

      renderFieldColumns();
      renderConnections();
    }

    return;
  }

  const containerToggle = event.target.closest(".container-toggle");

  if (containerToggle) {
    const side = containerToggle.dataset.side;
    const key = containerToggle.dataset.key;

    if (!side || !key) {
      return;
    }

    const token = `${side}:${key}`;
    const isExpanded = containerToggle.getAttribute("aria-expanded") === "true";

    if (isExpanded) {
      state.expandedContainers.delete(token);
      state.collapsedContainers.add(token);
    } else {
      state.collapsedContainers.delete(token);
      state.expandedContainers.add(token);
    }

    renderFieldColumns();
    renderConnections();
    return;
  }

  const enumPill = event.target.closest(".enum-pill");

  if (!enumPill) {
    return;
  }

  const side = enumPill.dataset.side;
  const key = enumPill.dataset.key;

  if (!side || !key) {
    return;
  }

  const token = `${side}:${key}`;

  if (state.expandedEnums.has(token)) {
    state.expandedEnums.delete(token);
  } else {
    state.expandedEnums.add(token);
  }

  renderFieldColumns();
  renderConnections();
}

function deleteStaticField(staticId) {
  const index = state.staticFields.findIndex((entry) => entry.id === staticId);

  if (index < 0) {
    return;
  }

  const sourceKey = `static:${staticId}`;
  const removed = state.connections.filter((connection) => connection.sourceKey === sourceKey);
  state.connections = state.connections.filter((connection) => connection.sourceKey !== sourceKey);

  if (state.editingConnectionId && removed.some((connection) => connection.id === state.editingConnectionId)) {
    closeConnectionEditor();
  }

  state.staticFields.splice(index, 1);
  state.fieldOrder.source = (state.fieldOrder.source || []).filter((key) => key !== sourceKey);
  state.pendingCircleSelection = null;

  rebuildFieldViews();
  showToast(`Static field deleted (${removed.length} connection(s) removed).`);
}

function onRowHandlePointerDown(event) {
  if (event.button !== 0) {
    return;
  }

  if (
    event.target.closest(
      ".field-dot, .description-toggle, .container-toggle, .enum-pill, .enum-values-panel, .field-description-panel, .static-value-editor",
    )
  ) {
    return;
  }

  const row = event.target.closest(".field-row");
  const insideMain = event.target.closest(".field-main");

  if (!row || !insideMain) {
    return;
  }

  const side = row.dataset.side;
  const key = row.dataset.key;

  if (!side || !key) {
    return;
  }

  event.preventDefault();

  state.reorderDrag = {
    side,
    key,
    lastSwapSignature: "",
  };

  document.body.classList.add("reorder-active");
  renderFieldColumns();
  renderConnections();

  window.addEventListener("pointermove", onReorderPointerMove);
  window.addEventListener("pointerup", onReorderPointerUp, { once: true });
  window.addEventListener("pointercancel", onReorderPointerUp, { once: true });
}

function onReorderPointerMove(event) {
  if (!state.reorderDrag) {
    return;
  }

  const drag = state.reorderDrag;
  const target = document.elementFromPoint(event.clientX, event.clientY);
  const row = target?.closest?.(".field-row");

  if (!row || row.dataset.side !== drag.side) {
    return;
  }

  const targetKey = row.dataset.key;

  if (!targetKey || targetKey === drag.key) {
    return;
  }

  const rect = row.getBoundingClientRect();
  const insertAfter = event.clientY > rect.top + rect.height / 2;
  const signature = `${targetKey}:${insertAfter ? "after" : "before"}`;

  if (signature === drag.lastSwapSignature) {
    return;
  }

  const moved = moveFieldWithinOrder(drag.side, drag.key, targetKey, insertAfter);

  if (!moved) {
    return;
  }

  drag.lastSwapSignature = signature;

  renderFieldColumns();
  renderConnections();
}

function onReorderPointerUp() {
  window.removeEventListener("pointermove", onReorderPointerMove);
  window.removeEventListener("pointercancel", onReorderPointerUp);
  state.reorderDrag = null;
  document.body.classList.remove("reorder-active");
  renderFieldColumns();
  renderConnections();
}

function moveFieldWithinOrder(side, movingKey, targetKey, insertAfter) {
  syncFieldOrder(side);

  const order = [...state.fieldOrder[side]];
  const movingIndex = order.indexOf(movingKey);
  const targetIndex = order.indexOf(targetKey);
  const movingField = state.fieldIndex[side].get(movingKey);

  if (movingIndex < 0 || targetIndex < 0 || movingIndex === targetIndex) {
    return false;
  }

  if (movingField?.parentKey) {
    const containerKey = movingField.parentKey;

    if (!isDescendantFieldKey(targetKey, containerKey)) {
      return false;
    }
  }

  order.splice(movingIndex, 1);

  let nextTargetIndex = order.indexOf(targetKey);
  let insertionIndex = insertAfter ? nextTargetIndex + 1 : nextTargetIndex;

  if (insertionIndex < 0) {
    insertionIndex = order.length;
  }

  order.splice(insertionIndex, 0, movingKey);
  state.fieldOrder[side] = order;

  return true;
}

function isDescendantFieldKey(fieldKey, ancestorKey) {
  const key = String(fieldKey || "");
  const ancestor = String(ancestorKey || "");

  if (!key || !ancestor || key === ancestor) {
    return false;
  }

  return key.startsWith(`${ancestor}.`) || key.startsWith(`${ancestor}[]`);
}

function onFieldDotPointerDown(event) {
  const dot = event.target.closest(".field-dot");

  if (!dot || event.button !== 0) {
    return;
  }

  if (!(state.fields.source.length > 0 && state.fields.destination.length > 0)) {
    return;
  }

  const fromSide = dot.dataset.side;
  const fromKey = dot.dataset.key;

  if (!fromSide || !fromKey) {
    return;
  }

  event.preventDefault();

  state.drag = {
    fromSide,
    fromKey,
    moved: false,
    dragPath: null,
    highlightedRow: null,
    startClientX: event.clientX,
    startClientY: event.clientY,
    lastClientX: event.clientX,
    lastClientY: event.clientY,
    autoScrollTimer: window.setInterval(tickDragAutoScroll, 16),
  };

  window.addEventListener("pointermove", onDragPointerMove);
  window.addEventListener("pointerup", onDragPointerUp, { once: true });
  window.addEventListener("pointercancel", onDragPointerUp, { once: true });
}

function onDragPointerMove(event) {
  if (!state.drag) {
    return;
  }

  state.drag.lastClientX = event.clientX;
  state.drag.lastClientY = event.clientY;

  const distance = Math.hypot(
    event.clientX - state.drag.startClientX,
    event.clientY - state.drag.startClientY,
  );

  if (!state.drag.moved && distance < 6) {
    return;
  }

  if (!state.drag.moved) {
    state.drag.moved = true;
  }

  updateDragPathForClientPoint(event.clientX, event.clientY);
  updateDragHoverForClientPoint(event.clientX, event.clientY);
}

function tickDragAutoScroll() {
  if (!state.drag || !state.drag.moved) {
    return;
  }

  const delta = getAutoScrollDelta(state.drag.lastClientY);

  if (delta === 0) {
    return;
  }

  window.scrollBy(0, delta);
  updateDragPathForClientPoint(state.drag.lastClientX, state.drag.lastClientY);
  updateDragHoverForClientPoint(state.drag.lastClientX, state.drag.lastClientY);
}

function getAutoScrollDelta(clientY) {
  const edge = 90;
  const maxStep = 24;

  if (clientY > window.innerHeight - edge) {
    return Math.min(maxStep, Math.ceil((clientY - (window.innerHeight - edge)) / 5) + 6);
  }

  if (clientY < edge) {
    return -Math.min(maxStep, Math.ceil((edge - clientY) / 5) + 6);
  }

  return 0;
}

function updateDragPathForClientPoint(clientX, clientY) {
  if (!state.drag?.moved) {
    return;
  }

  if (!state.drag.dragPath) {
    const dragPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    dragPath.classList.add("drag-line");
    elements.connectionSvg.appendChild(dragPath);
    state.drag.dragPath = dragPath;
  }

  const startDot = findDot(state.drag.fromSide, state.drag.fromKey);

  if (!startDot) {
    return;
  }

  const start = getDotCenter(startDot);
  const end = toSvgCoordinates(clientX, clientY);
  state.drag.dragPath.setAttribute("d", buildCurvePath(start, end));
}

function updateDragHoverForClientPoint(clientX, clientY) {
  if (!state.drag?.moved) {
    return;
  }

  const target = document.elementFromPoint(clientX, clientY);
  const targetDot = target?.closest?.(".field-dot") || null;

  clearDragHighlight();

  if (!targetDot || targetDot.dataset.side === state.drag.fromSide) {
    return;
  }

  const row = targetDot.closest(".field-row");

  if (row) {
    row.classList.add("connection-hover");
    state.drag.highlightedRow = row;
  }
}

function onDragPointerUp(event) {
  window.removeEventListener("pointermove", onDragPointerMove);
  window.removeEventListener("pointercancel", onDragPointerUp);

  if (!state.drag) {
    return;
  }

  const currentDrag = state.drag;
  stopDragAutoScroll();
  clearDragHighlight();

  if (currentDrag.dragPath && currentDrag.dragPath.parentNode) {
    currentDrag.dragPath.parentNode.removeChild(currentDrag.dragPath);
  }

  state.drag = null;

  if (!currentDrag.moved) {
    handleCircleClickSelection(currentDrag.fromSide, currentDrag.fromKey);
    return;
  }

  const clientX = Number.isFinite(event.clientX) ? event.clientX : currentDrag.lastClientX;
  const clientY = Number.isFinite(event.clientY) ? event.clientY : currentDrag.lastClientY;
  const target = document.elementFromPoint(clientX, clientY);
  const targetDot = target?.closest?.(".field-dot") || null;

  if (!targetDot) {
    return;
  }

  const toSide = targetDot.dataset.side;
  const toKey = targetDot.dataset.key;

  if (!toSide || !toKey || toSide === currentDrag.fromSide) {
    return;
  }

  const created = attemptConnection(currentDrag.fromSide, currentDrag.fromKey, toSide, toKey);

  if (created && state.pendingCircleSelection) {
    state.pendingCircleSelection = null;
    renderFieldColumns();
    renderConnections();
  }
}

function stopDragAutoScroll() {
  if (!state.drag?.autoScrollTimer) {
    return;
  }

  window.clearInterval(state.drag.autoScrollTimer);
  state.drag.autoScrollTimer = null;
}

function handleCircleClickSelection(side, key) {
  const selected = state.pendingCircleSelection;

  if (!selected) {
    state.pendingCircleSelection = { side, key };
    renderFieldColumns();
    renderConnections();
    showToast("Field selected. Click a matching field on the other side.");
    return;
  }

  if (selected.side === side && selected.key === key) {
    state.pendingCircleSelection = null;
    renderFieldColumns();
    renderConnections();
    return;
  }

  if (selected.side === side) {
    state.pendingCircleSelection = { side, key };
    renderFieldColumns();
    renderConnections();
    return;
  }

  const created = attemptConnection(selected.side, selected.key, side, key);

  if (created) {
    state.pendingCircleSelection = null;
    renderFieldColumns();
    renderConnections();
  }
}

function clearDragHighlight() {
  if (state.drag?.highlightedRow) {
    state.drag.highlightedRow.classList.remove("connection-hover");
    state.drag.highlightedRow = null;
  }
}

function attemptConnection(fromSide, fromKey, toSide, toKey, options = {}) {
  const {
    silent = false,
    skipRender = false,
    presetNote = "",
    presetEnumMap = null,
    arrayContextWarning = false,
  } = options;
  const fail = (message) => {
    if (!silent) {
      showToast(message);
    }
    return false;
  };

  const sourceKey = fromSide === "source" ? fromKey : toKey;
  const destinationKey = fromSide === "destination" ? fromKey : toKey;

  const sourceField = state.fieldIndex.source.get(sourceKey);
  const destinationField = state.fieldIndex.destination.get(destinationKey);

  if (!sourceField || !destinationField) {
    return fail("Connection failed because one field is missing.");
  }

  if (!isFieldConnectable(sourceField) || !isFieldConnectable(destinationField)) {
    return fail("Container fields cannot be mapped directly. Connect their child fields instead.");
  }

  if (sourceField.isArray !== destinationField.isArray) {
    return fail("Array fields can only be mapped to array fields.");
  }

  const duplicate = state.connections.some(
    (connection) => connection.sourceKey === sourceKey && connection.destinationKey === destinationKey,
  );

  if (duplicate) {
    return fail("These fields are already connected.");
  }

  const autoNote = buildAutomaticConnectionNote(sourceKey, destinationKey);
  const enumDraft = buildEnumAutoDraft(sourceField, destinationField, presetEnumMap || {});
  const note = normalizeConnectionNote(mergeConnectionNotes(autoNote, presetNote));
  const enumMap = enumDraft.enumMap;

  const connection = {
    id: generateId(),
    sourceKey,
    destinationKey,
    note,
    enumMap,
    arrayContextWarning: Boolean(arrayContextWarning),
  };

  state.connections.push(connection);

  if (!skipRender) {
    renderFieldColumns();
    renderConnections();
    updateStatus();
  }

  if (!silent) {
    showToast("Fields connected.");
  }

  return true;
}

function mergeConnectionNotes(...parts) {
  const merged = [];
  const seen = new Set();

  for (const part of parts) {
    const normalized = String(part || "").trim();

    if (!normalized || seen.has(normalized)) {
      continue;
    }

    seen.add(normalized);
    merged.push(normalized);
  }

  return merged.join("\n\n");
}

function onAutoMatchNamesClick() {
  if (!state.fields.source.length || !state.fields.destination.length) {
    showToast("Select both source and destination entries before auto-matching.");
    return;
  }

  const candidates = collectAutoMatchCandidates();

  if (!candidates.length) {
    showToast("No eligible name-based matches found.");
    return;
  }

  let created = 0;
  let enumDrafts = 0;

  for (const candidate of candidates) {
    const draft = buildEnumAutoDraft(candidate.sourceField, candidate.destinationField);
    const isEnumDraft = isEnumMapIncomplete(candidate.sourceField, candidate.destinationField, draft.enumMap);

    const connected = attemptConnection("source", candidate.sourceField.key, "destination", candidate.destinationField.key, {
      silent: true,
      skipRender: true,
      presetEnumMap: draft.enumMap,
      arrayContextWarning: candidate.arrayContextWarning,
    });

    if (connected) {
      created += 1;
      if (isEnumDraft) {
        enumDrafts += 1;
      }
    }
  }

  if (!created) {
    showToast("No new matches were added.");
    return;
  }

  renderFieldColumns();
  renderConnections();
  updateStatus();

  if (enumDrafts > 0) {
    showToast(`Auto-matched ${created} field(s). ${enumDrafts} enum mapping(s) need review.`);
  } else {
    showToast(`Auto-matched ${created} field(s).`);
  }
}

function collectAutoMatchCandidates() {
  const sourceFields = getRenderedFields("source");
  const destinationFields = getRenderedFields("destination");
  const usedDestinationKeys = new Set(state.connections.map((connection) => connection.destinationKey));
  const candidates = [];

  for (const sourceField of sourceFields) {
    if (!isAutoMatchEligibleField(sourceField)) {
      continue;
    }

    const sourceToken = normalizeToken(sourceField.name);

    if (!sourceToken) {
      continue;
    }

    const options = destinationFields
      .filter((destinationField) => isAutoMatchCompatible(sourceField, destinationField, sourceToken, usedDestinationKeys))
      .map((destinationField) => ({
        destinationField,
        score: scoreAutoMatchCandidate(sourceField, destinationField),
        sourceInsideArray: isFieldInsideArrayContext("source", sourceField.key),
        destinationInsideArray: isFieldInsideArrayContext("destination", destinationField.key),
      }))
      .sort((left, right) => {
        if (right.score !== left.score) {
          return right.score - left.score;
        }

        const leftDepthDelta = Math.abs(sourceField.depth - left.destinationField.depth);
        const rightDepthDelta = Math.abs(sourceField.depth - right.destinationField.depth);

        if (leftDepthDelta !== rightDepthDelta) {
          return leftDepthDelta - rightDepthDelta;
        }

        return left.destinationField.path.localeCompare(right.destinationField.path);
      });

    if (!options.length) {
      continue;
    }

    const selected = options[0];
    const selectedDestination = selected.destinationField;

    candidates.push({
      sourceField,
      destinationField: selectedDestination,
      arrayContextWarning: Boolean(selected.sourceInsideArray || selected.destinationInsideArray),
    });

    usedDestinationKeys.add(selectedDestination.key);
  }

  return candidates;
}

function isAutoMatchEligibleField(field) {
  if (!field || !field.name) {
    return false;
  }

  if (field.scope === "static") {
    return false;
  }

  return isFieldConnectable(field);
}

function isAutoMatchCompatible(sourceField, destinationField, sourceToken, usedDestinationKeys) {
  if (!isAutoMatchEligibleField(destinationField)) {
    return false;
  }

  if (usedDestinationKeys.has(destinationField.key)) {
    return false;
  }

  if (!areAutoMatchScopesCompatible(sourceField.scope, destinationField.scope)) {
    return false;
  }

  if (sourceField.isArray !== destinationField.isArray) {
    return false;
  }

  if (normalizeToken(destinationField.name) !== sourceToken) {
    return false;
  }

  return true;
}

function areAutoMatchScopesCompatible(sourceScope, destinationScope) {
  if (sourceScope === destinationScope) {
    return true;
  }

  const sourceIsBodyOrHeader = sourceScope === "body" || sourceScope === "header";
  const destinationIsBodyOrHeader = destinationScope === "body" || destinationScope === "header";

  return sourceIsBodyOrHeader && destinationIsBodyOrHeader;
}

function scoreAutoMatchCandidate(sourceField, destinationField) {
  let score = 0;

  if (sourceField.type === destinationField.type) {
    score += 3;
  }

  if (sourceField.scope === destinationField.scope) {
    score += 1;
  }

  if (sourceField.required === destinationField.required) {
    score += 1;
  }

  if (sourceField.depth === destinationField.depth) {
    score += 1;
  }

  if (getPathTail(sourceField.parentKey || "") === getPathTail(destinationField.parentKey || "")) {
    score += 2;
  }

  if (sourceField.path === destinationField.path) {
    score += 3;
  }

  return score;
}

function buildEnumAutoDraft(sourceField, destinationField, presetEnumMap = {}) {
  const enumMap = buildInitialEnumMap(sourceField, destinationField, presetEnumMap);
  return { enumMap };
}

function buildInitialEnumMap(sourceField, destinationField, presetEnumMap = {}) {
  const seeded = {};

  if (!sourceField?.isEnum || !destinationField?.isEnum) {
    return seeded;
  }

  const sourceValues = new Set(sourceField.enumValues || []);
  const destinationValues = destinationField.enumValues || [];

  for (const destinationValue of destinationValues) {
    const normalizedDestination = String(destinationValue);

    if (sourceValues.has(normalizedDestination)) {
      seeded[normalizedDestination] = normalizedDestination;
    }
  }

  const sanitizedPreset = sanitizeLoadedEnumMap(presetEnumMap, sourceField, destinationField);
  return { ...seeded, ...sanitizedPreset };
}

function onAutoLayoutClick() {
  if (state.connections.length < 2) {
    showToast("At least two connections are needed to optimize crossings.");
    return;
  }

  syncFieldOrder("source");
  syncFieldOrder("destination");

  const currentSourceOrder = getRenderedFields("source").map((field) => field.key);
  const currentDestinationOrder = getRenderedFields("destination").map((field) => field.key);
  const startMetrics = computeLayoutMetrics(currentSourceOrder, currentDestinationOrder);
  const optimized = optimizeFieldOrderForCrossings(currentSourceOrder, currentDestinationOrder);

  state.fieldOrder.source = optimized.sourceOrder;
  state.fieldOrder.destination = optimized.destinationOrder;

  renderFieldColumns();
  renderConnections();

  showToast(`Crossings optimized: ${startMetrics.crossings} → ${optimized.crossings}.`);
}

function optimizeFieldOrderForCrossings(sourceOrder, destinationOrder) {
  let workingSource = normalizeFieldOrderHierarchy(sourceOrder, state.fieldIndex.source);
  let workingDestination = normalizeFieldOrderHierarchy(destinationOrder, state.fieldIndex.destination);
  const startMetrics = computeLayoutMetrics(workingSource, workingDestination);
  let best = {
    sourceOrder: [...workingSource],
    destinationOrder: [...workingDestination],
    crossings: startMetrics.crossings,
    distance: startMetrics.distance,
  };

  for (let iteration = 0; iteration < 10; iteration += 1) {
    workingSource = normalizeFieldOrderHierarchy(
      sortOrderByBarycenter(workingSource, workingDestination, "source"),
      state.fieldIndex.source,
    );
    workingDestination = normalizeFieldOrderHierarchy(
      sortOrderByBarycenter(workingDestination, workingSource, "destination"),
      state.fieldIndex.destination,
    );

    const metrics = computeLayoutMetrics(workingSource, workingDestination);
    const { crossings, distance } = metrics;

    if (crossings < best.crossings || (crossings === best.crossings && distance < best.distance)) {
      best = {
        sourceOrder: [...workingSource],
        destinationOrder: [...workingDestination],
        crossings,
        distance,
      };
    }

    if (best.crossings === 0) {
      break;
    }
  }

  return best;
}

function sortOrderByBarycenter(orderToSort, otherOrder, side) {
  const otherIndex = new Map(otherOrder.map((key, index) => [key, index]));
  const originalIndex = new Map(orderToSort.map((key, index) => [key, index]));
  const links = new Map(orderToSort.map((key) => [key, []]));

  for (const connection of state.connections) {
    const key = side === "source" ? connection.sourceKey : connection.destinationKey;
    const otherKey = side === "source" ? connection.destinationKey : connection.sourceKey;
    const linkedIndex = otherIndex.get(otherKey);

    if (linkedIndex === undefined) {
      continue;
    }

    addBarycenterLink(links, side, key, linkedIndex);
  }

  return [...orderToSort].sort((left, right) => {
    const leftLinks = links.get(left) || [];
    const rightLinks = links.get(right) || [];
    const leftHasLinks = leftLinks.length > 0;
    const rightHasLinks = rightLinks.length > 0;

    if (leftHasLinks && rightHasLinks) {
      const leftAverage = leftLinks.reduce((sum, value) => sum + value, 0) / leftLinks.length;
      const rightAverage = rightLinks.reduce((sum, value) => sum + value, 0) / rightLinks.length;

      if (leftAverage !== rightAverage) {
        return leftAverage - rightAverage;
      }
    } else if (leftHasLinks !== rightHasLinks) {
      return leftHasLinks ? -1 : 1;
    }

    return (originalIndex.get(left) || 0) - (originalIndex.get(right) || 0);
  });
}

function addBarycenterLink(links, side, key, linkedIndex) {
  const fieldMap = state.fieldIndex[side];
  let cursorKey = key;

  while (cursorKey) {
    if (links.has(cursorKey)) {
      links.get(cursorKey).push(linkedIndex);
    }

    const parentKey = fieldMap.get(cursorKey)?.parentKey || "";

    if (!parentKey || parentKey === cursorKey) {
      break;
    }

    cursorKey = parentKey;
  }
}

function computeCrossingCount(sourceOrder, destinationOrder) {
  return computeLayoutMetrics(sourceOrder, destinationOrder).crossings;
}

function computeConnectionDistance(sourceOrder, destinationOrder) {
  return computeLayoutMetrics(sourceOrder, destinationOrder).distance;
}

function computeLayoutMetrics(sourceOrder, destinationOrder) {
  const normalizedSourceOrder = normalizeFieldOrderHierarchy(sourceOrder, state.fieldIndex.source);
  const normalizedDestinationOrder = normalizeFieldOrderHierarchy(destinationOrder, state.fieldIndex.destination);
  const sourceFields = buildOrderedFieldsFromOrder("source", normalizedSourceOrder);
  const destinationFields = buildOrderedFieldsFromOrder("destination", normalizedDestinationOrder);
  const sourceVisibility = buildFieldVisibilityState("source", sourceFields);
  const destinationVisibility = buildFieldVisibilityState("destination", destinationFields);
  const sourceVisibleOrder = sourceFields
    .filter((field) => sourceVisibility.visibleKeys.has(field.key))
    .map((field) => field.key);
  const destinationVisibleOrder = destinationFields
    .filter((field) => destinationVisibility.visibleKeys.has(field.key))
    .map((field) => field.key);
  const sourceIndex = new Map(sourceVisibleOrder.map((key, index) => [key, index]));
  const destinationIndex = new Map(destinationVisibleOrder.map((key, index) => [key, index]));

  const edges = state.connections
    .map((connection) => {
      const sourceAnchorKey = resolveVisibleFieldKey("source", connection.sourceKey, sourceVisibility.visibleKeys);
      const destinationAnchorKey = resolveVisibleFieldKey(
        "destination",
        connection.destinationKey,
        destinationVisibility.visibleKeys,
      );

      return {
        source: sourceIndex.get(sourceAnchorKey),
        destination: destinationIndex.get(destinationAnchorKey),
      };
    })
    .filter((edge) => edge.source !== undefined && edge.destination !== undefined);

  let crossings = 0;

  for (let first = 0; first < edges.length; first += 1) {
    for (let second = first + 1; second < edges.length; second += 1) {
      const sourceDelta = edges[first].source - edges[second].source;
      const destinationDelta = edges[first].destination - edges[second].destination;

      if (sourceDelta * destinationDelta < 0) {
        crossings += 1;
      }
    }
  }

  const distance = edges.reduce((total, edge) => total + Math.abs(edge.source - edge.destination), 0);

  return {
    crossings,
    distance,
  };
}

async function onSaveMappingClick() {
  if (!state.specs.source || !state.specs.destination) {
    showToast("Upload both source and destination inputs before saving a mapping.");
    return;
  }

  const snapshot = buildMappingSnapshot();
  const filename = buildSnapshotFilename(snapshot);

  try {
    const result = await saveSnapshotFile(snapshot, filename);

    if (!result.saved) {
      return;
    }

    if (result.usedFallback) {
      showToast(`Save location picker unavailable. Downloaded ${result.filename || filename}.`);
      return;
    }

    showToast(`Mapping saved as ${result.filename || filename} (${snapshot.connections.length} connection(s)).`);
  } catch (_error) {
    showToast("Could not save mapping.");
  }
}

async function onSaveBundleClick() {
  const bundle = buildBundleSnapshot();
  const filename = buildBundleFilename(bundle);

  try {
    const result = await saveSnapshotFile(bundle, filename, {
      pickerId: "interfaceMapper-save-bundle",
      description: "Interface Mapper Bundle",
      extensions: [".json", ".imapbundle", ".imapbundle.json"],
      promptLabel: "bundle",
      normalizeFilename: normalizeBundleFilename,
    });

    if (!result.saved) {
      return;
    }

    if (result.usedFallback) {
      showToast(`Save location picker unavailable. Downloaded ${result.filename || filename}.`);
      return;
    }

    const containsSpecs = Boolean(state.specs.source || state.specs.destination);
    const modeLabel = containsSpecs ? "with loaded inputs" : "empty";
    showToast(`Bundle saved as ${result.filename || filename} (${modeLabel}).`);
  } catch (_error) {
    showToast("Could not save bundle.");
  }
}

async function onExportPortableClick() {
  const hasFullBundleData = Boolean(state.specs.source && state.specs.destination);
  const bundle = hasFullBundleData ? buildBundleSnapshot() : null;
  const filename = buildPortableHtmlFilename(bundle);

  try {
    const html = await buildPortableHtmlDocument(bundle);
    const result = await savePortableHtmlFile(html, filename);

    if (!result.saved) {
      return;
    }

    if (result.usedFallback) {
      showToast(`Save location picker unavailable. Downloaded ${result.filename || filename}.`);
      return;
    }

    const modeLabel = hasFullBundleData
      ? "with embedded source/destination inputs and mappings"
      : "without embedded source/destination inputs or mappings";
    showToast(`Portable HTML saved as ${result.filename || filename} (${modeLabel}).`);
  } catch (error) {
    if (window.location?.protocol === "file:" && !isCurrentDocumentPortableRuntime()) {
      showToast("Portable export from file:// needs a local server. Use python3 -m http.server or the CLI builder.");
      return;
    }

    showToast(`Could not export portable HTML: ${error?.message || "Unknown error."}`);
  }
}

function onClearAllClick() {
  const confirmed = window.confirm("Clear all loaded source/destination inputs, mappings, static fields, and filters?");

  if (!confirmed) {
    return;
  }

  state.specs.source = null;
  state.specs.destination = null;
  state.specFiles.source = "";
  state.specFiles.destination = "";
  state.specKinds.source = "";
  state.specKinds.destination = "";
  state.operations.source = [];
  state.operations.destination = [];
  state.selected.sourceOpId = "";
  state.selected.sourceOpIds = [];
  state.selected.destinationOpId = "";
  state.selected.destinationOpIds = [];
  state.selected.mode = "request";
  state.staticFields = [];
  state.staticFieldCounter = 0;
  state.filters.source = "";
  state.filters.destination = "";
  state.unmatchedOnly.source = false;
  state.unmatchedOnly.destination = false;
  state.expandedDescriptions.clear();
  state.expandedEnums.clear();
  state.expandedContainers.clear();
  state.collapsedContainers.clear();
  state.pendingCircleSelection = null;
  state.connections = [];
  state.fieldOrder.source = [];
  state.fieldOrder.destination = [];
  state.fieldIndex.source = new Map();
  state.fieldIndex.destination = new Map();
  state.fields.source = [];
  state.fields.destination = [];
  state.extractionErrors.source = "";
  state.extractionErrors.destination = "";
  state.editingConnectionId = "";

  elements.sourceFile.value = "";
  elements.destinationFile.value = "";
  elements.mappingMode.value = "request";
  elements.mappingFileInput.value = "";
  elements.bundleFileInput.value = "";
  elements.sourceFileMeta.textContent = "No file selected";
  elements.destinationFileMeta.textContent = "No file selected";
  elements.sourceFilter.value = "";
  elements.destinationFilter.value = "";

  syncSpecKindSelects();
  updateSideTypeUi("source");
  updateSideTypeUi("destination");
  syncMappingModeControl();
  resetEndpointSelector("source", buildUploadPlaceholderText("source", getSelectedSpecKind("source")));
  resetEndpointSelector("destination", buildUploadPlaceholderText("destination", getSelectedSpecKind("destination")));
  closeConnectionEditor();
  rebuildFieldViews();
  updateFilterControls();
  updateStaticControls();
  showToast("Cleared all loaded data.");
}

function updatePortableExportAvailability() {
  const isFileProtocol = window.location?.protocol === "file:";
  const canUsePortableExport = !isFileProtocol || isCurrentDocumentPortableRuntime();

  elements.exportPortableBtn.disabled = !canUsePortableExport;
  elements.exportPortableBtn.title = canUsePortableExport
    ? "Export a single-file portable HTML."
    : "Unavailable on file:// for split app. Run on http://localhost or use the CLI builder.";
}

async function onMappingFileSelected(event) {
  const file = event.target.files?.[0];

  if (!file) {
    return;
  }

  try {
    if (!state.specs.source || !state.specs.destination) {
      throw new Error("Upload both source and destination inputs first.");
    }

    const raw = await file.text();
    const snapshot = parseMappingSnapshot(raw);
    const result = applyMappingSnapshot(snapshot);

    if (result.warnings.length) {
      console.warn("Mapping load warnings:", result.warnings);
    }

    const warningSuffix = result.warnings.length ? ` ${result.warnings[0]}` : "";
    showToast(`Loaded ${result.restored} mapping(s), skipped ${result.skipped}.${warningSuffix}`);
    offerMappingDriftReportDownload(result, "mapping snapshot");
  } catch (error) {
    showToast(`Could not load mapping: ${error?.message || "Invalid file."}`);
  } finally {
    event.target.value = "";
  }
}

async function onBundleFileSelected(event) {
  const file = event.target.files?.[0];

  if (!file) {
    return;
  }

  try {
    const raw = await file.text();
    const bundle = parseBundleSnapshot(raw);
    const result = applyBundleSnapshot(bundle);

    if (result.warnings.length) {
      console.warn("Bundle load warnings:", result.warnings);
    }

    const warningSuffix = result.warnings.length ? ` ${result.warnings[0]}` : "";
    showToast(`Bundle loaded. Restored ${result.restored} mapping(s), skipped ${result.skipped}.${warningSuffix}`);
    offerMappingDriftReportDownload(result, "bundle snapshot");
  } catch (error) {
    showToast(`Could not load bundle: ${error?.message || "Invalid file."}`);
  } finally {
    event.target.value = "";
  }
}

function tryApplyPreloadedBundle() {
  const preloadedBundle = window.__IMAP_PRELOADED_BUNDLE;

  if (!preloadedBundle || typeof preloadedBundle !== "object") {
    return;
  }

  window.__IMAP_PRELOADED_BUNDLE = null;

  try {
    const bundle = parseBundleSnapshot(JSON.stringify(preloadedBundle));
    const result = applyBundleSnapshot(bundle);

    if (result.warnings.length) {
      console.warn("Preloaded bundle warnings:", result.warnings);
    }

    const warningSuffix = result.warnings.length ? ` ${result.warnings[0]}` : "";
    showToast(`Preloaded bundle loaded. Restored ${result.restored} mapping(s), skipped ${result.skipped}.${warningSuffix}`);
    offerMappingDriftReportDownload(result, "preloaded bundle", { promptDownload: false });
  } catch (error) {
    console.warn("Could not apply preloaded bundle:", error);
  }
}

function offerMappingDriftReportDownload(result, loadLabel, options = {}) {
  const promptDownload = options.promptDownload !== false;
  const drift = result?.drift;

  if (!drift?.hasDrift) {
    return;
  }

  const summary = `Mapping drift detected: ${drift.restoredRemapped} remapped, ${drift.skipped} skipped.`;
  showToast(summary);
  console.warn("Mapping drift report:", drift);

  if (!promptDownload) {
    return;
  }

  const confirmed = window.confirm(`${summary}\n\nDo you want to download the drift report as a .txt file?`);

  if (!confirmed) {
    return;
  }

  const filename = buildMappingDriftFilename(loadLabel);
  const content = buildMappingDriftReportText(drift, loadLabel);
  downloadFileContent(content, filename, "text/plain;charset=utf-8");
  showToast(`Drift report downloaded: ${filename}`);
}

function buildMappingDriftFilename(loadLabel) {
  const raw = new Date().toISOString().replace(/[:.]/g, "-");
  const normalizedLabel = String(loadLabel || "snapshot")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const suffix = normalizedLabel || "snapshot";
  return `interfaceMapper-drift-${suffix}-${raw}.txt`;
}

function buildMappingDriftReportText(drift, loadLabel) {
  const lines = [];
  const total = Number(drift?.total || 0);
  const restored = Number(drift?.restored || 0);
  const restoredExact = Number(drift?.restoredExact || 0);
  const restoredRemapped = Number(drift?.restoredRemapped || 0);
  const skipped = Number(drift?.skipped || 0);
  const entries = Array.isArray(drift?.entries) ? drift.entries : [];

  lines.push("interfaceMapper Mapping Drift Report");
  lines.push(`Load context: ${loadLabel}`);
  lines.push(`Generated at: ${new Date().toISOString()}`);
  lines.push("");
  lines.push("Summary");
  lines.push(`- Total snapshot connections: ${total}`);
  lines.push(`- Restored connections: ${restored}`);
  lines.push(`- Restored exact-key: ${restoredExact}`);
  lines.push(`- Restored remapped: ${restoredRemapped}`);
  lines.push(`- Skipped: ${skipped}`);
  lines.push("");

  if (!entries.length) {
    lines.push("No remapped or skipped entries were recorded.");
    return lines.join("\n");
  }

  lines.push("Details");

  for (const entry of entries) {
    const source = entry?.source || {};
    const destination = entry?.destination || {};
    lines.push(
      `#${entry.index} ${String(entry.status || "unknown").toUpperCase()}: ${entry.reason || "No reason provided."}`,
    );
    lines.push(
      `  Source: saved="${source.saved || "(unknown)"}", resolved="${source.resolved || "(unresolved)"}", match=${source.matchType || "unknown"}${typeof source.score === "number" ? `, score=${source.score}` : ""}`,
    );
    lines.push(
      `  Destination: saved="${destination.saved || "(unknown)"}", resolved="${destination.resolved || "(unresolved)"}", match=${destination.matchType || "unknown"}${typeof destination.score === "number" ? `, score=${destination.score}` : ""}`,
    );
  }

  return lines.join("\n");
}

function buildMappingSnapshot() {
  const snapshotConnections = state.connections
    .map((connection) => toConnectionSnapshot(connection))
    .filter(Boolean);

  return {
    format: SNAPSHOT_MAPPING_FORMAT,
    version: 1,
    createdAt: new Date().toISOString(),
    mode: state.selected.mode,
    source: buildOperationSnapshot("source"),
    destination: buildOperationSnapshot("destination"),
    fieldOrder: {
      source: [...(state.fieldOrder.source || [])],
      destination: [...(state.fieldOrder.destination || [])],
    },
    staticFields: state.staticFields.map((entry) => ({
      id: String(entry.id || ""),
      label: String(entry.label || "").trim(),
      value: String(entry.value || ""),
    })),
    connections: snapshotConnections,
  };
}

function buildBundleSnapshot() {
  return {
    format: SNAPSHOT_BUNDLE_FORMAT,
    version: 1,
    createdAt: new Date().toISOString(),
    source: {
      name: state.specFiles.source || buildDefaultSpecFilename("source", getSelectedSpecKind("source")),
      kind: getSelectedSpecKind("source"),
      spec: state.specs.source,
    },
    destination: {
      name: state.specFiles.destination || buildDefaultSpecFilename("destination", getSelectedSpecKind("destination")),
      kind: getSelectedSpecKind("destination"),
      spec: state.specs.destination,
    },
    mapping: buildMappingSnapshot(),
  };
}

function buildOperationSnapshot(side) {
  const specSummary = buildSpecSummary(state.specs[side]);
  const selectedIds = getSelectedOperationIds(side);
  const operations = state.operations[side].filter((item) => selectedIds.includes(item.id));
  const primary = operations[0] || null;

  return {
    operationId: primary?.id || "",
    operationIds: operations.map((item) => item.id),
    method: primary?.method || "",
    path: primary?.path || "",
    paths: operations.map((item) => item.path),
    fieldFingerprint: buildFieldFingerprint(side),
    spec: specSummary,
  };
}

function buildFieldFingerprint(side) {
  const lines = state.fields[side]
    .map((field) => {
      const staticValue = field.scope === "static" ? String(field.example || "") : "";
      return `${field.key}|${field.scope}|${field.type}|${field.required ? "1" : "0"}|${field.isArray ? "1" : "0"}|${staticValue}`;
    })
    .sort();

  return hashString(lines.join("\n"));
}

function buildSpecSummary(spec) {
  if (!spec || typeof spec !== "object") {
    return null;
  }

  const specKind = getSpecKindForSpec(spec);

  if (specKind === SPEC_KIND_OPENAPI) {
    const endpoints = collectOpenApiOperations(spec);
    const schemas = Object.keys(spec.components?.schemas || {}).sort();
    const seed = [
      spec.openapi || spec.swagger || "",
      spec.info?.title || "",
      spec.info?.version || "",
      endpoints.map((item) => `${String(item.method || "").toUpperCase()} ${item.path || ""}`).sort().join("|"),
      schemas.join("|"),
    ].join("||");

    return {
      title: spec.info?.title || "",
      version: spec.info?.version || "",
      entryCount: endpoints.length,
      schemaCount: schemas.length,
      signature: hashString(seed),
    };
  }

  if (specKind === SPEC_KIND_ASYNCAPI) {
    const messages = collectAsyncApiMessages(spec);
    const schemas = Object.keys(spec.components?.schemas || {}).sort();
    const seed = [
      spec.asyncapi || "",
      spec.info?.title || "",
      spec.info?.version || "",
      messages.map((item) => item.path).sort().join("|"),
      schemas.join("|"),
    ].join("||");

    return {
      title: spec.info?.title || "",
      version: spec.info?.version || "",
      entryCount: messages.length,
      schemaCount: schemas.length,
      signature: hashString(seed),
    };
  }

  if (specKind === SPEC_KIND_AVRO) {
    const entries = collectAvroSchemas(spec);
    const namedTypes = Object.keys(spec.namedTypes || {}).sort();
    const seed = [
      readAvroDocumentTitle(spec),
      entries.map((item) => item.path).join("|"),
      namedTypes.join("|"),
    ].join("||");

    return {
      title: readAvroDocumentTitle(spec),
      version: "",
      entryCount: entries.length,
      schemaCount: namedTypes.length,
      signature: hashString(seed),
    };
  }

  if (specKind === SPEC_KIND_SWIFT_MX) {
    const messages = collectSwiftMxMessages(spec);
    const seed = [
      spec.title || "",
      spec.namespace || "",
      messages.map((item) => `${item.path}:${item.swiftMessageCode || ""}`).join("|"),
    ].join("||");

    return {
      title: spec.title || "SWIFT MX",
      version: getSwiftMxMessageCodeFromNamespace(spec.namespace || ""),
      entryCount: messages.length,
      schemaCount: messages.length,
      signature: hashString(seed),
    };
  }

  if (specKind === SPEC_KIND_SQL_DDL) {
    const tables = Array.isArray(spec.tables) ? spec.tables : [];
    const seed = tables
      .map((table) => {
        const tableName = table.schema ? `${table.schema}.${table.name}` : table.name;
        const columns = (table.columns || []).map((column) => `${column.name}:${column.type}`).join(",");
        return `${tableName}|${columns}`;
      })
      .sort()
      .join("||");

    return {
      title: "SQL Schema",
      version: "",
      entryCount: tables.length,
      schemaCount: tables.length,
      signature: hashString(seed),
    };
  }

  if (specKind === SPEC_KIND_FIX44) {
    const messages = collectFixMessages(spec);
    const components = Object.keys(spec.components || {}).sort();
    const fields = Object.keys(spec.fieldDefinitions || {}).sort();
    const seed = [
      spec.version || [spec.major, spec.minor].filter(Boolean).join("."),
      messages.map((item) => `${item.path}:${item.msgtype || ""}`).join("|"),
      components.join("|"),
      fields.join("|"),
    ].join("||");

    return {
      title: spec.title || "FIX Dictionary",
      version: spec.version || [spec.major, spec.minor].filter(Boolean).join("."),
      entryCount: messages.length,
      schemaCount: components.length + fields.length,
      signature: hashString(seed),
    };
  }

  return {
    title: "",
    version: "",
    entryCount: 0,
    schemaCount: 0,
    signature: hashString(JSON.stringify(spec)),
  };
}

function hashString(value) {
  const input = String(value || "");
  let hash = 2166136261;

  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(16).padStart(8, "0");
}

function toConnectionSnapshot(connection) {
  const sourceField = state.fieldIndex.source.get(connection.sourceKey);
  const destinationField = state.fieldIndex.destination.get(connection.destinationKey);

  if (!sourceField || !destinationField) {
    return null;
  }

  return {
    source: toFieldSnapshotReference(sourceField),
    destination: toFieldSnapshotReference(destinationField),
    note: connection.note || "",
    enumMap: { ...(connection.enumMap || {}) },
    arrayContextWarning: Boolean(connection.arrayContextWarning),
  };
}

function toFieldSnapshotReference(field) {
  return {
    key: field.key,
    path: field.path,
    pathTail: getPathTail(field.path),
    parentKey: field.parentKey || "",
    parentTail: getPathTail(field.parentKey || ""),
    name: field.name,
    scope: field.scope || "body",
    type: field.type,
    isArray: Boolean(field.isArray),
    isObject: Boolean(field.isObject),
    depth: field.depth,
  };
}

function getPathTail(path) {
  const value = String(path || "");

  if (!value) {
    return "";
  }

  const parts = value.split(".");
  return parts[parts.length - 1];
}

function buildSnapshotFilename(snapshot) {
  const raw = snapshot.createdAt || new Date().toISOString();
  const safeDate = raw.replace(/[:.]/g, "-");
  return `interfaceMapper-mapping-${safeDate}.imapmap.json`;
}

function buildBundleFilename(bundle) {
  const raw = bundle.createdAt || new Date().toISOString();
  const safeDate = raw.replace(/[:.]/g, "-");
  return `interfaceMapper-bundle-${safeDate}.imapbundle.json`;
}

function buildPortableHtmlFilename(bundle) {
  const raw = bundle?.createdAt || new Date().toISOString();
  const safeDate = raw.replace(/[:.]/g, "-");
  return `interfaceMapper-portable-${safeDate}.html`;
}

async function buildPortableHtmlDocument(bundle) {
  try {
    const [indexHtml, cssText, parserJs, appJs] = await Promise.all([
      fetchTextAsset("./interfaceMapper.html"),
      fetchTextAsset("./styles.css"),
      fetchTextAsset("./yaml-local-parser.js"),
      fetchTextAsset("./interfaceMapper.js"),
    ]);
    const withoutBootstrap = removeBootstrapLoaderFromHtml(indexHtml);
    const withInlineCss = inlineStylesheetInHtml(withoutBootstrap, cssText);

    return injectPortableRuntimeIntoHtml(withInlineCss, bundle, parserJs, appJs);
  } catch (error) {
    if (isCurrentDocumentPortableRuntime()) {
      return buildPortableHtmlFromCurrentDocument(bundle);
    }

    throw error;
  }
}

async function fetchTextAsset(assetPath) {
  let response;

  try {
    response = await fetch(assetPath, { cache: "no-store" });
  } catch (_error) {
    throw new Error(`Could not fetch ${assetPath}. Run from a local server or use the script-based exporter.`);
  }

  if (!response.ok) {
    throw new Error(`Could not fetch ${assetPath} (${response.status}).`);
  }

  return response.text();
}

function removeBootstrapLoaderFromHtml(indexHtml) {
  const pattern = /<script>\s*\(function bootstrapApp\(\)[\s\S]*?<\/script>\s*/m;
  const next = String(indexHtml || "").replace(pattern, "");

  if (next === indexHtml) {
    throw new Error("Could not prepare HTML template.");
  }

  return next;
}

function inlineStylesheetInHtml(indexHtml, cssText) {
  const linkPattern = /<link\s+rel="stylesheet"\s+href="\.\/styles\.css"\s*\/?>/m;
  const next = String(indexHtml || "").replace(linkPattern, `<style>\n${cssText}\n    </style>`);

  if (next === indexHtml) {
    throw new Error("Could not inline styles.");
  }

  return next;
}

function injectPortableRuntimeIntoHtml(indexHtml, bundle, parserJs, appJs) {
  const bundleLiteral = JSON.stringify(bundle || null);
  const runtime = [
    "    <script>",
    `      window.__IMAP_PRELOADED_BUNDLE = ${escapeInlineScriptText(bundleLiteral)};`,
    "      window.__IMAP_IS_PORTABLE_RUNTIME = true;",
    "    </script>",
    "    <script>",
    escapeInlineScriptText(parserJs),
    "    </script>",
    "    <script>",
    escapeInlineScriptText(appJs),
    "    </script>",
  ].join("\n");

  if (!String(indexHtml || "").includes("</body>")) {
    throw new Error("Could not inject runtime scripts.");
  }

  return indexHtml.replace("</body>", `${runtime}\n  </body>`);
}

function escapeInlineScriptText(text) {
  return String(text || "").replace(/<\/script/gi, "<\\/script");
}

function buildPortableHtmlFromCurrentDocument(bundle) {
  const doc = document.implementation.createHTMLDocument(document.title || "Interface Mapper");
  doc.documentElement.innerHTML = document.documentElement.innerHTML;
  const scripts = Array.from(doc.querySelectorAll("script"));
  const preloadScript = scripts.find((script) => script.textContent.includes("window.__IMAP_PRELOADED_BUNDLE"));

  if (!preloadScript) {
    throw new Error("Could not update embedded bundle in current document.");
  }

  const bundleLiteral = JSON.stringify(bundle || null);
  preloadScript.textContent = [
    `window.__IMAP_PRELOADED_BUNDLE = ${escapeInlineScriptText(bundleLiteral)};`,
    "window.__IMAP_IS_PORTABLE_RUNTIME = true;",
  ].join("\n");

  return `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`;
}

function isCurrentDocumentPortableRuntime() {
  if (window.__IMAP_IS_PORTABLE_RUNTIME) {
    return true;
  }

  const scripts = Array.from(document.querySelectorAll("script"));
  return scripts.some((script) => script.textContent.includes("window.__IMAP_PRELOADED_BUNDLE"));
}

async function savePortableHtmlFile(content, filename) {
  const savePicker = getSaveFilePicker();

  if (savePicker) {
    try {
      const handle = await savePicker({
        id: "interfaceMapper-save-portable-html",
        suggestedName: filename,
        types: [
          {
            description: "Interface Mapper Portable HTML",
            accept: {
              "text/html": [".html"],
            },
          },
        ],
      });

      const writable = await handle.createWritable();
      await writable.write(new Blob([content], { type: "text/html;charset=utf-8" }));
      await writable.close();

      return { saved: true, usedFallback: false, filename: handle.name || filename };
    } catch (error) {
      if (error?.name === "AbortError") {
        return { saved: false, usedFallback: false };
      }

      console.warn("Save picker failed, falling back to download:", error);
    }
  }

  const fallbackFilename = requestFallbackFilename(filename, "portable HTML", normalizeHtmlFilename);

  if (!fallbackFilename) {
    return { saved: false, usedFallback: true };
  }

  downloadFileContent(content, fallbackFilename, "text/html;charset=utf-8");
  return { saved: true, usedFallback: true, filename: fallbackFilename };
}

async function saveSnapshotFile(snapshot, filename, options = {}) {
  const pickerId = String(options.pickerId || "interfaceMapper-save-mapping");
  const description = String(options.description || "Interface Mapper Mapping");
  const extensions = Array.isArray(options.extensions) && options.extensions.length
    ? options.extensions
    : [".json", ".imapmap", ".imapmap.json"];
  const promptLabel = String(options.promptLabel || "mapping");
  const normalizeFilename = typeof options.normalizeFilename === "function"
    ? options.normalizeFilename
    : normalizeSnapshotFilename;
  const content = JSON.stringify(snapshot, null, 2);
  const savePicker = getSaveFilePicker();

  if (savePicker) {
    try {
      const handle = await savePicker({
        id: pickerId,
        suggestedName: filename,
        types: [
          {
            description,
            accept: {
              "application/json": extensions,
            },
          },
        ],
      });

      const writable = await handle.createWritable();
      await writable.write(content);
      await writable.close();

      return { saved: true, usedFallback: false, filename: handle.name || filename };
    } catch (error) {
      if (error?.name === "AbortError") {
        return { saved: false, usedFallback: false };
      }

      console.warn("Save picker failed, falling back to download:", error);
    }
  }

  const fallbackFilename = requestFallbackFilename(filename, promptLabel, normalizeFilename);

  if (!fallbackFilename) {
    return { saved: false, usedFallback: true };
  }

  downloadSnapshotFileContent(content, fallbackFilename);
  return { saved: true, usedFallback: true, filename: fallbackFilename };
}

function downloadSnapshotFileContent(content, filename) {
  downloadFileContent(content, filename, "application/json");
}

function downloadFileContent(content, filename, contentType = "application/octet-stream") {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function getSaveFilePicker() {
  if (typeof window.showSaveFilePicker === "function") {
    return window.showSaveFilePicker.bind(window);
  }

  try {
    if (window.top && typeof window.top.showSaveFilePicker === "function") {
      return window.top.showSaveFilePicker.bind(window.top);
    }
  } catch (_error) {
    // Ignore cross-origin top window access issues and use fallback.
  }

  return null;
}

function requestFallbackFilename(defaultFilename, fileLabel = "mapping", normalizeFilename = normalizeSnapshotFilename) {
  const input = window.prompt(`Enter a file name for this ${fileLabel}:`, defaultFilename);

  if (input === null) {
    return "";
  }

  return normalizeFilename(input, defaultFilename);
}

function normalizeSnapshotFilename(input, fallback) {
  const trimmed = String(input || "").trim();

  if (!trimmed) {
    return fallback;
  }

  const sanitized = trimmed.replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim();

  if (!sanitized) {
    return fallback;
  }

  if (/\.json$/i.test(sanitized) || /\.imapmap$/i.test(sanitized)) {
    return sanitized;
  }

  return `${sanitized}.imapmap.json`;
}

function normalizeBundleFilename(input, fallback) {
  const trimmed = String(input || "").trim();

  if (!trimmed) {
    return fallback;
  }

  const sanitized = trimmed.replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim();

  if (!sanitized) {
    return fallback;
  }

  if (/\.json$/i.test(sanitized) || /\.imapbundle$/i.test(sanitized)) {
    return sanitized;
  }

  return `${sanitized}.imapbundle.json`;
}

function normalizeHtmlFilename(input, fallback) {
  const trimmed = String(input || "").trim();

  if (!trimmed) {
    return fallback;
  }

  const sanitized = trimmed.replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim();

  if (!sanitized) {
    return fallback;
  }

  if (/\.html?$/i.test(sanitized)) {
    return sanitized;
  }

  return `${sanitized}.html`;
}

function parseMappingSnapshot(raw) {
  let parsed;

  try {
    parsed = JSON.parse(raw);
  } catch (_error) {
    throw new Error("File is not valid JSON.");
  }

  return validateMappingSnapshotObject(parsed);
}

function validateMappingSnapshotObject(parsed) {
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Snapshot content is invalid.");
  }

  if (parsed.format !== SNAPSHOT_MAPPING_FORMAT || parsed.version !== 1) {
    throw new Error("Unsupported snapshot format.");
  }

  const normalized = {
    ...parsed,
  };

  if (!Array.isArray(normalized.connections)) {
    normalized.connections = [];
  }

  if (!Array.isArray(normalized.staticFields)) {
    normalized.staticFields = [];
  }

  if (!normalized.fieldOrder || typeof normalized.fieldOrder !== "object") {
    normalized.fieldOrder = {
      source: [],
      destination: [],
    };
  }

  return normalized;
}

function parseBundleSnapshot(raw) {
  let parsed;

  try {
    parsed = JSON.parse(raw);
  } catch (_error) {
    throw new Error("File is not valid JSON.");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Bundle content is invalid.");
  }

  if (parsed.format !== SNAPSHOT_BUNDLE_FORMAT || parsed.version !== 1) {
    throw new Error("Unsupported bundle format.");
  }

  const sourceSpec = parsed.source?.spec ? validateBundleSpecObject(parsed.source.spec, "source") : null;
  const destinationSpec = parsed.destination?.spec ? validateBundleSpecObject(parsed.destination.spec, "destination") : null;
  const mapping = parsed.mapping ? validateMappingSnapshotObject(parsed.mapping) : null;
  const sourceKind = sourceSpec ? getSpecKindForSpec(sourceSpec) : normalizeSpecKind(parsed.source?.kind);
  const destinationKind = destinationSpec ? getSpecKindForSpec(destinationSpec) : normalizeSpecKind(parsed.destination?.kind);

  return {
    format: parsed.format,
    version: parsed.version,
    createdAt: parsed.createdAt || "",
    source: {
      name: String(parsed.source?.name || (sourceSpec ? buildDefaultSpecFilename("source", sourceKind) : "")),
      kind: sourceKind || "",
      spec: sourceSpec,
    },
    destination: {
      name: String(parsed.destination?.name || (destinationSpec ? buildDefaultSpecFilename("destination", destinationKind) : "")),
      kind: destinationKind || "",
      spec: destinationSpec,
    },
    mapping,
  };
}

function validateBundleSpecObject(spec, side) {
  if (!spec || typeof spec !== "object") {
    throw new Error(`${capitalize(side)} bundle spec is invalid.`);
  }

  const specKind = getSpecKindForSpec(spec);
  const validators = {
    [SPEC_KIND_OPENAPI]: validateOpenApiObject,
    [SPEC_KIND_ASYNCAPI]: validateAsyncApiObject,
    [SPEC_KIND_AVRO]: validateAvroSchemaObject,
    [SPEC_KIND_SWIFT_MX]: validateSwiftMxSchemaObject,
    [SPEC_KIND_SQL_DDL]: validateSqlSchemaObject,
    [SPEC_KIND_FIX44]: validateFixSchemaObject,
  };
  const validate = validators[specKind];

  if (validate) {
    return validate(spec);
  }

  throw new Error(`${capitalize(side)} bundle spec type is not supported.`);
}

function applyBundleSnapshot(bundle) {
  const warnings = [];

  // Bundle loading restores specs from JSON payload, not from the visible file pickers.
  // Keep upload inputs empty so they do not display unrelated file names.
  elements.sourceFile.value = "";
  elements.destinationFile.value = "";

  state.specs.source = bundle.source.spec || null;
  state.specs.destination = bundle.destination.spec || null;
  state.specKinds.source = state.specs.source
    ? getSpecKindForSpec(state.specs.source)
    : (normalizeSpecKind(bundle.source.kind) || "");
  state.specKinds.destination = state.specs.destination
    ? getSpecKindForSpec(state.specs.destination)
    : (normalizeSpecKind(bundle.destination.kind) || "");
  state.specFiles.source = state.specs.source
    ? (bundle.source.name || buildDefaultSpecFilename("source", state.specKinds.source))
    : "";
  state.specFiles.destination = state.specs.destination
    ? (bundle.destination.name || buildDefaultSpecFilename("destination", state.specKinds.destination))
    : "";
  state.operations.source = state.specs.source ? collectOperationsForSide(state.specs.source) : [];
  state.operations.destination = state.specs.destination ? collectOperationsForSide(state.specs.destination) : [];

  syncSpecKindSelects();
  updateSideTypeUi("source");
  updateSideTypeUi("destination");
  syncMappingModeControl();

  if (state.specs.source) {
    updateFileMeta("source", state.specFiles.source, state.specs.source);
    populateEndpointSelector("source");
  } else {
    elements.sourceFileMeta.textContent = "No file selected";
    resetEndpointSelector("source", buildUploadPlaceholderText("source", getSelectedSpecKind("source")));
  }

  if (state.specs.destination) {
    updateFileMeta("destination", state.specFiles.destination, state.specs.destination);
    populateEndpointSelector("destination");
  } else {
    elements.destinationFileMeta.textContent = "No file selected";
    resetEndpointSelector("destination", buildUploadPlaceholderText("destination", getSelectedSpecKind("destination")));
  }

  if (bundle.mapping && state.specs.source && state.specs.destination) {
    return applyMappingSnapshot(bundle.mapping);
  }

  if (bundle.mapping && (!state.specs.source || !state.specs.destination)) {
    warnings.push("Mapping snapshot was skipped because both source and destination inputs are required.");
  } else if (!bundle.mapping) {
    warnings.push("No mapping snapshot was found in this bundle.");
  }

  clearConnections();
  rebuildFieldViews();

  return {
    restored: 0,
    skipped: 0,
    warnings,
  };
}

function sanitizeStaticFieldEntries(entries) {
  if (!Array.isArray(entries)) {
    return [];
  }

  const seen = new Set();
  const sanitized = [];

  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index];

    if (!entry || typeof entry !== "object") {
      continue;
    }

    const id = String(entry.id || "").trim() || `loaded_static_${index + 1}`;

    if (seen.has(id)) {
      continue;
    }

    seen.add(id);
    sanitized.push({
      id,
      label: String(entry.label || `Static ${sanitized.length + 1}`).trim() || `Static ${sanitized.length + 1}`,
      value: String(entry.value || ""),
    });
  }

  return sanitized;
}

function applyMappingSnapshot(snapshot) {
  const warnings = [];
  const drift = {
    total: Array.isArray(snapshot.connections) ? snapshot.connections.length : 0,
    restored: 0,
    restoredExact: 0,
    restoredRemapped: 0,
    skipped: 0,
    hasDrift: false,
    entries: [],
  };

  state.staticFields = sanitizeStaticFieldEntries(snapshot.staticFields);
  state.staticFieldCounter = Math.max(state.staticFieldCounter, state.staticFields.length);

  const requestedMode = snapshot.mode === "response" ? "response" : "request";
  state.selected.mode = requestedMode;
  syncMappingModeControl();

  if (requestedMode === "response" && state.selected.mode !== "response") {
    warnings.push("Snapshot requested response mapping mode, but response mode is unavailable for current inputs.");
  }

  const sourceOperationIds = resolveOperationIdsFromSnapshot("source", snapshot.source);
  const destinationOperationIds = resolveOperationIdsFromSnapshot("destination", snapshot.destination);
  const sourceSelectionLabel = sideAllowsMultiSelection("source")
    ? getOperationLabelPlural(getSelectedSpecKind("source"))
    : getOperationLabelSingular(getSelectedSpecKind("source"));
  const destinationSelectionLabel = sideAllowsMultiSelection("destination")
    ? getOperationLabelPlural(getSelectedSpecKind("destination"))
    : getOperationLabelSingular(getSelectedSpecKind("destination"));
  const sourceVerb = sideAllowsMultiSelection("source") ? "were" : "was";
  const destinationVerb = sideAllowsMultiSelection("destination") ? "were" : "was";

  if (sourceOperationIds.length) {
    setSelectedOperationIds("source", sourceOperationIds, { syncElement: true });
  } else {
    warnings.push(`Source ${sourceSelectionLabel} from snapshot ${sourceVerb} not found; keeping current source selection.`);
  }

  if (destinationOperationIds.length) {
    setSelectedOperationIds("destination", destinationOperationIds, { syncElement: true });
  } else {
    warnings.push(`Destination ${destinationSelectionLabel} from snapshot ${destinationVerb} not found; keeping current destination selection.`);
  }

  clearConnections();
  rebuildFieldViews();

  const sourceCurrentSpecSignature = buildSpecSummary(state.specs.source)?.signature;
  const destinationCurrentSpecSignature = buildSpecSummary(state.specs.destination)?.signature;

  if (snapshot.source?.spec?.signature && sourceCurrentSpecSignature
    && snapshot.source.spec.signature !== sourceCurrentSpecSignature) {
    warnings.push("Source specification changed since snapshot.");
  }

  if (snapshot.destination?.spec?.signature && destinationCurrentSpecSignature
    && snapshot.destination.spec.signature !== destinationCurrentSpecSignature) {
    warnings.push("Destination specification changed since snapshot.");
  }

  if (snapshot.source?.fieldFingerprint && snapshot.source.fieldFingerprint !== buildFieldFingerprint("source")) {
    warnings.push("Source selection schema changed since snapshot.");
  }

  if (snapshot.destination?.fieldFingerprint && snapshot.destination.fieldFingerprint !== buildFieldFingerprint("destination")) {
    warnings.push("Destination selection schema changed since snapshot.");
  }

  restoreFieldOrderFromSnapshot("source", snapshot.fieldOrder?.source);
  restoreFieldOrderFromSnapshot("destination", snapshot.fieldOrder?.destination);

  const restored = [];
  const pairSet = new Set();
  let skipped = 0;

  for (let index = 0; index < snapshot.connections.length; index += 1) {
    const entry = snapshot.connections[index];
    const sourceMatch = resolveSavedFieldReference("source", entry?.source);
    const destinationMatch = resolveSavedFieldReference("destination", entry?.destination);
    const sourceKey = sourceMatch.key;
    const destinationKey = destinationMatch.key;

    if (!sourceKey || !destinationKey) {
      skipped += 1;
      trackMappingDriftEntry(drift, index, "skipped", buildResolutionFailureReason(sourceMatch, destinationMatch), sourceMatch, destinationMatch);
      continue;
    }

    const pair = `${sourceKey}:::${destinationKey}`;

    if (pairSet.has(pair)) {
      skipped += 1;
      trackMappingDriftEntry(
        drift,
        index,
        "skipped",
        "Connection collapsed into a duplicate source-destination pair after reconciliation.",
        sourceMatch,
        destinationMatch,
      );
      continue;
    }

    const sourceField = state.fieldIndex.source.get(sourceKey);
    const destinationField = state.fieldIndex.destination.get(destinationKey);

    if (!sourceField
      || !destinationField
      || !isFieldConnectable(sourceField)
      || !isFieldConnectable(destinationField)
      || sourceField.isArray !== destinationField.isArray) {
      skipped += 1;
      trackMappingDriftEntry(drift, index, "skipped", "Matched fields are incompatible for connection.", sourceMatch, destinationMatch);
      continue;
    }

    const sourceRemapped = sourceMatch.matchType !== "exact-key";
    const destinationRemapped = destinationMatch.matchType !== "exact-key";

    if (sourceRemapped || destinationRemapped) {
      trackMappingDriftEntry(
        drift,
        index,
        "remapped",
        "Connection was restored using heuristic field matching.",
        sourceMatch,
        destinationMatch,
      );
      drift.restoredRemapped += 1;
    } else {
      drift.restoredExact += 1;
    }

    restored.push({
      id: generateId(),
      sourceKey,
      destinationKey,
      note: normalizeConnectionNote(typeof entry.note === "string" ? entry.note : ""),
      enumMap: sanitizeLoadedEnumMap(entry.enumMap, sourceField, destinationField),
      arrayContextWarning: Boolean(entry.arrayContextWarning),
    });
    pairSet.add(pair);
  }

  state.connections = restored;
  state.pendingCircleSelection = null;
  drift.restored = restored.length;
  drift.skipped = skipped;
  drift.hasDrift = drift.restoredRemapped > 0 || drift.skipped > 0;

  if (drift.hasDrift) {
    warnings.push(`Mapping drift detected: ${drift.restoredRemapped} remapped, ${drift.skipped} skipped.`);
  }

  renderFieldColumns();
  renderConnections();
  updateStatus();

  return {
    restored: restored.length,
    skipped,
    warnings,
    drift,
  };
}

function resolveOperationIdsFromSnapshot(side, snapshotOperation) {
  const operations = state.operations[side] || [];

  if (!operations.length) {
    return [];
  }

  const operationIdsFromSnapshot = Array.isArray(snapshotOperation?.operationIds)
    ? snapshotOperation.operationIds
    : [];
  const singleOperationId = snapshotOperation?.operationId ? [snapshotOperation.operationId] : [];
  const requestedIds = [...operationIdsFromSnapshot, ...singleOperationId];
  const resolvedFromIds = normalizeOperationIds(requestedIds, operations, false);

  if (resolvedFromIds.length) {
    return sideAllowsMultiSelection(side) ? resolvedFromIds : [resolvedFromIds[0]];
  }

  const paths = Array.isArray(snapshotOperation?.paths)
    ? snapshotOperation.paths
    : (snapshotOperation?.path ? [snapshotOperation.path] : []);
  const fromPaths = [];
  const seen = new Set();

  for (const path of paths) {
    for (const operation of operations) {
      if (operation.path === path && !seen.has(operation.id)) {
        seen.add(operation.id);
        fromPaths.push(operation.id);
      }
    }
  }

  if (fromPaths.length) {
    return sideAllowsMultiSelection(side) ? fromPaths : [fromPaths[0]];
  }

  const currentSelection = getSelectedOperationIds(side);
  const normalizedCurrent = normalizeOperationIds(currentSelection, operations, false);

  if (normalizedCurrent.length) {
    return sideAllowsMultiSelection(side) ? normalizedCurrent : [normalizedCurrent[0]];
  }

  return operations[0] ? [operations[0].id] : [];
}

function restoreFieldOrderFromSnapshot(side, order) {
  if (!Array.isArray(order)) {
    return;
  }

  state.fieldOrder[side] = order.filter((key) => state.fieldIndex[side].has(key));
  syncFieldOrder(side);
}

function resolveSavedFieldReference(side, reference) {
  const savedLabel = buildSavedFieldReferenceLabel(reference);

  if (!reference || typeof reference !== "object") {
    return {
      key: "",
      matchType: "unresolved",
      reason: "Saved field reference is invalid.",
      savedLabel,
      resolvedLabel: "",
    };
  }

  if (reference.key && state.fieldIndex[side].has(reference.key)) {
    const resolvedLabel = getCurrentFieldLabel(side, reference.key);
    return {
      key: reference.key,
      matchType: "exact-key",
      score: 12,
      reason: "Matched using saved field key.",
      savedLabel,
      resolvedLabel,
    };
  }

  const fields = state.fields[side] || [];

  if (!fields.length) {
    return {
      key: "",
      matchType: "unresolved",
      reason: `No ${side} fields are available for matching.`,
      savedLabel,
      resolvedLabel: "",
    };
  }

  const scored = fields
    .map((field) => ({
      key: field.key,
      score: scoreFieldCandidate(field, reference),
      path: field.path,
    }))
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score);

  if (!scored.length) {
    return {
      key: "",
      matchType: "unresolved",
      reason: "No candidate fields matched the saved reference.",
      savedLabel,
      resolvedLabel: "",
    };
  }

  const best = scored[0];
  const second = scored[1];

  if (best.score < 6) {
    return {
      key: "",
      matchType: "unresolved",
      score: best.score,
      reason: `Best candidate score (${best.score}) is below threshold (6).`,
      savedLabel,
      resolvedLabel: best.path || "",
    };
  }

  if (second && second.score === best.score) {
    return {
      key: "",
      matchType: "unresolved",
      score: best.score,
      reason: `Multiple candidate fields tied at score ${best.score}.`,
      savedLabel,
      resolvedLabel: "",
    };
  }

  const resolvedLabel = getCurrentFieldLabel(side, best.key);
  return {
    key: best.key,
    matchType: "heuristic",
    score: best.score,
    reason: `Matched heuristically with score ${best.score}.`,
    savedLabel,
    resolvedLabel,
  };
}

function trackMappingDriftEntry(drift, index, status, reason, sourceMatch, destinationMatch) {
  if (!drift || !Array.isArray(drift.entries)) {
    return;
  }

  drift.entries.push({
    index: Number(index) + 1,
    status,
    reason,
    source: toDriftSideSnapshot(sourceMatch),
    destination: toDriftSideSnapshot(destinationMatch),
  });
}

function toDriftSideSnapshot(match) {
  return {
    saved: match?.savedLabel || "",
    resolved: match?.resolvedLabel || "",
    matchType: match?.matchType || "unresolved",
    score: typeof match?.score === "number" ? match.score : undefined,
    reason: match?.reason || "",
  };
}

function buildResolutionFailureReason(sourceMatch, destinationMatch) {
  const sourceFailed = !sourceMatch?.key;
  const destinationFailed = !destinationMatch?.key;

  if (sourceFailed && destinationFailed) {
    return `Source unresolved (${sourceMatch?.reason || "unknown"}) and destination unresolved (${destinationMatch?.reason || "unknown"}).`;
  }

  if (sourceFailed) {
    return `Source unresolved: ${sourceMatch?.reason || "unknown"}.`;
  }

  return `Destination unresolved: ${destinationMatch?.reason || "unknown"}.`;
}

function buildSavedFieldReferenceLabel(reference) {
  if (!reference || typeof reference !== "object") {
    return "(invalid reference)";
  }

  const path = String(reference.path || "").trim();

  if (path) {
    return path;
  }

  const name = String(reference.name || "").trim();

  if (name) {
    return name;
  }

  const key = String(reference.key || "").trim();

  if (key) {
    return key;
  }

  return "(unknown field)";
}

function getCurrentFieldLabel(side, key) {
  const field = state.fieldIndex[side]?.get(key);

  if (!field) {
    return "";
  }

  return String(field.path || field.name || key);
}

function scoreFieldCandidate(field, reference) {
  let score = 0;

  if (reference.key && field.key === reference.key) {
    score += 12;
  }

  if (reference.path && field.path === reference.path) {
    score += 8;
  }

  if (reference.pathTail && getPathTail(field.path) === reference.pathTail) {
    score += 3;
  }

  if (reference.parentTail && getPathTail(field.parentKey || "") === reference.parentTail) {
    score += 2;
  }

  if (reference.scope && field.scope === reference.scope) {
    score += 3;
  }

  if (reference.type && field.type === reference.type) {
    score += 3;
  }

  if (typeof reference.isArray === "boolean" && field.isArray === reference.isArray) {
    score += 2;
  }

  if (typeof reference.isObject === "boolean" && field.isObject === reference.isObject) {
    score += 1;
  }

  if (typeof reference.depth === "number" && field.depth === reference.depth) {
    score += 1;
  }

  if (normalizeToken(reference.name) && normalizeToken(field.name) === normalizeToken(reference.name)) {
    score += 3;
  }

  return score;
}

function normalizeToken(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function sanitizeLoadedEnumMap(enumMap, sourceField, destinationField) {
  const nextMap = {};

  if (!sourceField?.isEnum || !destinationField?.isEnum || !enumMap || typeof enumMap !== "object") {
    return nextMap;
  }

  const sourceValues = new Set(sourceField.enumValues || []);
  const destinationValues = new Set(destinationField.enumValues || []);

  for (const [sourceValue, destinationValue] of Object.entries(enumMap)) {
    if (sourceValues.has(sourceValue) && destinationValues.has(String(destinationValue))) {
      nextMap[sourceValue] = String(destinationValue);
    }
  }

  return nextMap;
}

function renderConnections() {
  const existingLines = elements.connectionSvg.querySelectorAll(".connection-line");
  const existingTags = elements.connectionSvg.querySelectorAll(".connection-note-tag");
  const sourceVisibility = buildFieldVisibilityState("source", getRenderedFields("source"));
  const destinationVisibility = buildFieldVisibilityState("destination", getRenderedFields("destination"));

  for (const line of existingLines) {
    line.remove();
  }

  for (const tag of existingTags) {
    tag.remove();
  }

  for (const connection of state.connections) {
    const normalizedNote = normalizeConnectionNote(connection.note);

    if (normalizedNote !== (connection.note || "")) {
      connection.note = normalizedNote;
    }

    const sourceAnchor = resolveConnectionAnchor("source", connection.sourceKey, sourceVisibility.visibleKeys);
    const destinationAnchor = resolveConnectionAnchor("destination", connection.destinationKey, destinationVisibility.visibleKeys);
    const sourceField = state.fieldIndex.source.get(connection.sourceKey);
    const destinationField = state.fieldIndex.destination.get(connection.destinationKey);

    if (!sourceAnchor || !destinationAnchor || !sourceField || !destinationField) {
      continue;
    }

    const sourcePoint = getAnchorPoint(sourceAnchor);
    const destinationPoint = getAnchorPoint(destinationAnchor);

    if (!sourcePoint || !destinationPoint) {
      continue;
    }

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.classList.add("connection-line");

    if (state.editingConnectionId === connection.id) {
      path.classList.add("selected");
    }

    if (sourceAnchor.isIndirect || destinationAnchor.isIndirect) {
      path.classList.add("indirect");
    }

    if (connection.note && connection.note.trim()) {
      path.classList.add("has-note");
    }

    const isIncomplete = isEnumConnectionIncomplete(connection, sourceField, destinationField);

    if (isIncomplete) {
      path.classList.add("incomplete");
    } else if (connection.arrayContextWarning) {
      path.classList.add("array-warning");
    }

    path.dataset.connectionId = connection.id;
    path.setAttribute("d", buildCurvePath(sourcePoint, destinationPoint));

    elements.connectionSvg.appendChild(path);

    if (connection.note && connection.note.trim()) {
      const tag = buildConnectionNoteTag(connection.id, sourcePoint, destinationPoint);
      elements.connectionSvg.appendChild(tag);
    }
  }
}

function resolveConnectionAnchor(side, key, visibleKeys) {
  const visibleKey = resolveVisibleFieldKey(side, key, visibleKeys);

  if (!visibleKey) {
    return null;
  }

  const dot = findDot(side, visibleKey);

  if (dot) {
    return {
      kind: "dot",
      side,
      element: dot,
      isIndirect: visibleKey !== key,
    };
  }

  if (visibleKey === key) {
    return null;
  }

  const row = findFieldRow(side, visibleKey);

  if (!row) {
    return null;
  }

  return {
    kind: "row",
    side,
    element: row,
    isIndirect: true,
  };
}

function resolveVisibleFieldKey(side, key, visibleKeys) {
  if (visibleKeys.has(key)) {
    return key;
  }

  const fieldMap = state.fieldIndex[side];
  let ancestorKey = fieldMap.get(key)?.parentKey || "";

  while (ancestorKey) {
    if (visibleKeys.has(ancestorKey)) {
      return ancestorKey;
    }

    ancestorKey = fieldMap.get(ancestorKey)?.parentKey || "";
  }

  return "";
}

function onConnectionPathClick(event) {
  const path = event.target.closest(".connection-line, .connection-note-tag");

  if (!path) {
    return;
  }

  const connectionId = path.dataset.connectionId;

  if (!connectionId) {
    return;
  }

  openConnectionEditor(connectionId);
}

function buildConnectionNoteTag(connectionId, sourcePoint, destinationPoint) {
  const midPoint = computeCurveMidpoint(sourcePoint, destinationPoint);
  const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
  group.classList.add("connection-note-tag");
  group.dataset.connectionId = connectionId;
  group.setAttribute("aria-label", "Connection has a note");

  const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
  title.textContent = "Connection has a note";

  const width = 36;
  const height = 16;
  const x = midPoint.x - width / 2;
  const y = midPoint.y - 20;

  const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  rect.setAttribute("x", String(x));
  rect.setAttribute("y", String(y));
  rect.setAttribute("width", String(width));
  rect.setAttribute("height", String(height));
  rect.setAttribute("rx", "8");

  const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
  text.setAttribute("x", String(midPoint.x));
  text.setAttribute("y", String(y + 11));
  text.setAttribute("text-anchor", "middle");
  text.textContent = "Note";

  group.appendChild(title);
  group.appendChild(rect);
  group.appendChild(text);
  return group;
}

function openConnectionEditor(connectionId) {
  const connection = state.connections.find((item) => item.id === connectionId);

  if (!connection) {
    return;
  }

  const sourceField = state.fieldIndex.source.get(connection.sourceKey);
  const destinationField = state.fieldIndex.destination.get(connection.destinationKey);

  if (!sourceField || !destinationField) {
    return;
  }

  state.editingConnectionId = connectionId;
  const sanitizedNote = normalizeConnectionNote(connection.note || "");

  if (sanitizedNote !== (connection.note || "")) {
    connection.note = sanitizedNote;
  }

  elements.connectionEditor.classList.remove("hidden");
  elements.connectionEditor.setAttribute("aria-hidden", "false");
  elements.connectionComment.value = sanitizedNote;
  elements.editorConnectionLabel.textContent = `${sourceField.path} → ${destinationField.path}`;

  const bothEnums = sourceField.isEnum && destinationField.isEnum;

  elements.enumEditorSection.classList.toggle("hidden", !bothEnums);

  if (bothEnums) {
    renderEnumMappingEditor(connection, sourceField, destinationField);
  } else {
    elements.enumMappingTableContainer.innerHTML = "";
  }

  renderConnections();
}

function closeConnectionEditor() {
  state.editingConnectionId = "";
  elements.connectionEditor.classList.add("hidden");
  elements.connectionEditor.setAttribute("aria-hidden", "true");
  elements.connectionComment.value = "";
  elements.enumMappingTableContainer.innerHTML = "";

  renderConnections();
}

function renderEnumMappingEditor(connection, sourceField, destinationField) {
  const rows = sourceField.enumValues
    .map((sourceValue) => {
      const selectedValue = connection.enumMap[sourceValue] || "";
      const options = ["<option value=\"\">Select destination value</option>"];

      for (const destinationValue of destinationField.enumValues) {
        const selected = selectedValue === destinationValue ? "selected" : "";
        options.push(`<option value="${escapeHtml(destinationValue)}" ${selected}>${escapeHtml(destinationValue)}</option>`);
      }

      return `
        <tr>
          <td>${escapeHtml(sourceValue)}</td>
          <td>
            <select data-source-enum="${escapeHtml(sourceValue)}">
              ${options.join("")}
            </select>
          </td>
        </tr>
      `;
    })
    .join("");

  elements.enumMappingTableContainer.innerHTML = `
    <table class="enum-mapping-table">
      <thead>
        <tr>
          <th>Source Value</th>
          <th>Destination Value</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function saveConnectionEdits() {
  const connection = state.connections.find((item) => item.id === state.editingConnectionId);

  if (!connection) {
    return;
  }

  connection.note = normalizeConnectionNote(elements.connectionComment.value);

  const sourceField = state.fieldIndex.source.get(connection.sourceKey);
  const destinationField = state.fieldIndex.destination.get(connection.destinationKey);

  connection.enumMap = {};

  if (sourceField?.isEnum && destinationField?.isEnum) {
    const selects = elements.enumMappingTableContainer.querySelectorAll("select[data-source-enum]");

    for (const select of selects) {
      const sourceEnum = select.dataset.sourceEnum;
      const destinationEnum = select.value;

      if (sourceEnum && destinationEnum) {
        connection.enumMap[sourceEnum] = destinationEnum;
      }
    }
  }

  closeConnectionEditor();
  showToast("Connection details saved.");
}

function deleteEditingConnection() {
  const connectionId = state.editingConnectionId;

  if (!connectionId) {
    return;
  }

  state.connections = state.connections.filter((item) => item.id !== connectionId);

  closeConnectionEditor();
  renderFieldColumns();
  renderConnections();
  updateStatus();

  showToast("Connection deleted.");
}

async function openConfluenceExportWindow() {
  if (!state.specs.source || !state.specs.destination) {
    showToast("Upload source and destination inputs before exporting.");
    return;
  }

  const exportOptions = await requestConfluenceExportOptions();

  if (!exportOptions) {
    return;
  }

  const popup = window.open("", "_blank");

  if (!popup) {
    showToast("Pop-up blocked. Allow pop-ups to export.");
    return;
  }

  const tableHtml = buildConfluenceTableHtml(exportOptions);
  const wikiMarkup = buildConfluenceWikiMarkup(exportOptions);

  popup.document.open();
  popup.document.write(buildConfluenceExportDocument(tableHtml, wikiMarkup, exportOptions));
  popup.document.close();
}

function requestConfluenceExportOptions() {
  if (!elements.confluenceExportModal) {
    return Promise.resolve({
      sourceScope: state.confluenceExportScopes.source || "mapped",
      destinationScope: state.confluenceExportScopes.destination || "mapped",
    });
  }

  if (state.confluenceExportModalResolver) {
    resolveConfluenceExportModal(null);
  }

  syncConfluenceExportScopeInputs();
  elements.confluenceExportModal.classList.remove("hidden");
  elements.confluenceExportModal.setAttribute("aria-hidden", "false");
  elements.confluenceExportModal.tabIndex = -1;
  elements.confluenceExportModal.focus();

  return new Promise((resolve) => {
    state.confluenceExportModalResolver = resolve;
  });
}

function syncConfluenceExportScopeInputs() {
  const sourceScope = state.confluenceExportScopes.source === "all" ? "all" : "mapped";
  const destinationScope = state.confluenceExportScopes.destination === "all" ? "all" : "mapped";

  if (elements.sourceExportMapped) {
    elements.sourceExportMapped.checked = sourceScope === "mapped";
  }
  if (elements.sourceExportAll) {
    elements.sourceExportAll.checked = sourceScope === "all";
  }
  if (elements.destinationExportMapped) {
    elements.destinationExportMapped.checked = destinationScope === "mapped";
  }
  if (elements.destinationExportAll) {
    elements.destinationExportAll.checked = destinationScope === "all";
  }
}

function closeConfluenceExportModal() {
  if (!elements.confluenceExportModal) {
    return;
  }

  elements.confluenceExportModal.classList.add("hidden");
  elements.confluenceExportModal.setAttribute("aria-hidden", "true");
}

function resolveConfluenceExportModal(result) {
  const resolver = state.confluenceExportModalResolver;
  state.confluenceExportModalResolver = null;
  closeConfluenceExportModal();

  if (resolver) {
    resolver(result);
  }

  if (elements.exportConfluenceBtn) {
    elements.exportConfluenceBtn.focus();
  }
}

function onConfluenceExportModalConfirm() {
  const sourceScope = elements.sourceExportAll?.checked ? "all" : "mapped";
  const destinationScope = elements.destinationExportAll?.checked ? "all" : "mapped";
  const result = { sourceScope, destinationScope };
  state.confluenceExportScopes = {
    source: sourceScope,
    destination: destinationScope,
  };
  resolveConfluenceExportModal(result);
}

function onConfluenceExportModalCancel() {
  resolveConfluenceExportModal(null);
}

function onConfluenceExportModalBackdropClick(event) {
  if (event.target === elements.confluenceExportModal) {
    onConfluenceExportModalCancel();
  }
}

function onConfluenceExportModalKeyDown(event) {
  if (event.key === "Escape") {
    event.preventDefault();
    onConfluenceExportModalCancel();
    return;
  }

  if (event.key === "Enter" && event.target?.tagName !== "TEXTAREA") {
    event.preventDefault();
    onConfluenceExportModalConfirm();
    return;
  }

  if (event.key === "Tab") {
    trapConfluenceModalFocus(event);
  }
}

function trapConfluenceModalFocus(event) {
  if (!elements.confluenceExportModal || elements.confluenceExportModal.classList.contains("hidden")) {
    return;
  }

  const focusable = elements.confluenceExportModal.querySelectorAll(
    'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
  );

  if (!focusable.length) {
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
    return;
  }

  if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function formatConfluenceExportScopeText(options) {
  const sourceScopeLabel = options?.sourceScope === "all" ? "all source fields" : "mapped source fields only";
  const destinationScopeLabel = options?.destinationScope === "all"
    ? "all destination fields"
    : "mapped destination fields only (+ mandatory unmapped)";
  return `Scope: Source = ${sourceScopeLabel} | Destination = ${destinationScopeLabel}`;
}

function buildConfluenceExportDocument(tableHtml, wikiMarkup, exportOptions) {
  const scopeText = formatConfluenceExportScopeText(exportOptions);
  const wikiMarkupLiteral = escapeInlineScriptText(JSON.stringify(wikiMarkup || ""));
  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Confluence Export</title>
        <style>
          :root {
            color-scheme: light;
          }

          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            font-family: "Segoe UI", Arial, sans-serif;
            color: #102022;
            background: #f4f8f7;
          }

          main {
            width: min(1220px, 96vw);
            margin: 24px auto 36px;
            background: #ffffff;
            border: 1px solid #d4e2df;
            border-radius: 14px;
            box-shadow: 0 14px 36px rgba(16, 37, 44, 0.12);
            padding: 18px;
          }

          .toolbar {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 14px;
            flex-wrap: wrap;
          }

          .toolbar h1 {
            margin: 0 auto 0 0;
            font-size: 1.15rem;
            color: #174248;
          }

          button {
            border: none;
            border-radius: 999px;
            background: #1f8f7c;
            color: #ffffff;
            font-weight: 700;
            padding: 10px 14px;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            cursor: pointer;
          }

          button:hover {
            background: #177565;
          }

          .btn-icon {
            width: 14px;
            min-width: 14px;
            height: 14px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
          }

          .btn-icon svg {
            width: 14px;
            height: 14px;
            fill: none;
            stroke: currentColor;
            stroke-width: 1.9;
            stroke-linecap: round;
            stroke-linejoin: round;
          }

          .hint {
            margin: 0 0 12px;
            font-size: 0.8rem;
            color: #33535a;
          }

          .scope {
            margin: 0 0 12px;
            font-size: 0.8rem;
            color: #8a2e2e;
            font-weight: 700;
          }

          .table-wrap {
            overflow: auto;
            border: 1px solid #d9e6e3;
            border-radius: 10px;
            background: #fbfdfd;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.82rem;
          }

          th,
          td {
            border: 1px solid #d4e2df;
            padding: 7px;
            vertical-align: top;
            text-align: left;
          }

          th {
            background: #e7f1ef;
          }

          .nested-enum-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 6px;
          }

          .nested-enum-table th,
          .nested-enum-table td {
            font-size: 0.74rem;
            border: 1px solid #c7d7d4;
            background: #f5fbf9;
            padding: 4px;
          }

          .table-section {
            margin-bottom: 16px;
          }

          .table-section:last-child {
            margin-bottom: 0;
          }

          .section-heading {
            margin: 0 0 8px;
            color: #174248;
            font-size: 0.94rem;
          }

          .markdown-code {
            margin: 6px 0;
            padding: 7px 9px;
            border-radius: 8px;
            border: 1px solid #d4e2df;
            background: #f3f8f7;
            white-space: pre-wrap;
            font-family: "SFMono-Regular", Menlo, Consolas, monospace;
            font-size: 0.76rem;
          }

          .action-toast {
            position: fixed;
            z-index: 1000;
            max-width: 320px;
            padding: 8px 10px;
            border-radius: 10px;
            border: 1px solid #c9d8d4;
            background: #ffffff;
            color: #17363a;
            box-shadow: 0 8px 18px rgba(16, 37, 44, 0.18);
            font-size: 0.78rem;
            line-height: 1.35;
            opacity: 0;
            transform: translateY(6px);
            transition: opacity 180ms ease, transform 180ms ease;
            pointer-events: none;
          }

          .action-toast.visible {
            opacity: 1;
            transform: translateY(0);
          }
        </style>
      </head>
      <body>
        <main>
          <div class="toolbar">
            <h1>Confluence Export</h1>
            <button id="copyHtmlBtn" type="button">
              <span class="btn-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <path d="M15 3h6v6" />
                  <path d="M10 14 21 3" />
                </svg>
              </span>
              <span>Copy HTML</span>
            </button>
            <button id="copyWikiMarkupBtn" type="button">
              <span class="btn-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M8 7h8" />
                  <path d="M8 12h8" />
                  <path d="M8 17h6" />
                  <path d="M5 3h14a2 2 0 0 1 2 2v14" />
                  <path d="M3 7v12a2 2 0 0 0 2 2h12" />
                </svg>
              </span>
              <span>Copy Wiki Markup</span>
            </button>
          </div>
          <p class="hint">
            Paste HTML directly in Confluence, or paste Wiki Markup in the <em>Insert Markup</em> macro.
          </p>
          <p class="scope">${escapeHtml(scopeText)}</p>
          <div id="exportTableContainer" class="table-wrap">
            ${tableHtml}
          </div>
        </main>
        <script>
          (function () {
            const copyHtmlButton = document.getElementById("copyHtmlBtn");
            const copyWikiMarkupButton = document.getElementById("copyWikiMarkupBtn");
            const tableContainer = document.getElementById("exportTableContainer");
            const wikiMarkupText = ${wikiMarkupLiteral};

            function htmlToPlainText(html) {
              const temp = document.createElement("div");
              temp.innerHTML = html;
              return temp.innerText;
            }

            function fallbackCopy(text) {
              const temporary = document.createElement("textarea");
              temporary.value = text;
              temporary.style.position = "fixed";
              temporary.style.opacity = "0";
              document.body.appendChild(temporary);
              temporary.select();
              document.execCommand("copy");
              document.body.removeChild(temporary);
            }

            function showButtonToast(message, button) {
              const toast = document.createElement("div");
              toast.className = "action-toast";
              toast.textContent = message;
              document.body.appendChild(toast);
              const rect = button.getBoundingClientRect();
              const toastRect = toast.getBoundingClientRect();
              const left = Math.max(8, Math.min(window.innerWidth - toastRect.width - 8, rect.left + (rect.width / 2) - (toastRect.width / 2)));
              const top = Math.min(window.innerHeight - toastRect.height - 8, rect.bottom + 8);

              toast.style.left = left + "px";
              toast.style.top = top + "px";

              window.requestAnimationFrame(() => {
                toast.classList.add("visible");
              });

              window.setTimeout(() => {
                toast.classList.remove("visible");
                window.setTimeout(() => {
                  toast.remove();
                }, 220);
              }, 5000);
            }

            function copyBySelectingTableContainer() {
              if (typeof document.execCommand !== "function") {
                return false;
              }

              const selection = window.getSelection && window.getSelection();

              if (!selection) {
                return false;
              }

              const range = document.createRange();
              range.selectNodeContents(tableContainer);
              selection.removeAllRanges();
              selection.addRange(range);

              let copied = false;

              try {
                copied = document.execCommand("copy");
              } catch (_error) {
                copied = false;
              }

              selection.removeAllRanges();
              return copied;
            }

            async function copyHtmlToClipboard() {
              const html = tableContainer.innerHTML;
              const plainText = htmlToPlainText(html);

              try {
                if (copyBySelectingTableContainer()) {
                  showButtonToast("HTML copied to clipboard.", copyHtmlButton);
                  return;
                }

                if (navigator.clipboard && window.ClipboardItem) {
                  const item = new ClipboardItem({
                    "text/html": new Blob([html], { type: "text/html" }),
                    "text/plain": new Blob([plainText], { type: "text/plain" }),
                  });
                  await navigator.clipboard.write([item]);
                } else if (navigator.clipboard && navigator.clipboard.writeText) {
                  await navigator.clipboard.writeText(html);
                } else {
                  fallbackCopy(html);
                }

                showButtonToast("HTML copied to clipboard.", copyHtmlButton);
              } catch (_error) {
                fallbackCopy(html);
                showButtonToast("HTML copied using fallback mode.", copyHtmlButton);
              }
            }

            async function copyWikiMarkup() {
              try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                  await navigator.clipboard.writeText(wikiMarkupText);
                } else {
                  fallbackCopy(wikiMarkupText);
                }

                showButtonToast("Wiki markup copied to clipboard.", copyWikiMarkupButton);
              } catch (_error) {
                fallbackCopy(wikiMarkupText);
                showButtonToast("Wiki markup copied using fallback mode.", copyWikiMarkupButton);
              }
            }

            copyHtmlButton.addEventListener("click", copyHtmlToClipboard);
            copyWikiMarkupButton.addEventListener("click", copyWikiMarkup);
          })();
        </script>
      </body>
    </html>
  `;
}

function collectExportConnectionRecords() {
  return state.connections
    .map((connection) => {
      const sourceField = state.fieldIndex.source.get(connection.sourceKey);
      const destinationField = state.fieldIndex.destination.get(connection.destinationKey);

      if (!sourceField || !destinationField) {
        return null;
      }

      return {
        connection,
        sourceField,
        destinationField,
      };
    })
    .filter(Boolean);
}

function getDestinationTableInfoForField(field) {
  if (!field) {
    return { key: "unknown", label: "Unknown table", containerField: null };
  }

  const destinationIndex = state.fieldIndex.destination;
  let cursor = field;

  while (cursor) {
    if (cursor.scope === "table-container") {
      return {
        key: cursor.key,
        label: cursor.path || cursor.name || "Unknown table",
        containerField: cursor,
      };
    }

    cursor = cursor.parentKey ? destinationIndex.get(cursor.parentKey) : null;
  }

  return {
    key: "default-table",
    label: "Destination",
    containerField: null,
  };
}

function getDestinationPathRelativeToTable(field, tableLabel) {
  const fullPath = String(field?.path || "");
  const prefix = `${String(tableLabel || "").trim()}.`;

  if (prefix !== "." && fullPath.startsWith(prefix)) {
    return fullPath.slice(prefix.length);
  }

  return fullPath;
}

function collectConfluenceExportRows(options = {}) {
  const includeAllSource = options.sourceScope === "all";
  const includeAllDestination = options.destinationScope === "all";
  const mappedRecords = collectExportConnectionRecords();
  const sourceOrder = new Map(
    getRenderedFields("source")
      .filter((field) => isFieldConnectable(field))
      .map((field, index) => [field.key, index]),
  );
  const destinationOrder = new Map(
    getRenderedFields("destination")
      .filter((field) => isFieldConnectable(field))
      .map((field, index) => [field.key, index]),
  );
  const rows = [];
  const mappedSourceKeys = new Set();
  const mappedDestinationKeys = new Set();

  for (const record of mappedRecords) {
    mappedSourceKeys.add(record.sourceField.key);
    mappedDestinationKeys.add(record.destinationField.key);
    rows.push({
      kind: "mapped",
      sourceField: record.sourceField,
      destinationField: record.destinationField,
      connection: record.connection,
      sortSourceOrder: sourceOrder.get(record.sourceField.key) ?? Number.MAX_SAFE_INTEGER,
      sortDestinationOrder: destinationOrder.get(record.destinationField.key) ?? Number.MAX_SAFE_INTEGER,
    });
  }

  if (includeAllSource) {
    const sourceFields = getRenderedFields("source").filter((field) => isFieldConnectable(field));

    for (const sourceField of sourceFields) {
      if (mappedSourceKeys.has(sourceField.key)) {
        continue;
      }

      rows.push({
        kind: "source-only",
        sourceField,
        destinationField: null,
        connection: null,
        sortSourceOrder: sourceOrder.get(sourceField.key) ?? Number.MAX_SAFE_INTEGER,
        sortDestinationOrder: Number.MAX_SAFE_INTEGER,
      });
    }
  }

  const destinationFields = getRenderedFields("destination").filter((field) => isFieldConnectable(field));

  for (const destinationField of destinationFields) {
    if (mappedDestinationKeys.has(destinationField.key)) {
      continue;
    }

    const includeMandatoryUnmapped = Boolean(destinationField.required);

    if (!includeAllDestination && !includeMandatoryUnmapped) {
      continue;
    }

    rows.push({
      kind: includeMandatoryUnmapped ? "destination-mandatory-unmapped" : "destination-only",
      sourceField: null,
      destinationField,
      connection: null,
      sortSourceOrder: Number.MAX_SAFE_INTEGER,
      sortDestinationOrder: destinationOrder.get(destinationField.key) ?? Number.MAX_SAFE_INTEGER,
    });
  }

  return rows;
}

function resolveFallbackConfluenceSectionInfo(destinationContainerOrder) {
  const firstDestinationField = getRenderedFields("destination").find((field) => isFieldConnectable(field));

  if (!firstDestinationField) {
    return {
      key: "destination",
      label: "Destination",
      order: 0,
    };
  }

  const tableInfo = getDestinationTableInfoForField(firstDestinationField);
  return {
    key: tableInfo.key || "destination",
    label: tableInfo.label || "Destination",
    order: destinationContainerOrder.get(tableInfo.key) ?? 0,
  };
}

function getConfluenceSectionInfoForRow(row, destinationContainerOrder, fallbackSectionInfo) {
  if (!row.destinationField) {
    return fallbackSectionInfo || {
      key: "destination",
      label: "Destination",
      order: 0,
    };
  }

  const tableInfo = getDestinationTableInfoForField(row.destinationField);
  return {
    key: tableInfo.key,
    label: tableInfo.label,
    order: destinationContainerOrder.get(tableInfo.key) ?? Number.MAX_SAFE_INTEGER,
  };
}

function buildConfluenceTableHtml(options = {}) {
  const rows = collectConfluenceExportRows(options);

  if (!rows.length) {
    return "<p>No rows found for selected export scope.</p>";
  }

  const groups = new Map();
  const destinationContainerOrder = new Map(
    getRenderedFields("destination").map((field, index) => [field.key, index]),
  );
  const fallbackSectionInfo = resolveFallbackConfluenceSectionInfo(destinationContainerOrder);

  for (const row of rows) {
    const section = getConfluenceSectionInfoForRow(row, destinationContainerOrder, fallbackSectionInfo);

    if (!groups.has(section.key)) {
      groups.set(section.key, {
        key: section.key,
        label: section.label,
        rows: [],
        order: section.order,
      });
    }

    groups.get(section.key).rows.push(row);
  }

  const sortedGroups = [...groups.values()]
    .sort((left, right) => {
      if (left.order !== right.order) {
        return left.order - right.order;
      }

      return left.label.localeCompare(right.label);
    });
  const showSectionHeading = sortedGroups.length > 1;
  const sections = sortedGroups
    .map((group) => buildConfluenceTableSectionHtml(group.key, group.label, group.rows, { showSectionHeading }))
    .join("");

  return sections || "<p>No mappable rows found.</p>";
}

function escapeConfluenceWikiCell(value) {
  const raw = value === null || value === undefined ? "" : String(value);

  if (!raw) {
    return " ";
  }

  return toConfluenceWikiLineBreaks(raw)
    .replace(/\|/g, "\\|");
}

function buildConfluenceMandatoryWikiText(field, options = {}) {
  if (!field) {
    return options.blankWhenMissing ? " " : "No";
  }

  if (field?.required) {
    return "*{color:#8a1e1e}Yes{color}*";
  }

  return "No";
}

function buildConfluenceMappedWikiToken(row) {
  const isMapped = Boolean(row.connection && row.sourceField && row.destinationField);

  if (isMapped) {
    return "Y (/)";
  }

  if (row.destinationField?.required) {
    return "N (x)";
  }

  if (row.sourceField?.required) {
    return "N (!)";
  }

  return "N (i)";
}

function renderConfluenceMappingDetailsWikiForRow(row) {
  if (row.connection && row.sourceField && row.destinationField) {
    const parts = [];
    const note = renderMarkdownForConfluenceWikiText(normalizeConnectionNote(row.connection.note || ""));
    const relatedSourceText = buildRelatedSourceFieldsText(row.connection);

    if (note) {
      parts.push(escapeConfluenceWikiCell(note));
    }

    if (relatedSourceText) {
      parts.push(escapeConfluenceWikiCell(relatedSourceText));
    }

    if (row.sourceField.isEnum && row.destinationField.isEnum) {
      const enumEntries = Object.entries(row.connection.enumMap || {});

      if (enumEntries.length) {
        const enumText = enumEntries
          .map(([sourceValue, destinationValue]) => `${escapeConfluenceWikiCell(sourceValue)} -> ${escapeConfluenceWikiCell(destinationValue)}`)
          .join("; ");
        parts.push(`Enum map: ${enumText}`);
      }
    }

    const merged = parts.join("\\\\ ");
    return merged || " ";
  }

  if (row.sourceField && !row.destinationField) {
    return "UNMAPPED destination field";
  }

  if (!row.sourceField && row.destinationField) {
    return "UNMAPPED source field";
  }

  return "UNMAPPED";
}

function buildConfluenceTableSectionWikiMarkup(sectionKey, tableLabel, rows, options = {}) {
  const showSectionHeading = options.showSectionHeading !== false;
  const headingLabel = getSelectedSpecKind("destination") === SPEC_KIND_SQL_DDL
    ? "Destination Table"
    : "Destination Group";
  const resolvedHeadingLabel = sectionKey === "unmapped-destination"
    ? "Unmapped Group"
    : headingLabel;
  const sortedRows = [...rows].sort((left, right) => {
    if (left.sortDestinationOrder !== right.sortDestinationOrder) {
      return left.sortDestinationOrder - right.sortDestinationOrder;
    }

    if (left.sortSourceOrder !== right.sortSourceOrder) {
      return left.sortSourceOrder - right.sortSourceOrder;
    }

    const leftSource = left.sourceField?.path || "";
    const rightSource = right.sourceField?.path || "";
    const leftDestination = left.destinationField?.path || "";
    const rightDestination = right.destinationField?.path || "";
    return `${leftSource}|${leftDestination}`.localeCompare(`${rightSource}|${rightDestination}`);
  });
  const lines = [];

  if (showSectionHeading) {
    lines.push(`h3. ${escapeConfluenceWikiCell(`${resolvedHeadingLabel}: ${tableLabel}`)}`);
  }

  lines.push(
    "{table-filter:userfilter=Source Field,Destination Field|column=Source Mandatory,Destination Mandatory,Mapped}",
  );
  lines.push("||Source Field||Source Description||Source Type||Source Examples||Source Mandatory||Destination Field||Destination Description||Destination Type||Destination Examples||Destination Mandatory||Mapped||Mapping Notes / Enum Table||");

  for (const row of sortedRows) {
    const sourceField = row.sourceField;
    const destinationField = row.destinationField;
    const destinationPath = destinationField
      ? getDestinationPathRelativeToTable(destinationField, tableLabel)
      : "";
    const cells = [
      escapeConfluenceWikiCell(sourceField?.path || ""),
      escapeConfluenceWikiCell(sourceField?.description || ""),
      escapeConfluenceWikiCell(sourceField?.typeLabel || sourceField?.type || ""),
      escapeConfluenceWikiCell(sourceField?.example || ""),
      buildConfluenceMandatoryWikiText(sourceField, { blankWhenMissing: true }),
      escapeConfluenceWikiCell(destinationPath),
      escapeConfluenceWikiCell(destinationField?.description || ""),
      escapeConfluenceWikiCell(destinationField?.typeLabel || destinationField?.type || ""),
      escapeConfluenceWikiCell(destinationField?.example || ""),
      buildConfluenceMandatoryWikiText(destinationField),
      buildConfluenceMappedWikiToken(row),
      renderConfluenceMappingDetailsWikiForRow(row),
    ];
    lines.push(`|${cells.join("|")}|`);
  }

  lines.push("{table-filter}");
  lines.push("");
  return lines.join("\n");
}

function buildConfluenceWikiMarkup(options = {}) {
  const rows = collectConfluenceExportRows(options);

  if (!rows.length) {
    return "No rows found for selected export scope.";
  }

  const groups = new Map();
  const destinationContainerOrder = new Map(
    getRenderedFields("destination").map((field, index) => [field.key, index]),
  );
  const fallbackSectionInfo = resolveFallbackConfluenceSectionInfo(destinationContainerOrder);

  for (const row of rows) {
    const section = getConfluenceSectionInfoForRow(row, destinationContainerOrder, fallbackSectionInfo);

    if (!groups.has(section.key)) {
      groups.set(section.key, {
        key: section.key,
        label: section.label,
        rows: [],
        order: section.order,
      });
    }

    groups.get(section.key).rows.push(row);
  }

  const sortedGroups = [...groups.values()]
    .sort((left, right) => {
      if (left.order !== right.order) {
        return left.order - right.order;
      }

      return left.label.localeCompare(right.label);
    });
  const showSectionHeading = sortedGroups.length > 1;
  const sections = sortedGroups
    .map((group) => buildConfluenceTableSectionWikiMarkup(group.key, group.label, group.rows, { showSectionHeading }));

  return sections.join("\n");
}

function renderConfluenceMandatoryCell(field, options = {}) {
  if (!field) {
    return options.blankWhenMissing ? "" : '<span style="background-color:#eef3f6;color:#42575d;">No</span>';
  }

  const isRequired = Boolean(field?.required);
  const html = isRequired
    ? '<span style="background-color:#ffe7e7;color:#8a1e1e;font-weight:700;">Yes</span>'
    : '<span style="background-color:#eef3f6;color:#42575d;">No</span>';
  return html;
}

function renderConfluenceMappedIconForRow(row) {
  const isMapped = Boolean(row.connection && row.sourceField && row.destinationField);

  if (isMapped) {
    return {
      icon: "✅",
      label: "Mapped",
      inlineStyle: "text-align:center;",
      align: "center",
    };
  }

  if (row.destinationField?.required) {
    return {
      icon: "❌",
      label: "Unmapped mandatory destination",
      inlineStyle: "text-align:center;",
      align: "center",
    };
  }

  if (row.sourceField?.required) {
    return {
      icon: "⚠️",
      label: "Unmapped mandatory source",
      inlineStyle: "text-align:center;",
      align: "center",
    };
  }

  return {
    icon: "ℹ️",
    label: "Unmapped optional",
    inlineStyle: "text-align:center;",
    align: "center",
  };
}

function buildConfluenceCellAttributes(cell = {}) {
  const attributes = [];

  if (cell.bgColor) {
    attributes.push(`bgcolor="${escapeHtml(cell.bgColor)}"`);
  }

  if (cell.inlineStyle) {
    attributes.push(`style="${escapeHtml(cell.inlineStyle)}"`);
  }

  if (cell.align) {
    attributes.push(`align="${escapeHtml(cell.align)}"`);
  }

  return attributes.length ? ` ${attributes.join(" ")}` : "";
}

function renderConfluenceMappingDetailsForRow(row) {
  if (row.connection && row.sourceField && row.destinationField) {
    return renderMappingDetailsCell(row.connection, row.sourceField, row.destinationField);
  }

  if (row.sourceField && !row.destinationField) {
    return '<span class="unmapped-note">UNMAPPED destination field</span>';
  }

  if (!row.sourceField && row.destinationField) {
    return '<span class="unmapped-note">UNMAPPED source field</span>';
  }

  return '<span class="unmapped-note">UNMAPPED</span>';
}

function buildConfluenceTableSectionHtml(sectionKey, tableLabel, rows, options = {}) {
  const showSectionHeading = options.showSectionHeading !== false;
  const headingLabel = getSelectedSpecKind("destination") === SPEC_KIND_SQL_DDL
    ? "Destination Table"
    : "Destination Group";
  const resolvedHeadingLabel = sectionKey === "unmapped-destination"
    ? "Unmapped Group"
    : headingLabel;
  const sortedRows = [...rows].sort((left, right) => {
    if (left.sortDestinationOrder !== right.sortDestinationOrder) {
      return left.sortDestinationOrder - right.sortDestinationOrder;
    }

    if (left.sortSourceOrder !== right.sortSourceOrder) {
      return left.sortSourceOrder - right.sortSourceOrder;
    }

    const leftSource = left.sourceField?.path || "";
    const rightSource = right.sourceField?.path || "";
    const leftDestination = left.destinationField?.path || "";
    const rightDestination = right.destinationField?.path || "";
    return `${leftSource}|${leftDestination}`.localeCompare(`${rightSource}|${rightDestination}`);
  });
  const rowHtml = sortedRows
    .map((row) => {
      const sourceField = row.sourceField;
      const destinationField = row.destinationField;
      const destinationPath = destinationField
        ? getDestinationPathRelativeToTable(destinationField, tableLabel)
        : "";
      const mappingDetails = renderConfluenceMappingDetailsForRow(row);
      const sourceMandatoryCell = renderConfluenceMandatoryCell(sourceField, { blankWhenMissing: true });
      const destinationMandatoryCell = renderConfluenceMandatoryCell(destinationField);
      const mappedStatus = renderConfluenceMappedIconForRow(row);
      const mappedStatusAttributes = buildConfluenceCellAttributes(mappedStatus);

      return `
        <tr>
          <td>${escapeHtml(sourceField?.path || "")}</td>
          <td>${formatDescriptionHtml(sourceField?.description || "")}</td>
          <td>${escapeHtml(sourceField?.typeLabel || sourceField?.type || "")}</td>
          <td>${formatTextHtml(sourceField?.example || "")}</td>
          <td align="center">${sourceMandatoryCell}</td>
          <td>${escapeHtml(destinationPath)}</td>
          <td>${formatDescriptionHtml(destinationField?.description || "")}</td>
          <td>${escapeHtml(destinationField?.typeLabel || destinationField?.type || "")}</td>
          <td>${formatTextHtml(destinationField?.example || "")}</td>
          <td align="center">${destinationMandatoryCell}</td>
          <td${mappedStatusAttributes} title="${escapeHtml(mappedStatus.label)}">${escapeHtml(mappedStatus.icon)}</td>
          <td>${mappingDetails}</td>
        </tr>
      `;
    })
    .join("");

  const headingHtml = showSectionHeading
    ? `<h3 class="section-heading">${escapeHtml(resolvedHeadingLabel)}: ${escapeHtml(tableLabel)}</h3>`
    : "";

  return `
    <section class="table-section">
      ${headingHtml}
      <table>
        <thead>
          <tr>
            <th colspan="5">Source</th>
            <th colspan="6">Destination</th>
            <th rowspan="2">Mapping Notes / Enum Table</th>
          </tr>
          <tr>
            <th>Field</th>
            <th>Description</th>
            <th>Type</th>
            <th>Examples</th>
            <th>Mandatory</th>
            <th>Field</th>
            <th>Description</th>
            <th>Type</th>
            <th>Examples</th>
            <th>Mandatory</th>
            <th>Mapped</th>
          </tr>
        </thead>
        <tbody>
          ${rowHtml}
        </tbody>
      </table>
    </section>
  `;
}

function renderMappingDetailsCell(connection, sourceField, destinationField) {
  const noteText = normalizeConnectionNote(connection.note);
  const note = noteText ? renderMarkdownForConfluenceHtml(noteText) : "";
  const relatedSourceText = buildRelatedSourceFieldsText(connection);
  const related = relatedSourceText ? formatTextHtml(relatedSourceText) : "";
  const enumMapEntries = Object.entries(connection.enumMap || {});
  const noteBlocks = [];

  if (note) {
    noteBlocks.push(`<div>${note}</div>`);
  }

  if (related) {
    noteBlocks.push(`<div>${related}</div>`);
  }

  if (!(sourceField.isEnum && destinationField.isEnum) || !enumMapEntries.length) {
    return noteBlocks.join("");
  }

  const enumRows = enumMapEntries
    .map(([sourceValue, destinationValue]) => {
      return `<tr><td>${escapeHtml(sourceValue)}</td><td>${escapeHtml(destinationValue)}</td></tr>`;
    })
    .join("");

  const nested = `
    <table class="nested-enum-table">
      <thead>
        <tr>
          <th>Source Enum</th>
          <th>Destination Enum</th>
        </tr>
      </thead>
      <tbody>${enumRows}</tbody>
    </table>
  `;

  if (noteBlocks.length) {
    return `${noteBlocks.join("")}${nested}`;
  }

  return nested;
}

function buildRelatedSourceFieldsText(connection) {
  if (!connection?.destinationKey) {
    return "";
  }

  const relatedPaths = [];
  const seen = new Set();

  for (const candidate of state.connections) {
    if (!candidate || candidate.id === connection.id) {
      continue;
    }

    if (candidate.destinationKey !== connection.destinationKey) {
      continue;
    }

    const sourceField = state.fieldIndex.source.get(candidate.sourceKey);
    const label = String(sourceField?.path || sourceField?.name || "").trim();

    if (!label || seen.has(label)) {
      continue;
    }

    seen.add(label);
    relatedPaths.push(label);
  }

  if (!relatedPaths.length) {
    return "";
  }

  relatedPaths.sort((left, right) => left.localeCompare(right));
  return `See also: ${relatedPaths.join(", ")}`;
}

function renderMarkdownForConfluenceWikiText(note) {
  let text = String(note || "").replace(/\r\n?/g, "\n");

  if (!text.trim()) {
    return "";
  }

  const codeTokens = [];
  text = text.replace(/```([\s\S]*?)```/g, (_match, codeContent) => {
    const token = `@@WIKICODE_${codeTokens.length}@@`;
    const cleaned = String(codeContent || "").replace(/^\n+|\n+$/g, "").replace(/\r\n?/g, "\n");
    const wikiCode = cleaned
      .split("\n")
      .map((line) => {
        const safeLine = String(line || "")
          .replace(/\{/g, "&#123;")
          .replace(/\}/g, "&#125;");
        return `{{${safeLine}}}`;
      })
      .join("\\\\ ");
    codeTokens.push(wikiCode || "");
    return token;
  });

  const boldTokens = [];
  text = text.replace(/\*\*([^*\n]+)\*\*/g, (_match, boldContent) => {
    const token = `@@WIKIBOLD_${boldTokens.length}@@`;
    boldTokens.push(`*${String(boldContent || "").trim()}*`);
    return token;
  });

  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "$1 ($2)");
  text = text.replace(/`([^`\n]+)`/g, "{{$1}}");
  text = text.replace(/~~([^~\n]+)~~/g, "-$1-");
  text = text.replace(/(^|[^\\])_([^_\n]+)_/g, "$1_$2_");
  text = text.replace(/(^|[^*\\])\*([^*\n]+)\*(?!\*)/g, "$1_$2_");
  text = renumberMarkdownOrderedListLines(text);
  text = text.replace(/^\s*[-*]\s+/gm, "• ");
  text = toConfluenceWikiLineBreaks(text);

  for (let index = 0; index < boldTokens.length; index += 1) {
    text = text.replace(`@@WIKIBOLD_${index}@@`, boldTokens[index]);
  }

  for (let index = 0; index < codeTokens.length; index += 1) {
    text = text.replace(`@@WIKICODE_${index}@@`, codeTokens[index]);
  }

  return text.trim();
}

function renderMarkdownForConfluenceHtml(note) {
  const input = String(note || "").replace(/\r\n?/g, "\n").trim();

  if (!input) {
    return "";
  }

  const codeBlocks = [];
  let text = input.replace(/```([\s\S]*?)```/g, (_match, codeContent) => {
    const token = `@@CODEBLOCK_${codeBlocks.length}@@`;
    const escapedCode = escapeHtml(String(codeContent || "").replace(/^\n+|\n+$/g, ""));
    codeBlocks.push(`<pre class="markdown-code"><code>${escapedCode}</code></pre>`);
    return token;
  });

  text = escapeHtml(text);
  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  text = text.replace(/`([^`\n]+)`/g, "<code>$1</code>");
  text = text.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/~~([^~\n]+)~~/g, "<del>$1</del>");
  text = text.replace(/(^|[^\\])_([^_\n]+)_/g, "$1<em>$2</em>");
  text = text.replace(/(^|[^\\])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
  text = renumberMarkdownOrderedListLines(text);
  text = text.replace(/^\s*[-*]\s+/gm, "• ");
  text = text.replace(/\n/g, "<br>");

  for (let index = 0; index < codeBlocks.length; index += 1) {
    const token = `@@CODEBLOCK_${index}@@`;
    text = text.replace(token, codeBlocks[index]);
  }

  return text;
}

function renumberMarkdownOrderedListLines(text) {
  const lines = String(text || "").split("\n");
  let indexInList = 0;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const match = line.match(/^(\s*)\d+\.\s+(.+)$/);

    if (match) {
      indexInList += 1;
      lines[index] = `${match[1] || ""}${indexInList}. ${match[2] || ""}`;
      continue;
    }

    if (!line.trim()) {
      indexInList = 0;
      continue;
    }

    const isIndentedContinuation = /^\s{2,}\S/.test(line);

    if (!isIndentedContinuation) {
      indexInList = 0;
    }
  }

  return lines.join("\n");
}

function toConfluenceWikiLineBreaks(text) {
  return String(text || "")
    .replace(/\r\n?/g, "\n")
    .replace(/\n/g, "\\\\ ");
}

function normalizeConnectionNote(note) {
  const stripped = stripLegacyEnumDraftNote(note);
  return stripped.replace(/\n{3,}/g, "\n\n").trim();
}

function stripLegacyEnumDraftNote(note) {
  const input = String(note || "");

  if (!input.includes(LEGACY_ENUM_DRAFT_HEADER)) {
    return input;
  }

  const lines = input.split("\n");
  const kept = [];

  for (let index = 0; index < lines.length; index += 1) {
    const trimmed = lines[index].trim();

    if (trimmed !== LEGACY_ENUM_DRAFT_HEADER) {
      kept.push(lines[index]);
      continue;
    }

    index += 1;

    while (index < lines.length) {
      const tableLine = lines[index].trim();

      if (!tableLine || tableLine.startsWith("|")) {
        index += 1;
        continue;
      }

      break;
    }

    index -= 1;
  }

  return kept.join("\n");
}

function clearConnections() {
  state.connections = [];
  state.pendingCircleSelection = null;
  closeConnectionEditor();

  renderFieldColumns();
  renderConnections();
  updateStatus();
}

function updateStatus() {
  const sourceCount = state.fields.source.length;
  const destinationCount = state.fields.destination.length;
  const sourceConnectableCount = state.fields.source.filter((field) => isFieldConnectable(field)).length;
  const destinationConnectableCount = state.fields.destination.filter((field) => isFieldConnectable(field)).length;
  const sourceMappedConnectableCount = new Set(state.connections.map((connection) => connection.sourceKey)).size;
  const destinationMappedConnectableCount = new Set(state.connections.map((connection) => connection.destinationKey)).size;
  const sourceSelectionCount = getSelectedOperationIds("source").length;
  const destinationSelectionCount = getSelectedOperationIds("destination").length;
  const sourceSelectionLabel = getOperationCountLabel(getSelectedSpecKind("source"), sourceSelectionCount);
  const destinationSelectionLabel = getOperationCountLabel(getSelectedSpecKind("destination"), destinationSelectionCount);

  if (!state.specs.source || !state.specs.destination) {
    elements.mappingStatus.textContent = "Upload source and destination inputs, then select entries to begin mapping.";
    elements.requiredStatus.textContent = "Required destination fields pending: 0";
    return;
  }

  if (!sourceCount || !destinationCount) {
    const sourceProblem = state.extractionErrors.source
      ? `Source: ${state.extractionErrors.source}`
      : "";
    const destinationProblem = state.extractionErrors.destination
      ? `Destination: ${state.extractionErrors.destination}`
      : "";

    elements.mappingStatus.textContent = [sourceProblem, destinationProblem].filter(Boolean).join(" | ")
      || "Select compatible source and destination entries with mappable fields.";
    elements.requiredStatus.textContent = "Required destination fields pending: 0";
    return;
  }

  const pendingRequired = countUnmappedRequiredDestinations();

  elements.mappingStatus.textContent = `${state.connections.length} connection(s). Source mapped ${sourceMappedConnectableCount}/${sourceConnectableCount} connectable field(s) (${sourceCount} total incl. containers). Destination mapped ${destinationMappedConnectableCount}/${destinationConnectableCount} connectable field(s) (${destinationCount} total incl. containers). ${sourceSelectionCount} selected source ${sourceSelectionLabel}, ${destinationSelectionCount} selected destination ${destinationSelectionLabel}.`;
  elements.requiredStatus.textContent = `Required destination fields pending: ${pendingRequired}`;
}

function countUnmappedRequiredDestinations() {
  return state.fields.destination.filter(
    (field) => field.required && isFieldConnectable(field) && !isDestinationMapped(field.key),
  ).length;
}

function getConnectedFieldKeySet(side) {
  const keys = new Set();

  for (const connection of state.connections) {
    keys.add(side === "source" ? connection.sourceKey : connection.destinationKey);
  }

  return keys;
}

function isDestinationMapped(destinationKey) {
  return state.connections.some((connection) => connection.destinationKey === destinationKey);
}

function isEnumConnectionIncomplete(connection, sourceField, destinationField) {
  if (!connection) {
    return false;
  }

  return isEnumMapIncomplete(sourceField, destinationField, connection.enumMap || {});
}

function isEnumMapIncomplete(sourceField, destinationField, enumMap) {
  if (!sourceField?.isEnum || !destinationField?.isEnum) {
    return false;
  }

  const sourceValues = sourceField.enumValues || [];
  const destinationValues = new Set((destinationField.enumValues || []).map((value) => String(value)));

  if (!sourceValues.length || !destinationValues.size) {
    return false;
  }

  for (const sourceValue of sourceValues) {
    const mappedDestination = enumMap?.[sourceValue];

    if (mappedDestination === undefined || !destinationValues.has(String(mappedDestination))) {
      return true;
    }
  }

  return false;
}

function buildAutomaticConnectionNote(sourceKey, destinationKey) {
  const sourceInsideArray = isFieldInsideArrayContext("source", sourceKey);
  const destinationInsideArray = isFieldInsideArrayContext("destination", destinationKey);

  if (sourceInsideArray === destinationInsideArray) {
    return "";
  }

  const arraySide = sourceInsideArray ? "source" : "destination";
  return `Auto note: mapped an array item on the ${arraySide} side to a single attribute. The array must have length 1.`;
}

function isFieldInsideArrayContext(side, key) {
  const fieldMap = state.fieldIndex[side];
  let cursor = fieldMap.get(key);

  while (cursor) {
    if (cursor.isArray) {
      return true;
    }

    cursor = cursor.parentKey ? fieldMap.get(cursor.parentKey) : null;
  }

  return false;
}

function findDot(side, key) {
  const dots = elements.mappingBoard.querySelectorAll(`.field-dot[data-side="${side}"]`);

  for (const dot of dots) {
    if (dot.dataset.key === key) {
      return dot;
    }
  }

  return null;
}

function findFieldRow(side, key) {
  const rows = elements.mappingBoard.querySelectorAll(`.field-row[data-side="${side}"]`);

  for (const row of rows) {
    if (row.dataset.key === key) {
      return row;
    }
  }

  return null;
}

function getAnchorPoint(anchor) {
  if (!anchor || !anchor.element) {
    return null;
  }

  if (anchor.kind === "dot") {
    return getDotCenter(anchor.element);
  }

  const rowRect = anchor.element.getBoundingClientRect();
  const svgRect = elements.connectionSvg.getBoundingClientRect();
  const x = anchor.side === "source" ? rowRect.right - 10 : rowRect.left + 10;
  const y = rowRect.top + rowRect.height / 2;

  return {
    x: x - svgRect.left,
    y: y - svgRect.top,
  };
}

function getDotCenter(dotElement) {
  const dotRect = dotElement.getBoundingClientRect();
  const svgRect = elements.connectionSvg.getBoundingClientRect();

  return {
    x: dotRect.left + dotRect.width / 2 - svgRect.left,
    y: dotRect.top + dotRect.height / 2 - svgRect.top,
  };
}

function toSvgCoordinates(clientX, clientY) {
  const rect = elements.connectionSvg.getBoundingClientRect();

  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
  };
}

function buildCurvePath(start, end) {
  const distance = Math.abs(end.x - start.x);
  const curve = Math.max(90, distance * 0.45);
  const direction = start.x <= end.x ? 1 : -1;

  const c1x = start.x + curve * direction;
  const c2x = end.x - curve * direction;

  return `M ${start.x} ${start.y} C ${c1x} ${start.y} ${c2x} ${end.y} ${end.x} ${end.y}`;
}

function computeCurveMidpoint(start, end) {
  const distance = Math.abs(end.x - start.x);
  const curve = Math.max(90, distance * 0.45);
  const direction = start.x <= end.x ? 1 : -1;
  const c1x = start.x + curve * direction;
  const c2x = end.x - curve * direction;
  const t = 0.5;
  const mt = 1 - t;

  const x = (mt ** 3) * start.x
    + 3 * (mt ** 2) * t * c1x
    + 3 * mt * (t ** 2) * c2x
    + (t ** 3) * end.x;
  const y = (mt ** 3) * start.y
    + 3 * (mt ** 2) * t * start.y
    + 3 * mt * (t ** 2) * end.y
    + (t ** 3) * end.y;

  return { x, y };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatTextHtml(value) {
  return escapeHtml(String(value || "")).replace(/\r?\n/g, "<br>");
}

function formatDescriptionHtml(value) {
  const input = String(value || "");

  if (!input) {
    return "";
  }

  const urlPattern = /https?:\/\/[^\s<>"']+/gi;
  const parts = [];
  let cursor = 0;
  let match;

  while ((match = urlPattern.exec(input)) !== null) {
    const index = match.index;
    const url = match[0];

    if (index > cursor) {
      parts.push(escapeHtml(input.slice(cursor, index)).replace(/\n/g, "<br>"));
    }

    const safeUrl = escapeHtml(url);
    parts.push(`<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeUrl}</a>`);
    cursor = index + url.length;
  }

  if (cursor < input.length) {
    parts.push(escapeHtml(input.slice(cursor)).replace(/\n/g, "<br>"));
  }

  return parts.join("");
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function generateId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `connection_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("visible");

  if (state.toastTimer) {
    window.clearTimeout(state.toastTimer);
  }

  state.toastTimer = window.setTimeout(() => {
    elements.toast.classList.remove("visible");
  }, 2000);
}

function htmlToPlainText(html) {
  const temp = document.createElement("div");
  temp.innerHTML = html;
  return temp.innerText;
}

function fallbackCopy(text) {
  const temporary = document.createElement("textarea");
  temporary.value = text;
  temporary.style.position = "fixed";
  temporary.style.opacity = "0";
  document.body.appendChild(temporary);
  temporary.select();
  document.execCommand("copy");
  document.body.removeChild(temporary);
}

function isPlainObject(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

function unique(values) {
  return [...new Set(values)];
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

init();
